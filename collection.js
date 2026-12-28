import { species } from "./content.js?v=ranch-plants";
import { collected, count, record, resetSpecies, sourceLink } from "./state.js?v=reset-collection";

const grid = document.querySelector("#species-grid");
const result = document.querySelector("#photo-result");
const preview = document.querySelector("#photo-preview");
const status = document.querySelector("#photo-status");
const resetButton = document.querySelector("#reset-collection");
const photoButtons = [...document.querySelectorAll("[data-input]")];
const rejectLabels = [
  "person", "farm building", "empty pasture", "landscape", "dog", "cat", "chicken",
  "other bird", "goose", "another butterfly", "unidentified green tree leaves",
  "another plant", "group of different subjects", "blurry photo",
];
const labels = [...species.map((entry) => entry.label), ...rejectLabels];
let classifierPromise;
let cattleDetectorPromise;
let previewUrl;

const photoPath = (photo) => "assets/species-" + photo + ".jpg";

function makeCard(entry) {
  const unlocked = collected("species", entry.id);
  const col = document.createElement("div");
  col.className = "col";

  const card = document.createElement("article");
  card.className = "card species-card h-100" + (unlocked ? "" : " locked");

  const image = document.createElement("img");
  image.className = "card-img-top";
  image.alt = unlocked ? entry.name : "未解鎖的物種參考照片";
  image.loading = "lazy";
  image.src = photoPath(entry.cardPhoto ?? entry.photo);
  if (entry.cardPhotoPosition) image.style.objectPosition = entry.cardPhotoPosition;

  const body = document.createElement("div");
  body.className = "card-body";
  const statusLabel = document.createElement("small");
  statusLabel.className = "eyebrow";
  const category = entry.id.startsWith("P") ? "植物" : "動物";
  statusLabel.textContent = category + (unlocked ? "・已收藏" : "・待解鎖");
  const title = document.createElement("h2");
  title.className = "card-title mt-1";
  title.textContent = unlocked ? entry.name : "尋找提示";
  const description = document.createElement("p");
  description.className = "card-text mb-2";
  description.textContent = unlocked ? entry.detail : entry.hint;
  body.append(statusLabel, title);

  if (unlocked && entry.scientific) {
    const latin = document.createElement("p");
    latin.className = "small fst-italic mb-2";
    latin.textContent = entry.scientific;
    body.append(latin);
  }
  body.append(description);
  if (unlocked && entry.sources.length) {
    const references = document.createElement("div");
    references.className = "d-flex flex-wrap gap-2 small";
    for (const source of entry.sources) references.append(sourceLink(...source));
    body.append(references);
  }

  const credit = document.createElement("div");
  credit.className = "card-footer small";
  if (entry.projectPhoto) {
    credit.textContent = "圖鑑照片由專題小組提供";
  } else {
    const license = entry.license ?? (entry.author ? "CC BY" : "CC0");
    const licenseUrls = {
      "CC BY": "https://creativecommons.org/licenses/by/4.0/",
      "CC BY-SA": "https://creativecommons.org/licenses/by-sa/4.0/",
      CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
    };
    if (entry.cardPhoto) credit.textContent = "圖鑑照片由專題小組提供 · ";
    const author = entry.author || "iNaturalist";
    const creditLabel = entry.cardPhoto ? "辨識參考照：" + author : author;
    credit.append(sourceLink(creditLabel, entry.photoSource ?? "https://www.inaturalist.org/photos/" + entry.photo));
    credit.append(" · ", sourceLink(license, licenseUrls[license]));
  }
  card.append(image, body, credit);
  col.append(card);
  return col;
}

function render() {
  document.querySelector("#collection-count").textContent = count("species", species.map(({ id }) => id)) + " / " + species.length + " 已收藏";
  grid.replaceChildren(...species.map(makeCard));
}

async function boundedImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 768 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve, reject) => canvas.toBlob((photo) => photo ? resolve(photo) : reject(new Error("Invalid photo")), "image/jpeg", 0.9));
    return { canvas, blob };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function getClassifier() {
  classifierPromise ??= import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1").then(async ({
    env, AutoTokenizer, AutoProcessor, CLIPTextModelWithProjection,
    CLIPVisionModelWithProjection, RawImage, dot, softmax,
  }) => {
    env.allowLocalModels = false;
    const model = "Xenova/mobileclip_s0";
    const options = { device: "wasm", dtype: "q8", revision: "20c6e4f26ad3f7f7e9cde13c4f9bb54852dd42c6" };
    const [tokenizer, textModel, processor, visionModel] = await Promise.all([
      AutoTokenizer.from_pretrained(model, options),
      CLIPTextModelWithProjection.from_pretrained(model, options),
      AutoProcessor.from_pretrained(model, options),
      CLIPVisionModelWithProjection.from_pretrained(model, { ...options, dtype: "fp32" }),
    ]);
    const prompts = tokenizer(labels.map((label) => "a photo of " + label), { padding: "max_length", truncation: true });
    const { text_embeds: textEmbeddings } = await textModel(prompts);
    const textVectors = textEmbeddings.normalize().tolist();
    await textModel.dispose();
    async function embed(url) {
      const inputs = await processor(await RawImage.read(url));
      const { image_embeds: imageEmbeddings } = await visionModel(inputs);
      const [imageVector] = imageEmbeddings.normalize().tolist();
      return imageVector;
    }

    const references = [];
    for (const entry of species) {
      references.push({
        entry,
        vector: await embed(new URL(photoPath(entry.photo), document.baseURI).href),
      });
    }

    return async (url) => {
      const imageVector = await embed(url);
      const [nearest, secondNearest] = references
        .map(({ entry, vector }) => ({ entry, similarity: dot(imageVector, vector) }))
        .sort((a, b) => b.similarity - a.similarity);
      const margin = nearest.similarity - secondNearest.similarity;
      if (nearest.similarity >= 0.9 && margin >= 0.08) return nearest.entry;

      const probabilities = softmax(textVectors.map((vector) => dot(imageVector, vector) * 100));
      const [best, runnerUp] = Array.from(probabilities, (score, index) => ({ label: labels[index], score }))
        .sort((a, b) => b.score - a.score);
      if (best.label === nearest.entry.label && best.score >= 0.8 && best.score - runnerUp.score >= 0.15
          && nearest.similarity >= 0.65 && margin >= 0.04) return nearest.entry;
      return undefined;
    };
  }).catch((error) => {
    classifierPromise = undefined;
    throw error;
  });
  return classifierPromise;
}

async function detectCattle(canvas) {
  cattleDetectorPromise ??= (async () => {
    if (!globalThis.tf) await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js");
    if (!globalThis.cocoSsd) await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
    return globalThis.cocoSsd.load({ base: "lite_mobilenet_v2" });
  })().catch((error) => {
    cattleDetectorPromise = undefined;
    throw error;
  });
  const detector = await cattleDetectorPromise;
  const detections = await detector.detect(canvas, 10, 0.5);
  const cattle = detections.filter(({ class: name, score }) => name === "cow" && score >= 0.7);
  if (cattle.length >= 2 || cattle.some(({ score }) => score >= 0.8)) {
    return species.find(({ id }) => id === "D01");
  }
  return undefined;
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Failed to load " + url));
    };
    document.head.append(script);
  });
}

async function recognize(file) {
  photoButtons.forEach((button) => { button.disabled = true; });
  resetButton.disabled = true;
  result.hidden = false;
  preview.hidden = true;
  status.textContent = "正在讀取照片…";
  let decoded = false;
  try {
    const { canvas, blob } = await boundedImage(file);
    decoded = true;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(blob);
    preview.src = previewUrl;
    preview.hidden = false;
    status.textContent = "正在辨識。第一次會下載模型，請稍候…";
    const classifier = await getClassifier();
    let entry = await classifier(previewUrl);
    if (!entry) {
      try {
        entry = await detectCattle(canvas);
      } catch (error) {
        console.warn("Cattle detection unavailable", error);
      }
    }
    if (!entry) {
      status.textContent = "這張照片還無法確認。請靠近主體，用清楚的光線重拍。";
      return;
    }
    const isNew = record("species", entry.id);
    status.textContent = isNew ? "已解鎖「" + entry.name + "」。" : "辨識到「" + entry.name + "」，已經在你的收藏中。";
    render();
  } catch (error) {
    console.warn("Photo recognition failed", error);
    status.textContent = decoded ? "辨識模型暫時無法使用。請確認網路後重試。" : "無法讀取這張照片。請重新拍照，或選擇瀏覽器支援的 JPEG、PNG 圖片。";
  } finally {
    photoButtons.forEach((button) => { button.disabled = false; });
    resetButton.disabled = false;
  }
}

for (const button of photoButtons) {
  const input = document.getElementById(button.dataset.input);
  button.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const file = input.files[0];
    input.value = "";
    if (file) void recognize(file);
  });
}
resetButton.addEventListener("click", () => {
  resetSpecies();
  result.hidden = true;
  preview.hidden = true;
  preview.removeAttribute("src");
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
  render();
});
render();
