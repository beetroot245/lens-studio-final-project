// ==========================================
// 飛牛牧場迷霧探索地圖 - 主程式 (app.js)
// ==========================================

const diagAlert = document.getElementById('diag-alert');
function showDiag(msg) {
  if (!diagAlert) return;
  diagAlert.style.display = 'block';
  diagAlert.innerHTML = msg;
}

window.addEventListener('error', (e) => {
  const detail = e.filename ? `${e.filename.split('/').pop()}:${e.lineno}` : 'script';
  showDiag(`<b>頁面錯誤（${detail}）：</b>${e.message || '請檢查網路或 CDN 載入'}`);
});

if (typeof L === 'undefined') {
  showDiag('<b>Leaflet 未載入：</b>外部 CDN 可能被網路或阻擋器封鎖，請按 F12 查看 Console。');
}

// 1. 牧場多邊形邊界（由 DMS 換算為十進位）
const RANCH_POLYGON = [
  [24.443917, 120.738667], // 左上
  [24.441361, 120.749028], // 右上
  [24.435361, 120.745806], // 右下
  [24.441944, 120.735167]  // 左下
];

// 含微幅緩衝的外框範圍（防止手機拖曳過頭）
const RANCH_BOUNDS = L.latLngBounds(
  [24.4348, 120.7346],
  [24.4445, 120.7496]
);

const RANCH_CENTER = [24.439639, 120.742097];

// 2. 探索與迷霧參數
const FOG_RADIUS_METERS = 40; // 撥開迷霧半徑（公尺）
const MIN_MOVE_METERS = 8;    // 最少移動幾公尺才記新點
const STORAGE_POINTS_KEY = 'flying_cow_fog_points_v3';
const STORAGE_UNLOCKED_KEY = 'flying_cow_unlocked_v3';

// 3. 重點景點清單（目前為 5 個範例點，請直接替換為實際名稱與座標）
// 每解鎖 1 個景點 = +20% 進度
const LANDMARKS = [
  { id: 'lm-1', name: '景點 1（待替換）', coords: [24.4420, 120.7378], radius: 35, desc: '請在 app.js 的 LANDMARKS 替換實際景點座標' },
  { id: 'lm-2', name: '景點 2（待替換）', coords: [24.4410, 120.7405], radius: 35, desc: '請在 app.js 的 LANDMARKS 替換實際景點座標' },
  { id: 'lm-3', name: '景點 3（待替換）', coords: [24.4398, 120.7422], radius: 35, desc: '請在 app.js 的 LANDMARKS 替換實際景點座標' },
  { id: 'lm-4', name: '景點 4（待替換）', coords: [24.4388, 120.7442], radius: 35, desc: '請在 app.js 的 LANDMARKS 替換實際景點座標' },
  { id: 'lm-5', name: '景點 5（待替換）', coords: [24.4375, 120.7458], radius: 35, desc: '請在 app.js 的 LANDMARKS 替換實際景點座標' }
];

// 初始化 Leaflet 地圖
const map = L.map('map', {
  center: RANCH_CENTER,
  zoom: 16,
  minZoom: 15,
  maxZoom: 19,
  maxBounds: RANCH_BOUNDS,
  maxBoundsViscosity: 0.85,
  zoomControl: false
});
L.control.zoom({ position: 'topright' }).addTo(map);

// 載入 OpenStreetMap 圖磚（若連續失敗則自動切換備援底圖）
let tileErrorCount = 0;
let fallbackAdded = false;
const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19
}).addTo(map);

osmLayer.on('tileerror', () => {
  tileErrorCount++;
  if (tileErrorCount >= 4 && !fallbackAdded) {
    fallbackAdded = true;
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19
    }).addTo(map);
    showDiag('<b>OSM 圖磚載入受限：</b>已自動切換備援底圖顯示。');
  }
});

// 繪製牧場範圍虛線外框
L.polygon(RANCH_POLYGON, {
  color: '#198754',
  weight: 2.5,
  dashArray: '6, 6',
  fillOpacity: 0.03,
  interactive: false
}).addTo(map);

// 狀態資料
let exploredPoints = JSON.parse(localStorage.getItem(STORAGE_POINTS_KEY) || '[]');
let unlockedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_UNLOCKED_KEY) || '[]'));
let userMarker = null;
let watchId = null;
let isTestMode = false;

// ==========================================
// 探索進度（依景點比例計算：解鎖數 / 總數）
// ==========================================
function updateProgress() {
  const total = LANDMARKS.length;
  const unlocked = unlockedIds.size;
  const pct = total > 0 ? (unlocked / total) * 100 : 0;
  const displayPct = Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;

  document.getElementById('progress-pct').textContent = displayPct;
  document.getElementById('progress-bar').style.width = `${Math.min(100, pct)}%`;
  document.getElementById('unlocked-badge').textContent = `${unlocked}/${total}`;
}

// ==========================================
// 景點 Markers 與清單抽屜渲染
// ==========================================
const landmarkMarkers = {};
const toastEl = document.getElementById('unlock-toast');
const unlockToast = typeof bootstrap !== 'undefined'
  ? new bootstrap.Toast(toastEl, { delay: 2600 })
  : null;

function renderLandmarks() {
  const listEl = document.getElementById('landmark-list');
  listEl.innerHTML = '';

  LANDMARKS.forEach((lm, idx) => {
    const unlocked = unlockedIds.has(lm.id);

    const iconHtml = `<div class="landmark-pin ${unlocked ? 'unlocked' : 'locked'}">${unlocked ? '✓' : idx + 1}</div>`;
    const icon = L.divIcon({
      className: '',
      html: iconHtml,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    if (!landmarkMarkers[lm.id]) {
      landmarkMarkers[lm.id] = L.marker(lm.coords, { icon, zIndexOffset: 600 })
        .addTo(map)
        .bindPopup(`<b>${lm.name}</b><br><small>${lm.desc}</small>`);
    } else {
      landmarkMarkers[lm.id].setIcon(icon);
    }

    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.style.cursor = 'pointer';
    li.innerHTML = `
      <div>
        <div class="fw-bold">${unlocked ? '✅' : '🔒'} ${lm.name}</div>
        <small class="text-muted">${lm.desc}</small>
      </div>
      <span class="badge ${unlocked ? 'bg-success' : 'bg-secondary'}">${unlocked ? '已解鎖' : '未到訪'}</span>
    `;
    li.addEventListener('click', () => {
      map.setView(lm.coords, 18);
      landmarkMarkers[lm.id].openPopup();
      bootstrap.Offcanvas.getInstance(document.getElementById('landmarkDrawer'))?.hide();
    });
    listEl.appendChild(li);
  });

  updateProgress();
}

function checkLandmarkUnlocks(lat, lng) {
  const cur = L.latLng(lat, lng);
  let newlyUnlocked = false;

  LANDMARKS.forEach(lm => {
    if (!unlockedIds.has(lm.id) && cur.distanceTo(lm.coords) <= (lm.radius || 35)) {
      unlockedIds.add(lm.id);
      newlyUnlocked = true;
      document.getElementById('unlock-toast-msg').textContent = `🎉 解鎖景點：${lm.name}`;
      unlockToast?.show();
    }
  });

  if (newlyUnlocked) {
    localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify([...unlockedIds]));
    renderLandmarks();
  }
}

// ==========================================
// Canvas 迷霧層繪製
// ==========================================
const canvas = document.getElementById('fog-canvas');
const ctx = canvas.getContext('2d');
const mapWrapper = document.getElementById('map-wrapper');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = mapWrapper.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawFog();
}

function metersToPixels(meters, lat) {
  const p1 = map.latLngToContainerPoint([lat, RANCH_CENTER[1]]);
  const bounds = L.latLng(lat, RANCH_CENTER[1]).toBounds(meters * 2);
  const p2 = map.latLngToContainerPoint(bounds.getNorthEast());
  return Math.max(8, Math.abs(p2.x - p1.x));
}

function drawFog() {
  const w = mapWrapper.clientWidth;
  const h = mapWrapper.clientHeight;
  if (w <= 0 || h <= 0) return;
  ctx.clearRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(18, 31, 24, 0.72)';
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-out';
  exploredPoints.forEach(([lat, lng]) => {
    const pt = map.latLngToContainerPoint([lat, lng]);
    const r = metersToPixels(FOG_RADIUS_METERS, lat);
    if (pt.x + r < 0 || pt.x - r > w || pt.y + r < 0 || pt.y - r > h) return;

    const grad = ctx.createRadialGradient(pt.x, pt.y, r * 0.45, pt.x, pt.y, r);
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalCompositeOperation = 'source-over';
}

function addExploredPoint(lat, lng) {
  const ll = L.latLng(lat, lng);
  const tooClose = exploredPoints.some(([pLat, pLng]) => ll.distanceTo([pLat, pLng]) < MIN_MOVE_METERS);

  if (!tooClose) {
    exploredPoints.push([lat, lng]);
    localStorage.setItem(STORAGE_POINTS_KEY, JSON.stringify(exploredPoints));
    drawFog();
  }

  if (!userMarker) {
    userMarker = L.circleMarker([lat, lng], {
      radius: 8,
      color: '#fff',
      fillColor: '#0d6efd',
      fillOpacity: 1,
      weight: 3
    }).addTo(map);
  } else {
    userMarker.setLatLng([lat, lng]);
  }

  checkLandmarkUnlocks(lat, lng);
}

// ==========================================
// 事件綁定
// ==========================================
map.on('move zoom moveend zoomend', drawFog);
window.addEventListener('resize', () => {
  map.invalidateSize();
  resizeCanvas();
});

// 開始 GPS 追蹤
document.getElementById('btn-locate').addEventListener('click', () => {
  const badge = document.getElementById('gps-badge');
  if (!navigator.geolocation) {
    badge.className = 'badge bg-danger';
    badge.textContent = '不支援 GPS';
    return;
  }

  badge.className = 'badge bg-primary';
  badge.textContent = '定位中...';
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);

  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      badge.className = 'badge bg-success';
      badge.textContent = `GPS ±${Math.round(accuracy)}m`;
      addExploredPoint(latitude, longitude);
      map.panTo([latitude, longitude]);
    },
    (err) => {
      badge.className = 'badge bg-danger';
      badge.textContent = `定位失敗：${err.message}`;
    },
    { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
  );
});

// 回到牧場中心
document.getElementById('btn-center').addEventListener('click', () => {
  map.setView(RANCH_CENTER, 16);
});

// 模擬走動模式
const btnTest = document.getElementById('btn-test-mode');
btnTest.addEventListener('click', () => {
  isTestMode = !isTestMode;
  btnTest.classList.toggle('btn-outline-light', !isTestMode);
  btnTest.classList.toggle('btn-light', isTestMode);
  btnTest.classList.toggle('text-success', isTestMode);
  btnTest.textContent = isTestMode ? '模擬中' : '模擬走動';
});

map.on('click', (e) => {
  if (isTestMode) addExploredPoint(e.latlng.lat, e.latlng.lng);
});

// 重置探索紀錄
document.getElementById('btn-reset').addEventListener('click', () => {
  if (!confirm('確定清除所有探索紀錄與景點解鎖？')) return;
  exploredPoints = [];
  unlockedIds.clear();
  localStorage.removeItem(STORAGE_POINTS_KEY);
  localStorage.removeItem(STORAGE_UNLOCKED_KEY);
  renderLandmarks();
  drawFog();
});

// 啟動
renderLandmarks();
map.invalidateSize();
resizeCanvas();
window.addEventListener('load', () => {
  map.invalidateSize();
  resizeCanvas();
});
