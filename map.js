import { collected, count, record } from "./state.js";

// Dimensions in SVG units and east/north metres for the preliminary site survey.
const view = { width: 600, height: 550, scale: 1.52 };
const anchor = { latitude: 24.441267, longitude: 120.741294, x: 166, y: 365 };
const metresPerLatitude = 111_195;
const metresPerLongitude = metresPerLatitude * Math.cos(anchor.latitude * Math.PI / 180);
const radius = 45;
const highestAllowedError = 30;
const zones = [
  { id: "Z01", name: "入口區", x: 105, y: 470, landmarks: "售票亭、牧場工房、停車場" },
  { id: "Z02", name: "服務與乳品區", x: 166, y: 365, landmarks: "服務中心、牛奶屋、乳製品兌換區" },
  { id: "Z03", name: "草原與廣場", x: 287, y: 303, landmarks: "草原活動區、飛牛廣場、童玩區" },
  { id: "Z04", name: "可愛動物區", x: 400, y: 226, landmarks: "兔寶寶的家、黑山羊生態區、綿羊生態區" },
  { id: "Z05", name: "乳牛區", x: 500, y: 155, landmarks: "乳牛媽媽的家、乳牛生態區、乳牛育成區" },
  { id: "Z06", name: "蝴蝶與水域區", x: 374, y: 87, landmarks: "蝴蝶生態區、水域生態區" },
];

const svg = document.querySelector("#ranch-map");
const marker = document.querySelector("#player");
const zoneLayer = document.querySelector("#map-zones");
const zoneList = document.querySelector("#zone-list");
const demoSwitch = document.querySelector("#demo-mode");
const locateButton = document.querySelector("#locate");
const controls = document.querySelector("#map-controls");
const status = document.querySelector("#map-status");
let demo = false;
let demoPoint = { x: 41, y: 513 };
let watchId;
let lastCandidate;
let fixCount = 0;
let session = 0;
let dragging;

function svgNode(name, attributes) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

const discs = new Map();
for (const zone of zones) {
  const group = svgNode("g", { transform: "translate(" + zone.x + " " + zone.y + ")" });
  const circle = svgNode("circle", { r: radius * view.scale, class: "zone-disc" });
  const name = svgNode("text", { class: "zone-name", dy: "0.35em" });
  group.append(circle, name);
  zoneLayer.append(group);
  discs.set(zone.id, { group, name });
}
document.querySelector("#map-trail").setAttribute("d", "M " + zones.map(({ x, y }) => x + " " + y).join(" L "));

function progressField() {
  return demo ? "demo" : "visited";
}

function render() {
  const field = progressField();
  document.querySelector("#zones-count").textContent = count(field, zones.map(({ id }) => id)) + " / " + zones.length;
  zoneList.replaceChildren(...zones.map((zone, index) => {
    const open = collected(field, zone.id);
    const { group, name } = discs.get(zone.id);
    group.classList.toggle("is-open", open);
    name.textContent = open ? zone.name : "?";

    const row = document.createElement("li");
    row.className = "list-group-item px-0 bg-transparent";
    const title = document.createElement("strong");
    title.textContent = open ? zone.name : "待探索區域 " + (index + 1);
    row.append(title);
    if (open) {
      const landmarks = document.createElement("p");
      landmarks.className = "mb-0 small";
      landmarks.textContent = zone.landmarks;
      row.append(landmarks);
    }
    return row;
  }));
}

function nearestZone(point, errorMetres) {
  let closest;
  let closestDistance = Infinity;
  for (const zone of zones) {
    const distance = Math.hypot(zone.x - point.x, zone.y - point.y) / view.scale;
    if (distance + errorMetres <= radius && distance < closestDistance) {
      closest = zone;
      closestDistance = distance;
    }
  }
  return closest;
}

function placeMarker(point) {
  marker.hidden = !point;
  if (!point) {
    marker.setAttribute("visibility", "hidden");
    return;
  }
  marker.removeAttribute("visibility");
  marker.setAttribute("cx", point.x);
  marker.setAttribute("cy", point.y);
}

function resetCandidate() {
  lastCandidate = undefined;
  fixCount = 0;
}

function stopLocation() {
  session += 1;
  if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
  watchId = undefined;
  resetCandidate();
  locateButton.textContent = "開啟定位";
}

function startLocation() {
  if (watchId !== undefined) {
    stopLocation();
    placeMarker(null);
    status.textContent = "定位已停止。";
    return;
  }
  if (!window.isSecureContext || !navigator.geolocation) {
    status.textContent = "實地定位需要支援定位的瀏覽器，並從 HTTPS 網址開啟。";
    return;
  }
  status.textContent = "正在取得定位…";
  const requestSession = ++session;
  watchId = navigator.geolocation.watchPosition(({ coords }) => {
    if (session !== requestSession) return;
    const point = {
      x: anchor.x + (coords.longitude - anchor.longitude) * metresPerLongitude * view.scale,
      y: anchor.y - (coords.latitude - anchor.latitude) * metresPerLatitude * view.scale,
    };
    const inBounds = point.x >= 0 && point.x <= view.width && point.y >= 0 && point.y <= view.height;
    placeMarker(inBounds ? point : null);
    if (!inBounds || coords.accuracy > highestAllowedError || !Number.isFinite(coords.accuracy)) {
      resetCandidate();
      status.textContent = inBounds ? "目前定位精度不足，請到開闊處再試。" : "目前位置在探索圖範圍外。";
      return;
    }
    const zone = nearestZone(point, coords.accuracy);
    if (!zone) {
      resetCandidate();
      status.textContent = "已定位（誤差約 " + Math.round(coords.accuracy) + " 公尺）。請靠近探索區。";
      return;
    }
    fixCount = zone.id === lastCandidate ? fixCount + 1 : 1;
    lastCandidate = zone.id;
    if (fixCount >= 2 && record("visited", zone.id)) {
      render();
      status.textContent = "已點亮「" + zone.name + "」。";
    } else {
      status.textContent = collected("visited", zone.id) ? "已探索「" + zone.name + "」。" : "正在確認是否進入探索區…";
    }
  }, (error) => {
    if (session !== requestSession) return;
    resetCandidate();
    placeMarker(null);
    if (error.code === 1) stopLocation();
    status.textContent = error.code === 1 ? "定位權限未開啟，可以切到展示模式試玩。" : "目前無法取得定位，請稍候或移到開闊處。";
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 });
  locateButton.textContent = "停止定位";
}

function moveDemo(point) {
  demoPoint = {
    x: Math.min(view.width - 12, Math.max(12, point.x)),
    y: Math.min(view.height - 12, Math.max(12, point.y)),
  };
  placeMarker(demoPoint);
  const zone = nearestZone(demoPoint, 0);
  if (zone && record("demo", zone.id)) render();
  status.textContent = zone ? "展示模式・已探索「" + zone.name + "」。" : "展示模式・拖動黃色位置標記，或用方向鍵移動。";
}

function pointerPoint(event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}

svg.addEventListener("pointerdown", (event) => {
  if (!demo || dragging !== undefined || event.button !== 0) return;
  dragging = event.pointerId;
  svg.setPointerCapture(dragging);
  moveDemo(pointerPoint(event));
});
svg.addEventListener("pointermove", (event) => {
  if (demo && dragging === event.pointerId) moveDemo(pointerPoint(event));
});
for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
  svg.addEventListener(eventName, (event) => {
    if (dragging === event.pointerId) dragging = undefined;
  });
}
const offsets = { up: [0, -20], left: [-20, 0], down: [0, 20], right: [20, 0] };
for (const button of controls.querySelectorAll("[data-move]")) {
  button.addEventListener("click", () => {
    if (!demo) return;
    const [x, y] = offsets[button.dataset.move];
    moveDemo({ x: demoPoint.x + x, y: demoPoint.y + y });
  });
}

function changeMode() {
  demo = demoSwitch.checked;
  stopLocation();
  dragging = undefined;
  controls.hidden = !demo;
  locateButton.hidden = demo;
  svg.classList.toggle("simulation", demo);
  if (demo) {
    moveDemo(demoPoint);
  } else {
    placeMarker(null);
    status.textContent = "實地模式・區域位置為現勘前估算，請依園區指標行走。";
  }
  render();
}

demoSwitch.addEventListener("change", changeMode);
locateButton.addEventListener("click", startLocation);
window.addEventListener("pagehide", stopLocation);
window.addEventListener("pageshow", (event) => { if (event.persisted) changeMode(); });
changeMode();
