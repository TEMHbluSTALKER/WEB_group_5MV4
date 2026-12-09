import { PALETTES, FONTS, SPECIMENS, DEFAULT_STATE } from "./data.js";
import { loadState, saveState, resetState } from "./storage.js";

const loaded = loadState();
let state = loaded.state;
let storageAvailable = loaded.available;
let toastTimer;
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

const pageNames = { brand:"БРЕНД", color:"ЦВЕТ", type:"ТИПОГРАФИКА", application:"ПРИМЕНЕНИЕ", brandbook:"ИТОГОВЫЙ БРЕНДБУК" };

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
  const brandbookTitle=$("#brandbook-title"); if(brandbookTitle) brandbookTitle.textContent=state.name.trim() || "FLORA 404";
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
  const p=currentPalette();
  const headingFont=fontFor("heading"), bodyFont=fontFor("body"), techFont=fontFor("tech");
  const s=currentSpecimen();
  const safe=(value)=>escapeHTML(value || "—");
  const name=safe(state.name.trim() || "FLORA 404");
  const slogan=safe(state.slogan.trim() || "Архив невозможной флоры");
  const swatches=p.swatches
    ? p.swatches.map((hex,index)=>[p.swatchLabels?.[index] || `Цвет ${index+1}`,hex])
    : [["Фон",p.bg],["Текст",p.ink],["Акцент",p.accent],["Дополнительный",p.soft]];
  const pageFonts=`--page-heading-font:${headingFont.family};--page-body-font:${bodyFont.family};--page-tech-font:${techFont.family};--page-heading-weight:${state.headingWeight};--page-body-weight:${state.bodyWeight};--page-tech-weight:${state.techWeight};`;
  const lightPage=`${pageFonts}--page-bg:${p.surface};--page-ink:${p.ink};--page-accent:${p.accent};--page-muted:${p.muted};--page-line:${p.line};--page-soft:${p.soft};`;
  const colorPage=`${pageFonts}--page-bg:${p.bg};--page-ink:${p.ink};--page-accent:${p.accent};--page-muted:${p.muted};--page-line:${p.line};--page-soft:${p.soft};`;
  const darkPage=`${pageFonts}--page-bg:${p.inverseBg};--page-ink:${p.inverseText};--page-accent:${p.inverseAccent};--page-muted:${p.inverseMuted};--page-line:${p.inverseLine};--page-soft:${p.inverseSoft};`;
  const swatchMarkup=swatches.map(([label,hex],index)=>`
    <div class="book-swatch">
      <span class="book-swatch-color" style="background:${hex}"></span>
      <b>${escapeHTML(hex.toUpperCase())}</b>
      <small>${escapeHTML(label)}</small>
    </div>`).join("");
  const posterMarkup=$("#poster-mockup").outerHTML.replace(' id="poster-mockup"',"");
  const socialMarkup=$("#social-mockup").outerHTML.replace(' id="social-mockup"',"");
  const documentMarkup=`
    <article class="brandbook-page book-cover" style="${darkPage}">
      <div class="book-cover-top">
        <svg class="book-cover-mark" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="22"></circle>
          <path d="M26 42V11M26 27C12 28 11 15 20 15c4 0 6 5 6 12ZM26 22c14 0 15-13 6-13-4 0-6 5-6 13ZM26 35c10 2 13-7 7-9-4-1-7 4-7 9Z"></path>
          <path d="M6 26h6m28 0h6M26 4v6m0 32v6"></path>
        </svg>
        <span class="book-kicker">BOTANICAL ANOMALY ARCHIVE<br>BRAND GUIDELINES / 2026</span>
      </div>
      <div class="book-cover-copy">
        <p class="book-overline">IDENTITY SYSTEM / FIELD NOTES № 004</p>
        <h1>${name}</h1>
        <p class="book-cover-slogan">${slogan}</p>
        <span class="book-cover-rule"></span>
        <p class="book-cover-description">Визуальная система архива невозможной флоры: от исследовательской идеи до фирменных носителей.</p>
      </div>
      <img class="book-cover-plant" src="${s.file}" alt="${safe(s.name)}" style="filter:${p.plantFilter || "none"}">
      <div class="book-cover-bottom">
        <span>FL—404—${s.id} / SPECIMEN ${s.id}</span>
        <span>01 — 06</span>
      </div>
    </article>

    <article class="brandbook-page" style="${lightPage}">
      <div class="book-page-head"><span>01 / BRAND FOUNDATION</span><span>${name}</span></div>
      <div class="book-section-label">IDENTITY / ПАСПОРТ БРЕНДА</div>
      <h2 class="book-page-title">Идея, которая<br><em>становится архивом.</em></h2>
      <p class="book-lead">${slogan}</p>
      <div class="book-info-grid">
        <section class="book-info-card book-info-wide">
          <span class="book-info-index">01 / ЦЕЛЬ</span>
          <h3>Назначение проекта</h3>
          <p>${safe(state.goal)}</p>
        </section>
        <section class="book-info-card">
          <span class="book-info-index">02 / АУДИТОРИЯ</span>
          <h3>Для кого существует архив</h3>
          <p>${safe(state.audience)}</p>
        </section>
        <section class="book-info-card">
          <span class="book-info-index">03 / ХАРАКТЕР</span>
          <h3>Характер бренда</h3>
          <p>${safe(state.character)}</p>
        </section>
      </div>
      <blockquote class="book-manifesto">«Мы исследуем то, чего не существует. И документируем то, что невозможно объяснить.»</blockquote>
      <div class="book-page-footer"><span>FLORA 404 / BRAND FOUNDATION</span><span>02</span></div>
    </article>

    <article class="brandbook-page" style="${colorPage}">
      <div class="book-page-head"><span>02 / CHROMATIC SYSTEM</span><span>COLOR INDEX</span></div>
      <div class="book-section-label">ЦВЕТОВАЯ СИСТЕМА</div>
      <h2 class="book-page-title">Цвет — это <em>среда.</em></h2>
      <p class="book-lead">${escapeHTML(p.name)} — ${escapeHTML(p.description || "Выбранная цветовая система бренда.")}</p>
      <div class="book-swatch-grid">${swatchMarkup}</div>
      <div class="book-color-notes">
        <div><span>ОСНОВНОЙ ФОН</span><b>${p.bg}</b></div>
        <div><span>ОСНОВНОЙ ТЕКСТ</span><b>${p.ink}</b></div>
        <div><span>АКЦЕНТ</span><b>${p.accent}</b></div>
      </div>
      <div class="book-color-sample">
        <span>LIVE COLOR APPLICATION</span>
        <strong>${name}</strong>
        <em>${slogan}</em>
        <small>FL—404—${s.id} / ARCHIVE ENTRY</small>
      </div>
      <div class="book-page-footer"><span>COLOR SYSTEM / ${escapeHTML(p.name.toUpperCase())}</span><span>03</span></div>
    </article>

    <article class="brandbook-page" style="${lightPage}">
      <div class="book-page-head"><span>03 / TYPOGRAPHIC SYSTEM</span><span>TYPE SPECIMEN</span></div>
      <div class="book-section-label">ТИПОГРАФИЧЕСКАЯ СИСТЕМА</div>
      <h2 class="book-page-title">Форма <em>звучания.</em></h2>
      <p class="book-lead">Три гарнитуры распределяют роли: выразительность, удобство чтения и точность архивной маркировки.</p>
      <section class="book-type-role">
        <div class="book-type-meta"><b>01 / ЗАГОЛОВКИ</b><span>${headingFont.label} · ${state.headingWeight} · ${state.headingSize}px</span></div>
        <p class="book-type-heading" style="font-family:${headingFont.family};font-weight:${state.headingWeight};font-size:${Math.max(1.4,Math.min(state.headingSize/16,3))}em">${safe(state.typeHeading)}</p>
      </section>
      <section class="book-type-role">
        <div class="book-type-meta"><b>02 / ОСНОВНОЙ ТЕКСТ</b><span>${bodyFont.label} · ${state.bodyWeight} · ${state.bodySize}px</span></div>
        <p class="book-type-body" style="font-family:${bodyFont.family};font-weight:${state.bodyWeight};font-size:${Math.max(.9,Math.min(state.bodySize/12,1.5))}em">${safe(state.typeBody)}</p>
      </section>
      <section class="book-type-role">
        <div class="book-type-meta"><b>03 / ТЕХНИЧЕСКИЕ ПОДПИСИ</b><span>${techFont.label} · ${state.techWeight} · ${state.techSize}px</span></div>
        <p class="book-type-tech" style="font-family:${techFont.family};font-weight:${state.techWeight};font-size:${Math.max(.7,Math.min(state.techSize/12,1.15))}em">FL—404—${s.id} / ${s.latin.toUpperCase()} / STATUS: ${s.status}</p>
      </section>
      <div class="book-alphabet">АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ<br>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>0123456789 / № ! ? &amp; %</div>
      <div class="book-page-footer"><span>TYPOGRAPHY / 03 TYPE ROLES</span><span>04</span></div>
    </article>

    <article class="brandbook-page book-specimen-page" style="${darkPage}">
      <div class="book-page-head"><span>04 / ARCHIVE SPECIMEN</span><span>ENTRY ${s.id}</span></div>
      <div class="book-section-label">БОТАНИЧЕСКИЙ ОБРАЗЕЦ</div>
      <h2 class="book-page-title">${safe(s.name)}</h2>
      <p class="book-specimen-latin">${escapeHTML(s.latin)}</p>
      <div class="book-specimen-layout">
        <div class="book-specimen-image-wrap"><img src="${s.file}" alt="${safe(s.name)}" style="filter:${p.plantFilter || "none"}"></div>
        <div class="book-specimen-data">
          <span class="book-info-index">FL—404—${s.id}</span>
          <h3>Описание наблюдения</h3>
          <p>${safe(s.property)}</p>
          <div class="book-status"><span>STATUS</span><b>${escapeHTML(s.status)}</b></div>
          <p class="book-specimen-note">Образец включён в архив невозможной флоры и представлен в фирменной системе как визуальный символ исследовательского проекта.</p>
        </div>
      </div>
      <div class="book-page-footer"><span>BOTANICAL ANOMALY ARCHIVE / SPECIMEN ${s.id}</span><span>05</span></div>
    </article>

    <article class="brandbook-page book-applications-page" style="${lightPage}">
      <div class="book-page-head"><span>05 / BRAND APPLICATIONS</span><span>OUTPUT / 02</span></div>
      <div class="book-section-label">ПРИМЕНЕНИЕ ФИРМЕННОГО СТИЛЯ</div>
      <h2 class="book-page-title">Архив выходит <em>в мир.</em></h2>
      <p class="book-lead">Выбранные параметры применены к двум носителям. Композиция: ${state.layoutId==="dossier"?"B / Досье":"A / Гербарий"}.</p>
      <div class="book-application-grid">
        <div class="book-application-item"><span class="book-application-caption">01 / POSTER · A3</span>${posterMarkup}</div>
        <div class="book-application-item"><span class="book-application-caption">02 / SOCIAL CARD · 1:1</span>${socialMarkup}</div>
      </div>
      <div class="book-page-footer"><span>FLORA 404 / BRAND APPLICATIONS</span><span>06</span></div>
    </article>`;
  $("#brandbook-preview").innerHTML=documentMarkup;
  $("#print-sheet").innerHTML=documentMarkup;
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
$("#print-button").addEventListener("click",async()=>{
  if(!state.name.trim()||!state.slogan.trim()){
    setPage("brand");showToast("Заполните обязательные поля названия и слогана");return;
  }
  renderPrintSheet();
  try{
    if(document.fonts?.ready) await document.fonts.ready;
    const images=[...$("#print-sheet").querySelectorAll("img")];
    await Promise.all(images.map(image=>image.complete
      ? Promise.resolve()
      : new Promise(resolve=>{image.onload=resolve;image.onerror=resolve;})));
  }catch(error){}
  window.print();
});

if(!storageAvailable){
  showStorageNotice(loaded.recovered?"Не удалось прочитать сохранённый черновик. Загружены демонстрационные данные; сайт продолжает работать без сохранения.":"Хранилище браузера недоступно. Сайт продолжает работать без сохранения.");
  $("#saved-inline").textContent="● Без сохранения";
}
$$("[data-state]").forEach(control=>{const key=control.dataset.state;if(key in state)control.value=state[key]});
updateAll();
const initialPage=location.hash.replace("#","");
if(pageNames[initialPage])setPage(initialPage);
