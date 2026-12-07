export const PALETTES = {
  herbarium: { id:"herbarium", name:"Гербарий", role:"Основная", bg:"#F1F0E7", ink:"#21382A", accent:"#48704C", soft:"#D5DDCB", accentText:"#FFFFFF", description:"Классический ботанический архив" },
  bioluminescence: { id:"bioluminescence", name:"Биолюминесценция", role:"Ночная", bg:"#14221C", ink:"#EDF3E7", accent:"#BCE478", soft:"#293E33", accentText:"#14221C", description:"Ночная лаборатория и светящиеся виды" },
  anomaly: { id:"anomaly", name:"Аномалия", role:"Цифровая", bg:"#EFEDF4", ink:"#242033", accent:"#6743B5", soft:"#DCD3EE", accentText:"#FFFFFF", description:"Цифровой сбой в системе классификации" }
};

export const FONTS = {
  cormorant: { label:"Cormorant Garamond", family:"'Cormorant Garamond', Georgia, serif" },
  manrope: { label:"Manrope", family:"'Manrope', Arial, sans-serif" },
  plex: { label:"IBM Plex Mono", family:"'IBM Plex Mono', monospace" }
};

export const SPECIMENS = {
  "001": { id:"001", name:"Стеклянный папоротник", latin:"Filix vitrea", status:"CLASSIFIED", property:"Прозрачные листья преломляют солнечный свет.", file:"assets/plants/001-filix-vitrea.svg" },
  "002": { id:"002", name:"Поглотитель света", latin:"Umbra vorax", status:"UNDER OBSERVATION", property:"Цветок поглощает свет и создаёт область полумрака.", file:"assets/plants/002-umbra-vorax.svg" },
  "003": { id:"003", name:"Люминесцентная орхидея", latin:"Orchis noctiluca", status:"ACTIVE", property:"Излучает свет при снижении температуры.", file:"assets/plants/003-orchis-noctiluca.svg" },
  "004": { id:"004", name:"Невесомник", latin:"Radix levitas", status:"UNRESOLVED", property:"Корневая система развивается в воздухе.", file:"assets/plants/004-radix-levitas.svg" },
  "005": { id:"005", name:"Бесконечный лист", latin:"Folium infinitum", status:"RECURSIVE", property:"Каждый лист повторяет структуру всего организма.", file:"assets/plants/005-folium-infinitum.svg" },
  "006": { id:"006", name:"Флора нулевого типа", latin:"Flora nullis", status:"UNKNOWN", property:"Нестабильный организм, отдельные части которого периодически исчезают.", file:"assets/plants/006-flora-nullis.svg" }
};

export const DEFAULT_STATE = {
  name:"FLORA 404",
  slogan:"Архив невозможной флоры",
  audience:"Любители науки, фантастики, ботаники и экспериментального дизайна.",
  goal:"Исследование и каталогизация несуществующих растений и аномальных форм жизни.",
  character:"Научный, загадочный, экспериментальный",
  paletteId:"herbarium",
  fontId:"cormorant",
  fontSize:32,
  fontWeight:500,
  layoutId:"herbarium",
  previewText:"Невозможное тоже растёт.",
  specimenId:"006"
};

export const STORAGE_KEY = "brandbook-draft";
