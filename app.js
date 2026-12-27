import { cameraKitConfig } from "./camera-config.js";
import { startImageTracking, startSnapLens } from "./scanner.js";

const get = (id) => document.getElementById(id);
const scanner = get("scanner");
const video = get("camera");
const lensView = get("lens-view");
const useSnap = Object.values(cameraKitConfig).every((value) => value.trim());
const storageKey = "flying-cow.cattle-unlocked";
let activeScan;
let cattleUnlocked = false;
try {
  cattleUnlocked = localStorage.getItem(storageKey) === "true";
} catch {
  // The card can still be collected if browser storage is disabled.
}

get("scan-mode").textContent = useSnap ? "Lens Studio · Camera Kit" : "網頁測試模式 · MindAR";
get("scan").addEventListener("click", openScanner);
scanner.addEventListener("close", stopScanner);
window.addEventListener("pagehide", stopScanner);

function stopScanner() {
  const scan = activeScan;
  activeScan = undefined;
  scan?.stream?.getTracks().forEach((track) => track.stop());
  scan?.stop?.();
  video.srcObject = null;
}

async function openScanner() {
  if (!navigator.mediaDevices?.getUserMedia) {
    get("scan-status").textContent = "相機需要 HTTPS。若在這台電腦開發，可用 localhost 開啟。";
    return;
  }
  get("scan-status").textContent = "";
  get("camera-view").hidden = false;
  get("camera-status").hidden = false;
  get("camera-status").textContent = "正在準備相機與圖像標記…";
  get("quiz").hidden = true;
  get("answer-result").textContent = "";
  get("reticle").hidden = true;
  video.hidden = true;
  lensView.hidden = true;
  scanner.showModal();
  const scan = {};
  activeScan = scan;
  const isActive = () => activeScan === scan;

  try {
    scan.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" }, width: { ideal: 960 }, height: { ideal: 720 } },
    });
    if (!isActive()) {
      scan.stream.getTracks().forEach((track) => track.stop());
      return;
    }
    if (useSnap) {
      scan.stop = await startSnapLens(lensView, scan.stream, cameraKitConfig);
      if (isActive()) {
        lensView.hidden = false;
        get("camera-status").textContent = "請將後鏡頭對準紅屋頂標記。";
      }
    } else {
      video.srcObject = scan.stream;
      await video.play();
      if (!isActive()) return;
      video.hidden = false;
      scan.stop = await startImageTracking(video, () => {
        if (!isActive()) return;
        stopScanner();
        get("camera-view").hidden = true;
        get("quiz").hidden = false;
        get("question").focus();
      });
      if (isActive()) {
        get("reticle").hidden = false;
        get("camera-status").textContent = "把整張紅屋頂標記放入取景框。";
      }
    }
    if (!isActive()) scan.stop?.();
  } catch (error) {
    if (!isActive()) return;
    stopScanner();
    video.hidden = true;
    lensView.hidden = true;
    get("reticle").hidden = true;
    const messages = {
      NotAllowedError: "相機權限未開啟。請在瀏覽器允許相機權限後重試。",
      NotFoundError: "這台裝置沒有可使用的相機。",
      NotReadableError: "無法開啟相機。請關閉正在使用相機的程式後重試。",
    };
    get("camera-status").textContent = messages[error.name] ?? "無法啟動圖像追蹤。請確認網路與瀏覽器支援後重試。";
    console.error(error);
  }
}

document.querySelectorAll(".answer").forEach((answer) => {
  answer.addEventListener("click", () => {
    get("answer-result").textContent = answer.dataset.answer === "true"
      ? "答對了！留意三角形山牆上方和兩側的紅色屋頂。"
      : "再觀察一下，三角形山牆上方和兩側是紅色屋頂。";
  });
});

function renderCollection() {
  get("cattle-card").classList.toggle("unlocked", cattleUnlocked);
  get("progress").textContent = cattleUnlocked ? "1 / 1" : "0 / 1";
  get("card-state").textContent = cattleUnlocked ? "已解鎖" : "未解鎖";
  get("species-details").hidden = !cattleUnlocked;
}

renderCollection();
const photoButtons = [get("upload"), get("capture")];
const photoInputs = [get("photo-file"), get("camera-file")];
photoInputs.forEach((input, index) => {
  photoButtons[index].addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const [file] = input.files;
    input.value = "";
    if (file) void identifyPhoto(file);
  });
});

let modelPromise;
function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("無法下載辨識套件"));
    };
    document.head.append(script);
  });
}

function loadModel() {
  modelPromise ??= (async () => {
    if (!window.tf) await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js");
    if (!window.cocoSsd) await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
    return window.cocoSsd.load({ base: "lite_mobilenet_v2" });
  })().catch((error) => {
    modelPromise = undefined;
    throw error;
  });
  return modelPromise;
}

async function identifyPhoto(file) {
  const status = get("photo-status");
  if (file.size > 25 * 1024 * 1024) {
    status.textContent = "照片超過 25 MB，請選擇較小的照片。";
    return;
  }
  photoButtons.forEach((button) => { button.disabled = true; });
  status.textContent = "正在辨識照片，首次需要下載模型…";
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      status.textContent = "無法讀取這張照片。可改用 JPG 或 PNG。";
      return;
    }
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const model = await loadModel();
    const predictions = await model.detect(canvas, 15, 0.6);
    if (!predictions.some(({ class: label, score }) => label === "cow" && score >= 0.6)) {
      status.textContent = "沒有辨識到清楚的牛隻。請把牛拍得大一點，再試一次。";
      return;
    }
    status.textContent = cattleUnlocked ? "已收錄。這張乳牛圖鑑已經解鎖。" : "辨識到家牛，乳牛圖鑑已解鎖！";
    cattleUnlocked = true;
    renderCollection();
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
      status.textContent += " 目前瀏覽器無法保存進度。";
    }
  } catch (error) {
    status.textContent = "辨識暫時無法使用。請確認網路連線後重試。";
    console.error(error);
  } finally {
    URL.revokeObjectURL(url);
    photoButtons.forEach((button) => { button.disabled = false; });
  }
}
