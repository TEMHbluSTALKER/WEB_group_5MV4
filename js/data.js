export const PALETTES = {
  herbarium: {
    id:"herbarium", name:"Зимние ягоды", role:"Основная",
    bg:"#C2DCF1", ink:"#000428", accent:"#8E0C45", soft:"#73B1FE", accentText:"#FFFFFF",
    surface:"#F6FAFD", surface2:"#DCEBFA", surface3:"#D5E7F7", surface4:"#FBFDFF",
    muted:"#465A76", line:"#B3CDE3", hover:"#D9EAF8",
    inverseBg:"#000428", inverseBg2:"#4D061C", inverseText:"#F6FAFD",
    inverseMuted:"#C2DCF1", inverseSoft:"#C2DCF1", inverseAccent:"#73B1FE",
    inverseLine:"#42516F", inverseAccentText:"#000428", plantFilter:"none",
    swatches:["#4D061C","#8E0C45","#C2DCF1","#73B1FE","#000428"],
    swatchLabels:["Тёмный бордовый","Ягодный","Ледяной","Голубой","Полночь"],
    description:"Ягодные оттенки на холодном голубом фоне"
  },
  bioluminescence: {
    id:"bioluminescence", name:"Биолюминесценция", role:"Ночная",
    bg:"#14221C", ink:"#EDF3E7", accent:"#BCE478", soft:"#293E33", accentText:"#14221C",
    surface:"#1C2D24", surface2:"#19291F", surface3:"#293E33", surface4:"#203329",
    muted:"#A8B6A3", line:"#3A4B3D", hover:"#314A38",
    inverseBg:"#0D1812", inverseBg2:"#1C3022", inverseText:"#EDF3E7",
    inverseMuted:"#B7C7B0", inverseSoft:"#C9D8C2", inverseAccent:"#BCE478",
    inverseLine:"#3D5644", inverseAccentText:"#14221C", plantFilter:"saturate(1.12)",
    description:"Ночная лаборатория и светящиеся виды"
  },
  anomaly: {
    id:"anomaly", name:"Аномалия", role:"Цифровая",
    bg:"#EFEDF4", ink:"#242033", accent:"#6743B5", soft:"#DCD3EE", accentText:"#FFFFFF",
    surface:"#F8F6FB", surface2:"#E8E4EF", surface3:"#E1DCEC", surface4:"#FBFAFD",
    muted:"#77718A", line:"#D4CDE2", hover:"#DDD6EC",
    inverseBg:"#242033", inverseBg2:"#39304F", inverseText:"#EFEDF4",
    inverseMuted:"#C6BBDD", inverseSoft:"#D8D1E6", inverseAccent:"#B9A5E7",
    inverseLine:"#5E527B", inverseAccentText:"#242033", plantFilter:"hue-rotate(138deg) saturate(.92)",
    description:"Цифровой сбой в системе классификации"
  }
};

export const FONTS = {
  cormorant: { label:"Cormorant Garamond", family:"'Cormorant Garamond', Georgia, serif" },
  manrope: { label:"Manrope", family:"'Manrope', Arial, sans-serif" },
  plex: { label:"IBM Plex Mono", family:"'IBM Plex Mono', monospace" }
};

export const SPECIMENS = {
  "001": { id:"001", name:"Стеклянный папоротник", latin:"Filix vitrea", status:"CLASSIFIED", property:"Прозрачные листья преломляют солнечный свет.", file:"assets/plants/001-filix-vitrea.webp" },
  "002": { id:"002", name:"Поглотитель света", latin:"Umbra vorax", status:"UNDER OBSERVATION", property:"Цветок поглощает свет и создаёт область полумрака.", file:"assets/plants/002-umbra-vorax.webp" },
  "003": { id:"003", name:"Люминесцентная орхидея", latin:"Orchis noctiluca", status:"ACTIVE", property:"Излучает свет при снижении температуры.", file:"assets/plants/003-orchis-noctiluca.webp" },
  "004": { id:"004", name:"Невесомник", latin:"Radix levitas", status:"UNRESOLVED", property:"Корневая система развивается в воздухе.", file:"assets/plants/004-radix-levitas.webp" },
  "005": { id:"005", name:"Бесконечный лист", latin:"Folium infinitum", status:"RECURSIVE", property:"Каждый лист повторяет структуру всего организма.", file:"assets/plants/005-folium-infinitum.webp" },
  "006": { id:"006", name:"Флора нулевого типа", latin:"Flora nullis", status:"UNKNOWN", property:"Нестабильный организм, отдельные части которого периодически исчезают.", file:"assets/plants/006-flora-nullis.webp" }
};

export const DEFAULT_STATE = {
  name:"FLORA 404",
  slogan:"Архив невозможной флоры",
  audience:"Любители науки, фантастики, ботаники и экспериментального дизайна.",
  goal:"Исследование и каталогизация несуществующих растений и аномальных форм жизни.",
  character:"Научный, загадочный, экспериментальный",
  paletteId:"herbarium",
  headingFontId:"cormorant",
  headingWeight:600,
  headingSize:48,
  bodyFontId:"manrope",
  bodyWeight:400,
  bodySize:15,
  techFontId:"plex",
  techWeight:400,
  techSize:8,
  typeHeading:"Архив невозможной флоры",
  typeBody:"Мы исследуем растения, которые не существуют в природе. Каждый образец получает собственный индекс, описание и статус наблюдения.",
  layoutId:"herbarium",
  specimenId:"006"
};

export const STORAGE_KEY = "brandbook-draft";
