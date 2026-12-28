import { questions, species } from "./content.js?v=animals";
import { count } from "./state.js";

document.querySelector("#home-quiz").textContent = count("correct", questions.map(({ id }) => id)) * 10 + " / 120 分";
document.querySelector("#home-collection").textContent = "已收藏 " + count("species", species.map(({ id }) => id)) + " / " + species.length;
document.querySelector("#home-map").textContent = "已探索 " + count("visited", ["Z01", "Z02", "Z03", "Z04", "Z05", "Z06"]) + " / 6";
