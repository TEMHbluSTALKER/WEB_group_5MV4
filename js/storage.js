import { DEFAULT_STATE, STORAGE_KEY, PALETTES, FONTS, SPECIMENS } from "./data.js";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state:{...DEFAULT_STATE}, available:true, recovered:false };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid state");
    const state = { ...DEFAULT_STATE, ...parsed };
    if (!PALETTES[state.paletteId]) state.paletteId = DEFAULT_STATE.paletteId;
    if (!FONTS[state.fontId]) state.fontId = DEFAULT_STATE.fontId;
    if (!SPECIMENS[state.specimenId]) state.specimenId = DEFAULT_STATE.specimenId;
    if (!["herbarium","dossier"].includes(state.layoutId)) state.layoutId = DEFAULT_STATE.layoutId;
    state.fontSize = clamp(Number(state.fontSize) || DEFAULT_STATE.fontSize, 18, 56);
    state.fontWeight = [400,500,600,700].includes(Number(state.fontWeight)) ? Number(state.fontWeight) : DEFAULT_STATE.fontWeight;
    return { state, available:true, recovered:false };
  } catch (error) {
    return { state:{...DEFAULT_STATE}, available:false, recovered:true };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    return false;
  }
}

export function resetState() {
  try { localStorage.removeItem(STORAGE_KEY); return true; }
  catch (error) { return false; }
}

function clamp(value,min,max){ return Math.min(max,Math.max(min,value)); }
