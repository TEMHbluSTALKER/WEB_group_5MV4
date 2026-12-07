import { DEFAULT_STATE, STORAGE_KEY, PALETTES, FONTS, SPECIMENS } from "./data.js";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state:{...DEFAULT_STATE}, available:true, recovered:false };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid state");
    const state = { ...DEFAULT_STATE, ...parsed };
    if (!PALETTES[state.paletteId]) state.paletteId = DEFAULT_STATE.paletteId;
    // Migrate a draft saved by the previous single-font typography controls.
    if (!("headingFontId" in parsed) && FONTS[state.fontId]) state.headingFontId = state.fontId;
    if (!("headingWeight" in parsed) && [400,500,600,700].includes(Number(state.fontWeight))) state.headingWeight = Number(state.fontWeight);
    if (!("headingSize" in parsed) && Number.isFinite(Number(state.fontSize))) state.headingSize = clamp(Number(state.fontSize), 30, 68);
    if (!FONTS[state.headingFontId]) state.headingFontId = DEFAULT_STATE.headingFontId;
    if (!FONTS[state.bodyFontId]) state.bodyFontId = DEFAULT_STATE.bodyFontId;
    if (!FONTS[state.techFontId]) state.techFontId = DEFAULT_STATE.techFontId;
    if (!SPECIMENS[state.specimenId]) state.specimenId = DEFAULT_STATE.specimenId;
    if (!["herbarium","dossier"].includes(state.layoutId)) state.layoutId = DEFAULT_STATE.layoutId;
    state.headingSize = clamp(Number(state.headingSize) || DEFAULT_STATE.headingSize, 30, 68);
    state.bodySize = clamp(Number(state.bodySize) || DEFAULT_STATE.bodySize, 12, 22);
    state.techSize = clamp(Number(state.techSize) || DEFAULT_STATE.techSize, 6, 14);
    for (const key of ["headingWeight","bodyWeight","techWeight"]) {
      state[key] = [400,500,600,700].includes(Number(state[key])) ? Number(state[key]) : DEFAULT_STATE[key];
    }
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
