import { PALETTES, FONTS, SPECIMENS, DEFAULT_STATE } from "./data.js";
import { loadState, saveState, resetState } from "./storage.js";

const loaded = loadState();
let state = loaded.state;
let storageAvailable = loaded.available;
let toastTimer;
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

const pageNames = { brand:"БРЕНД", color:"ЦВЕТ", type:"ТИПОГРАФИКА", application:"ПРИМЕНЕНИЕ" };

function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
}
function currentPalette(){ return PALETTES[state.paletteId] || PALETTES.herbarium; }
function fontFor(role){ return FONTS[state[`${role}FontId`]] || FONTS.cormorant; }
function currentSpecimen(){ return SPECIMENS[state.specimenId] || SPECIMENS["006"]; }
function persist(){
  if (!storageAvailable) return;
  storageAvailable = saveState(state);
  if (!storageAvailable) showStorageNotice("Не удалось сохранить черновик. Работа продолжается без сохранения в этом браузере.");
  else $("#saved-inline").textContent = "● Черновик сохранён";
}
function showStorageNotice(message){
  const el=$("#storage-notice"); el.hidden=false; el.textContent=message;
}
function showToast(message){
  const el=$("#toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),1900);
}
function setPage(page){
  if (!pageNames[page]) return;
  $$("[data-section]").forEach(section=>{
    const active=section.dataset.section===page;
    section.hidden=!active; section.classList.toggle("active",active);
  });
  $$(".nav-item").forEach(button=>button.classList.toggle("active",button.dataset.page===page));
  $("#current-crumb").textContent=pageNames[page];
  history.replaceState(null,"",`#${page}`);
  window.scrollTo({top:0,behavior:"smooth"});
}
function applyTheme(){
  const p=currentPalette();
  const root=document.documentElement;
  const variables = {
    "--bg":p.bg, "--ink":p.ink, "--accent":p.accent, "--soft":p.soft,
    "--paper":p.surface, "--surface":p.surface, "--surface-2":p.surface2,
    "--surface-3":p.surface3, "--surface-4":p.surface4,
    "--muted":p.muted, "--line":p.line, "--hover":p.hover,
    "--inverse-bg":p.inverseBg, "--inverse-bg-2":p.inverseBg2,
    "--inverse-text":p.inverseText, "--inverse-muted":p.inverseMuted,
    "--inverse-soft":p.inverseSoft, "--inverse-accent":p.inverseAccent,
    "--inverse-line":p.inverseLine, "--inverse-accent-text":p.inverseAccentText,
    "--accent-text":p.accentText, "--plant-filter":p.plantFilter || "none"
  };
  Object.entries(variables).forEach(([name,value])=>root.style.setProperty(name,value));
}
function updateBrand(){
  const name=escapeHTML(state.name.trim() || "FLORA 404");
  const slogan=escapeHTML(state.slogan.trim() || "Архив невозможной флоры");
  $("#hero-brand-name").innerHTML=name.replace(/404/g,"<span>404</span>");
  $("#hero-brand-slogan").textContent=state.slogan || "Архив невозможной флоры";
  $("#field-name").value=state.name;
  $("#field-slogan").value=state.slogan;
  $("#field-audience").value=state.audience;
  $("#field-goal").value=state.goal;
  $("#field-character").value=state.character;
  $("#error-name").textContent=state.name.trim() ? "" : "Введите название бренда.";
  $("#error-slogan").textContent=state.slogan.trim() ? "" : "Введите слоган.";
  $("#field-name").setAttribute("aria-invalid",String(!state.name.trim()));
  $("#field-slogan").setAttribute("aria-invalid",String(!state.slogan.trim()));
}
function renderPaletteCards(){
  $$(".palette-card").forEach(card=>{
    const selected=card.dataset.palette===state.paletteId;
    const palette=PALETTES[card.dataset.palette];
    card.classList.toggle("selected",selected);
    $(".selected-mark",card).textContent=selected?"✓ ВЫБРАНО":"ВЫБРАТЬ";
    card.setAttribute("aria-pressed",String(selected));
    if(palette?.swatches){
      $(".swatch-row",card).innerHTML=palette.swatches.map(hex=>`<i style="background:${hex}"></i>`).join("");
    }
  });
  const p=currentPalette();
  const preview=$("#palette-preview");
  preview.style.setProperty("--preview-bg",p.bg);
  preview.style.setProperty("--preview-ink",p.ink);
  preview.style.setProperty("--preview-accent",p.accent);
  preview.style.setProperty("--preview-button-text",p.accentText);
  const swatches=p.swatches
    ? p.swatches.map((hex,index)=>[p.swatchLabels?.[index] || `Цвет ${index+1}`,hex])
    : [["Фон",p.bg],["Текст",p.ink],["Акцент",p.accent],["Доп.",p.soft]];
  $("#color-values").innerHTML=swatches
    .map(([label,hex])=>`<div class="color-value"><div class="color-chip" style="background:${hex}"></div><strong>${hex}</strong><span>${label}</span><button class="copy-hex" type="button" data-copy="${hex}">Копировать</button></div>`).join("");
  const ratio=contrastRatio(p.ink,p.bg).toFixed(2);
  const accentRatio=contrastRatio(p.accentText,p.accent).toFixed(2);
  $("#contrast-line").textContent=`Контраст основного текста: ${ratio}:1 · Контраст текста на акцентной кнопке: ${accentRatio}:1. Значения рассчитаны по формуле WCAG.`;
}
function updateTypography(){
  const controls = [
    ["heading-font","headingFontId"],["heading-weight","headingWeight"],["heading-size","headingSize"],
    ["body-font","bodyFontId"],["body-weight","bodyWeight"],["body-size","bodySize"],
    ["tech-font","techFontId"],["tech-weight","techWeight"],["tech-size","techSize"],
    ["type-heading-text","typeHeading"],["type-body-text","typeBody"]
  ];
  controls.forEach(([id,key])=>{ const el=document.getElementById(id); if(el) el.value=state[key]; });
  $("#heading-size-value").textContent=`${state.headingSize} px`;
  $("#body-size-value").textContent=`${state.bodySize} px`;
  $("#tech-size-value").textContent=`${state.techSize} px`;

  const panel=$("#type-preview-panel");
  panel.style.setProperty("--spec-heading-font",fontFor("heading").family);
  panel.style.setProperty("--spec-heading-weight",state.headingWeight);
  panel.style.setProperty("--spec-heading-size",`${state.headingSize}px`);
  panel.style.setProperty("--spec-body-font",fontFor("body").family);
  panel.style.setProperty("--spec-body-weight",state.bodyWeight);
  panel.style.setProperty("--spec-body-size",`${state.bodySize}px`);
  panel.style.setProperty("--spec-tech-font",fontFor("tech").family);
  panel.style.setProperty("--spec-tech-weight",state.techWeight);
  panel.style.setProperty("--spec-tech-size",`${state.techSize}px`);
  $("#type-preview-heading").textContent=state.typeHeading || "Введите заголовок";
  $("#type-preview-body").textContent=state.typeBody || "Введите основной текст";
}
function renderMockups(){
  const p=currentPalette(), headingFont=fontFor("heading"), bodyFont=fontFor("body"), techFont=fontFor("tech"), s=currentSpecimen();
  const title=escapeHTML(state.name.trim()||"FLORA 404");
  const slogan=escapeHTML(state.slogan.trim()||"Архив невозможной флоры");
  const specimenName=escapeHTML(s.name);
  const specimenLatin=escapeHTML(s.latin);
  const commonStyle=`--mock-bg:${p.bg};--mock-ink:${p.ink};--mock-accent:${p.accent};--mock-accent-text:${p.accentText};--mock-heading-font:${headingFont.family};--mock-heading-weight:${state.headingWeight};--mock-heading-size:${state.headingSize}px;--mock-body-font:${bodyFont.family};--mock-body-weight:${state.bodyWeight};--mock-tech-font:${techFont.family};--mock-tech-weight:${state.techWeight};--mock-tech-size:${state.techSize}px`;
  const layout=state.layoutId==="dossier"?"layout-dossier":"layout-herbarium";
  $("#poster-mockup").className=`poster-mockup ${layout}`;
  $("#poster-mockup").setAttribute("style",commonStyle);
  $("#poster-mockup").innerHTML=`
    <div class="mock-top"><span>BOTANICAL ANOMALY ARCHIVE</span><span>№ ${s.id}</span></div>
    <div class="mock-title">${title}</div><div class="mock-slogan">${slogan}</div>
    <img class="mock-plant" src="${s.file}" alt="${specimenName}">
    <div class="mock-bottom"><span><strong>${specimenLatin}</strong><br>${specimenName}</span><span>FL—404—${s.id}<br>STATUS: ${s.status}</span></div>`;
  $("#social-mockup").className=`social-mockup ${layout}`;
  $("#social-mockup").setAttribute("style",commonStyle);
  $("#social-mockup").innerHTML=`
    <div class="mock-top"><span>FLORA / 404</span><span>ENTRY ${s.id}</span></div>
    <div class="mock-title">${title}</div><div class="mock-slogan">${slogan}</div>
    <img class="mock-plant" src="${s.file}" alt="${specimenName}">
    <div class="mock-bottom"><span><strong>${specimenLatin}</strong><br>${specimenName}</span><span>ARCHIVE<br>SPECIMEN</span></div>`;
  $$(".segment").forEach(button=>button.classList.toggle("active",button.dataset.layout===state.layoutId));
  $("#specimen-select").value=state.specimenId;
}
function renderPrintSheet(){
  const p=currentPalette(), headingFont=fontFor("heading"), bodyFont=fontFor("body"), techFont=fontFor("tech"), s=currentSpecimen();
  const name=escapeHTML(state.name), slogan=escapeHTML(state.slogan);
  const safe=(v)=>escapeHTML(v||"—");
  const swatches=p.swatches
    ? p.swatches.map((hex,index)=>[p.swatchLabels?.[index] || `Цвет ${index+1}`,hex])
    : [["Фон",p.bg],["Текст",p.ink],["Акцент",p.accent],["Дополнительный",p.soft]];
  $("#print-sheet").innerHTML=`
    <div class="print-cover"><div class="print-meta">BOTANICAL ANOMALY ARCHIVE / BRAND GUIDELINES / 2026</div><h1>${name}</h1><p>${slogan}</p><div class="print-meta">FL—404—${s.id} &nbsp; / &nbsp; SPECIMEN ${s.id}</div></div>
    <section class="print-section"><h2>01 / Бриф бренда</h2><p><b>Аудитория:</b> ${safe(state.audience)}</p><p><b>Цель:</b> ${safe(state.goal)}</p><p><b>Характер:</b> ${safe(state.character)}</p></section>
    <section class="print-section"><h2>02 / Цветовая система — ${p.name}</h2><div class="print-swatch-row">${swatches.map(([label,hex])=>`<div class="print-swatch" style="background:${hex}" title="${label} ${hex}"></div>`).join("")}</div><p>${swatches.map(([label,hex])=>`${label}: ${hex}`).join(" &nbsp; · &nbsp; ")}</p></section>
    <section class="print-section"><h2>03 / Типографическая система</h2><div class="print-type-role"><p><b>Заголовки:</b> ${headingFont.label} · ${state.headingWeight} · ${state.headingSize}px</p><p style="font-family:${headingFont.family};font-size:${Math.min(state.headingSize,34)}px;font-weight:${state.headingWeight}">${safe(state.typeHeading)}</p></div><div class="print-type-role"><p><b>Основной текст:</b> ${bodyFont.label} · ${state.bodyWeight} · ${state.bodySize}px</p><p style="font-family:${bodyFont.family};font-size:${state.bodySize}px;font-weight:${state.bodyWeight}">${safe(state.typeBody)}</p></div><div class="print-type-role"><p><b>Технические подписи:</b> ${techFont.label} · ${state.techWeight} · ${state.techSize}px</p><p class="print-small" style="font-family:${techFont.family};font-weight:${state.techWeight};font-size:${state.techSize}px">FL—404—${s.id} / ${s.latin.toUpperCase()} / STATUS: ${s.status}</p></div></section>
    <section class="print-section"><h2>04 / Архивный образец</h2><div class="print-grid"><div><p><b>${s.name}</b> / <i>${s.latin}</i></p><p>${s.property}</p><p class="print-small">FL—404—${s.id} / ${s.status}</p></div><img src="${s.file}" alt="${s.name}" style="width:100%;max-height:65mm;object-fit:contain"></div></section>
    <section class="print-section"><h2>05 / Фирменные носители</h2><div class="print-assets"><div class="print-poster"><div class="print-small">01 / POSTER</div><h3>${name}</h3><p>${slogan}</p><img src="${s.file}" alt="" style="width:100%;height:53mm;object-fit:contain"><p class="print-small">${s.latin} / FL—404—${s.id}</p></div><div class="print-social"><div class="print-small">02 / SOCIAL CARD</div><h3>${name}</h3><p>${slogan}</p><img src="${s.file}" alt="" style="width:100%;height:53mm;object-fit:contain"><p class="print-small">${s.latin} / ARCHIVE ENTRY</p></div></div></section>
    <div class="print-foot">FLORA 404 · АРХИВ НЕВОЗМОЖНОЙ ФЛОРЫ · НАСТРОЙКИ ЭТОГО БРЕНДБУКА СОХРАНЕНЫ ЛОКАЛЬНО</div>`;
}
function updateAll(){
  applyTheme(); updateBrand(); renderPaletteCards(); updateTypography(); renderMockups(); renderPrintSheet();
}
function contrastRatio(foreground,background){
  const lum=hex=>{const rgb=hex.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
  const a=lum(foreground),b=lum(background);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}

$$(".nav-item").forEach(button=>button.addEventListener("click",()=>setPage(button.dataset.page)));
$$("[data-page-link]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();setPage(link.dataset.pageLink)}));
$$("[data-go]").forEach(button=>button.addEventListener("click",()=>setPage(button.dataset.go)));

$$("[data-state]").forEach(control=>{
  const eventName=control.tagName==="INPUT" && control.type==="range" ? "input" : (control.tagName==="TEXTAREA" || (control.tagName==="INPUT" && control.type==="text")) ? "input" : "change";
  control.addEventListener(eventName,()=>{
    const key=control.dataset.state;
    let value=control.value;
    if(["headingWeight","headingSize","bodyWeight","bodySize","techWeight","techSize"].includes(key)) value=Number(value);
    state[key]=value;
    if(key==="name" || key==="slogan"){
      updateBrand(); renderMockups(); renderPrintSheet();
    } else if(["headingFontId","headingWeight","headingSize","bodyFontId","bodyWeight","bodySize","techFontId","techWeight","techSize","typeHeading","typeBody"].includes(key)){
      updateTypography(); renderMockups(); renderPrintSheet();
    } else if(key==="specimenId"){
      renderMockups(); renderPrintSheet();
    } else {
      renderPrintSheet();
    }
    persist();
  });
});

$$(".palette-card").forEach(button=>button.addEventListener("click",()=>{
  state.paletteId=button.dataset.palette; applyTheme(); renderPaletteCards(); renderMockups(); renderPrintSheet(); persist();
}));
$("#color-values").addEventListener("click",async event=>{
  const button=event.target.closest("[data-copy]"); if(!button)return;
  try{await navigator.clipboard.writeText(button.dataset.copy);showToast(`${button.dataset.copy} скопирован`)}
  catch{showToast(`HEX: ${button.dataset.copy}`)}
});
$$(".segment").forEach(button=>button.addEventListener("click",()=>{
  state.layoutId=button.dataset.layout;renderMockups();renderPrintSheet();persist();
}));
$("#reset-button").addEventListener("click",()=>{
  state={...DEFAULT_STATE};
  resetState();
  $$("[data-state]").forEach(control=>{const key=control.dataset.state;if(key in state)control.value=state[key]});
  updateAll();showToast("Демонстрационные настройки восстановлены");
  $("#saved-inline").textContent=storageAvailable?"● Черновик сохранён":"● Без сохранения";
});
$("#print-button").addEventListener("click",()=>{
  if(!state.name.trim()||!state.slogan.trim()){
    setPage("brand");showToast("Заполните обязательные поля названия и слогана");return;
  }
  renderPrintSheet();window.print();
});

if(!storageAvailable){
  showStorageNotice(loaded.recovered?"Не удалось прочитать сохранённый черновик. Загружены демонстрационные данные; сайт продолжает работать без сохранения.":"Хранилище браузера недоступно. Сайт продолжает работать без сохранения.");
  $("#saved-inline").textContent="● Без сохранения";
}
$$("[data-state]").forEach(control=>{const key=control.dataset.state;if(key in state)control.value=state[key]});
updateAll();
const initialPage=location.hash.replace("#","");
if(pageNames[initialPage])setPage(initialPage);
