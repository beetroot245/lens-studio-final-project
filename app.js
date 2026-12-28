import { species } from "./content.js?v=ranch-plants";
import { count } from "./state.js";

document.querySelector("#home-collection").textContent = "已收藏 " + count("species", species.map(({ id }) => id)) + " / " + species.length;
