"use strict";

const byId = id => document.getElementById(id);
const stage = byId("stage");
const editor = byId("editor");
const preview = byId("preview");
const guides = byId("guides");
const filePicker = byId("file");
const documentPicker = byId("document");
const languageMenu = byId("language-menu");
const languageToggle = byId("language-toggle");
const languageOptions = languageMenu.querySelectorAll("button[data-lang]");
const selfChecks = byId("self-check").querySelectorAll('input[type="checkbox"]');
const downloadButton = byId("download");
const zoomSlider = byId("zoom");
const tiltSlider = byId("tilt");
const brightnessSlider = byId("brightness");

const initialEdit = { x: 0, y: 0, zoom: 1, tilt: 0, turn: 0, flip: false, brightness: 100 };
let editing = { ...initialEdit };
let image = null;
let sourceBytes = 0;
let sample = false;
let outputMode = "sheet";
let geometry = { width: 0, height: 0 };
let frame = 0;
let loadSequence = 0;
let exporting = false;
let photoStatus = "";
let downloadStatus = "";
const pointers = new Map();

let downloaded = false;
const docChips = byId("doc-chips");
const checkCount = byId("check-count");
const steps = byId("steps").querySelectorAll("li");

for (const id of Object.keys(presets)) {
  documentPicker.add(new Option("", id));
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.dataset.doc = id;
  chip.innerHTML = '<span class="chip-name"></span><span class="chip-size metric"></span>';
  chip.addEventListener("click", () => {
    chip.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (documentPicker.value === id) return;
    documentPicker.value = id;
    documentPicker.dispatchEvent(new Event("change"));
  });
  docChips.append(chip);
}

function updateSteps() {
  const state = [true, Boolean(image), downloaded];
  const current = state.indexOf(false);
  steps.forEach((step, index) => {
    step.classList.toggle("is-done", state[index]);
    step.classList.toggle("is-current", index === current);
    const badge = document.querySelector(`[data-step-badge="${index + 1}"]`);
    badge.classList.toggle("is-done", state[index]);
    badge.classList.toggle("is-todo", !state[index] && index !== current);
    const link = step.querySelector("a");
    if (index === current) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
}

function updateCheckCount() {
  const done = [...selfChecks].filter(input => input.checked).length;
  checkCount.textContent = done + "/" + selfChecks.length;
  checkCount.classList.toggle("complete", done === selfChecks.length);
}

function number(value) {
  return new Intl.NumberFormat(activeLanguage, { maximumFractionDigits: 1 }).format(value);
}

function setPhotoStatus(key) {
  photoStatus = key;
  byId("status").textContent = key ? translate(key) : "";
}

function setDownloadStatus(key) {
  downloadStatus = key;
  byId("download-status").textContent = key ? translate(key) : "";
}

function updateLanguage(code) {
  activeLanguage = code;
  document.documentElement.lang = code === "zh-Hant" ? "zh-Hant-TW" : code;
  for (const button of languageOptions) {
    button.setAttribute("aria-pressed", button.dataset.lang === code);
  }
  // Brand plus a keyword-rich tagline, so search engines that run scripts index a descriptive title.
  const separator = /^(zh|ja)/.test(code) ? "｜" : " | ";
  document.title = translate("brand") + separator + translate("seoTitle");
  document.querySelector('meta[name="description"]').content = translate("intro");
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = translate(el.dataset.t); });
  document.querySelectorAll("[data-aria]").forEach(el => { el.setAttribute("aria-label", translate(el.dataset.aria)); });
  for (const option of documentPicker.options) option.textContent = translate(option.value);
  for (const chip of docChips.children) {
    chip.querySelector(".chip-name").textContent = translate(chip.dataset.doc);
    chip.querySelector(".chip-size").textContent = presets[chip.dataset.doc].mm.map(number).join(" × ") + " mm";
  }
  setPhotoStatus(photoStatus);
  setDownloadStatus(downloadStatus);
  updatePreset();
}

function updatePreset() {
  const id = documentPicker.value;
  const preset = presets[id];
  for (const chip of docChips.children) chip.setAttribute("aria-pressed", chip.dataset.doc === id);
  byId("dimensions").textContent = preset.mm.map(number).join(" × ") + " mm";
  byId("requirement").textContent = translate(id + "Note");
  const source = byId("source");
  source.hidden = !preset.source;
  if (preset.source) source.href = preset.source;
  byId("alignment").textContent = translate(preset.eyesFromBottom ? "alignVisa" : preset.head ? "align" : "genericAlign");
  requestRender();
}

function requestRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

function render() {
  frame = 0;
  const preset = presets[documentPicker.value];
  const pixels = photoPixels(preset);
  const stageWidth = stage.clientWidth;
  const stageHeight = stage.clientHeight;
  const aspect = pixels[0] / pixels[1];
  const height = Math.min(stageHeight * .84, stageWidth * .8 / aspect);
  geometry = { width: height * aspect, height };

  updateControls();
  if (image && height > 0) {
    renderEditor(stageWidth, stageHeight);
    renderGuides(preset);
    const diagnostics = cropDiagnostics(image, editing, pixels);
    byId("coverage").hidden = !diagnostics.uncovered;
    byId("resolution").hidden = !diagnostics.upscaled;
  }
  const { canvas, layout } = createOutput(pixels, outputMode, true);
  preview.width = canvas.width;
  preview.height = canvas.height;
  preview.getContext("2d").drawImage(canvas, 0, 0);
  const dimensions = layout ? [layout.width, layout.height] : pixels;
  const count = layout ? " · " + translate("copies").replace("{n}", number(layout.count)) : "";
  const summary = dimensions.map(number).join(" × ") + " px" + count;
  if (byId("summary").textContent !== summary) byId("summary").textContent = summary;
  preview.setAttribute("aria-label", translate(outputMode) + " · " + summary);
}

function updateControls() {
  const available = Boolean(image);
  editor.hidden = !available;
  byId("placeholder").hidden = available;
  byId("edit-actions").hidden = !available;
  byId("adjust").hidden = !available;
  byId("mobile-dock").hidden = !available;
  byId("source-stats").hidden = !available || sample;
  if (available && !sample) {
    const size = sourceBytes >= 1_000_000
      ? number(sourceBytes / 1_000_000) + " MB"
      : number(Math.max(0.1, sourceBytes / 1_000)) + " kB";
    byId("source-metrics").textContent =
      number(image.naturalWidth) + " × " + number(image.naturalHeight) + " px · " + size;
  }
  stage.classList.toggle("editing", available);
  stage.tabIndex = available ? 0 : -1;
  downloadButton.disabled = !available || exporting;
  byId("download-hint").hidden = available;
  zoomSlider.value = Math.round(editing.zoom * 100);
  tiltSlider.value = editing.tilt;
  brightnessSlider.value = editing.brightness;
  byId("zoom-value").value = number(Math.round(editing.zoom * 100)) + "%";
  byId("tilt-value").value = number(editing.tilt) + "°";
  byId("brightness-value").value = number(editing.brightness) + "%";
  byId("flip").setAttribute("aria-pressed", editing.flip);
  const modified = editing.flip || editing.brightness !== 100;
  const originalCheck = byId("check-original");
  originalCheck.disabled = modified;
  if (modified) originalCheck.checked = false;
  byId("alignment").hidden = !byId("guide-toggle").checked;
  updateCheckCount();
  updateSteps();
}

function renderEditor(width, height) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  editor.width = Math.round(width * ratio);
  editor.height = Math.round(height * ratio);
  const ctx = editor.getContext("2d");
  ctx.scale(ratio, ratio);
  const left = (width - geometry.width) / 2;
  const top = (height - geometry.height) / 2;
  ctx.fillStyle = "#fff";
  ctx.fillRect(left, top, geometry.width, geometry.height);
  drawPortrait(ctx, image, editing, geometry, width / 2, height / 2);
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.rect(left, top, geometry.width, geometry.height);
  ctx.fillStyle = getComputedStyle(stage).getPropertyValue("--stage-mask").trim() || "rgba(8, 11, 16, .74)";
  ctx.fill("evenodd");
}

// Guides are drawn in crop pixels, in the style of the U.S. State Department composition
// template: lines across the photo plus dimension brackets with their ranges outside the frame.
function renderGuides(preset) {
  const show = byId("guide-toggle").checked;
  const { width: w, height: h } = geometry;
  stage.style.setProperty("--crop-w", w + "px");
  stage.style.setProperty("--crop-h", h + "px");
  guides.setAttribute("viewBox", `0 0 ${w} ${h}`);
  guides.removeAttribute("hidden");
  const c = Math.min(w, h) * .09;
  const corners = `<path class="frame-corners" d="M0 ${c}V0H${c} M${w - c} 0H${w}V${c} M0 ${h - c}V${h}H${c} M${w - c} ${h}H${w}V${h - c}"/>`;
  if (!show) {
    guides.innerHTML = corners;
    return;
  }
  const [mmWidth, mmHeight] = preset.mm.map(number);
  const y = percent => percent / 100 * h;
  const eyes = preset.eyesFromBottom;
  let svg = corners +
    `<path class="guide-halo thin" d="M${w / 2} 0V${h}"/><path class="guide-center" d="M${w / 2} 0V${h}"/>` +
    horizontalDimension(0, w, -11, mmWidth + " mm");
  if (!eyes) svg += verticalDimension(-11, 0, h, mmHeight + " mm", "size", "left");

  const head = preset.headPercent ?? preset.head?.map(mm => mm / preset.mm[1] * 100);
  if (head) {
    // The crown anchor positions the example. The measured range is the distance from the anchor.
    const crown = y(preset.crownAnchor ?? 10);
    const [chinMin, chinMax] = head.map(height => crown + y(height));
    const headLabel = preset.head
      ? preset.head.map(number).join("–") + " mm"
      : head.map(number).join("–") + "%";
    svg += guideBand("chin", chinMin, chinMax, -6, w + 12) +
      guideLine("guide-crown", crown, -6, w + 12) +
      verticalDimension(w + 12, crown, chinMax, headLabel, "head", "right", chinMin);
    if (eyes) {
      const [eyeLow, eyeHigh] = [h - y(eyes[0]), h - y(eyes[1])];
      svg += guideBand("eyes", eyeHigh, eyeLow, -12, w + 6) +
        verticalDimension(-12, eyeHigh, h, eyes.map(number).join("–") + "%", "eyes", "left", eyeLow);
    }
  }
  guides.innerHTML = svg;
}

function guideLine(className, at, from, to) {
  const d = `M${from} ${at}H${to}`;
  return `<path class="guide-halo" d="${d}"/><path class="${className}" d="${d}"/>`;
}

function guideBand(kind, start, end, from, to) {
  return `<g class="guide-band ${kind}">
    <rect x="0" y="${start}" width="${geometry.width}" height="${end - start}"/>
    ${guideLine("guide-line", start, from, to)}${guideLine("guide-line", end, from, to)}
  </g>`;
}

// A bracket with end ticks; the label sits on the line, rotated to read along it.
function verticalDimension(x, top, bottom, label, kind, side, innerTick) {
  const tick = (at, size = 4) => `M${x - size} ${at}H${x + size}`;
  const inner = innerTick === undefined ? "" : " " + tick(innerTick, 3);
  const middle = innerTick === undefined ? (top + bottom) / 2 : (top + innerTick) / 2;
  const angle = side === "right" ? 90 : -90;
  return `<g class="guide-dim ${kind}">
    <path d="M${x} ${top}V${bottom} ${tick(top)} ${tick(bottom)}${inner}"/>
    <text class="guide-label" transform="translate(${x} ${middle}) rotate(${angle})" text-anchor="middle" dominant-baseline="central">${label}</text>
  </g>`;
}

function horizontalDimension(left, right, y, label) {
  return `<g class="guide-dim size">
    <path d="M${left} ${y}H${right} M${left} ${y - 4}V${y + 4} M${right} ${y - 4}V${y + 4}"/>
    <text class="guide-label" x="${(left + right) / 2}" y="${y}" text-anchor="middle" dominant-baseline="central">${label}</text>
  </g>`;
}

function createOutput(pixels, mode, thumbnail = false) {
  const photo = makePhoto(image, editing, pixels);
  if (mode === "single") return { canvas: photo };
  const layout = sheetLayout(photo, byId("orientation").value, byId("margin").value);
  return { canvas: makeSheet(photo, layout, byId("cuts").value, thumbnail), layout };
}

function openImage(blob, isSample) {
  const request = ++loadSequence;
  setPhotoStatus("loading");
  const url = URL.createObjectURL(blob);
  const next = new Image();
  next.onload = () => {
    URL.revokeObjectURL(url);
    if (request !== loadSequence) return;
    image = next;
    sourceBytes = blob.size;
    sample = isSample;
    downloaded = false;
    resetChecks();
    editing = { ...initialEdit };
    pointers.clear();
    setPhotoStatus(isSample ? "sampleReady" : "loaded");
    setDownloadStatus("");
    updateControls();
    stage.focus({ preventScroll: true });
    requestRender();
  };
  next.onerror = () => {
    URL.revokeObjectURL(url);
    if (request === loadSequence) setPhotoStatus("badFile");
  };
  next.src = url;
}

function chooseFile(file) {
  if (!file) return;
  const supportedType = /^(image\/(jpeg|png|webp))$/i.test(file.type);
  const supportedName = !file.type && /\.(jpe?g|png|webp)$/i.test(file.name);
  if (supportedType || supportedName) openImage(file, false);
  else {
    loadSequence++;
    setPhotoStatus("badFile");
  }
}

function setZoom(zoom) {
  editing.zoom = Math.max(.2, Math.min(3.5, zoom));
}

function readGesture() {
  const [first, second] = pointers.values();
  if (!second) return { ...first, distance: 0 };
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2,
    distance: Math.hypot(second.x - first.x, second.y - first.y) };
}

function zoomAround(target, x, y) {
  const previous = editing.zoom;
  setZoom(target);
  const ratio = editing.zoom / previous;
  const rect = stage.getBoundingClientRect();
  const anchorX = (x - rect.left - rect.width / 2) / geometry.height;
  const anchorY = (y - rect.top - rect.height / 2) / geometry.height;
  editing.x = anchorX + (editing.x - anchorX) * ratio;
  editing.y = anchorY + (editing.y - anchorY) * ratio;
}

stage.addEventListener("pointerdown", event => {
  if (!image || event.button !== 0 || pointers.size >= 2 || !geometry.height) return;
  stage.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
});
stage.addEventListener("pointermove", event => {
  if (!pointers.has(event.pointerId) || !geometry.height) return;
  const previous = readGesture();
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const next = readGesture();
  if (previous.distance > 1 && next.distance > 1) {
    zoomAround(editing.zoom * next.distance / previous.distance, previous.x, previous.y);
  }
  editing.x += (next.x - previous.x) / geometry.height;
  editing.y += (next.y - previous.y) / geometry.height;
  requestRender();
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  stage.addEventListener(type, event => pointers.delete(event.pointerId));
}
stage.addEventListener("wheel", event => {
  if (!image || !geometry.height || event.ctrlKey || event.deltaY === 0) return;
  event.preventDefault();
  zoomAround(editing.zoom * (event.deltaY < 0 ? 1.05 : 1 / 1.05), event.clientX, event.clientY);
  requestRender();
}, { passive: false });
stage.addEventListener("keydown", event => {
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!image || !direction) return;
  event.preventDefault();
  const step = event.shiftKey ? .03 : .006;
  editing.x += direction[0] * step;
  editing.y += direction[1] * step;
  requestRender();
});

stage.addEventListener("dragover", event => {
  event.preventDefault();
  stage.classList.add("drag-over");
});
stage.addEventListener("dragleave", event => {
  if (!stage.contains(event.relatedTarget)) stage.classList.remove("drag-over");
});
stage.addEventListener("drop", event => {
  event.preventDefault();
  stage.classList.remove("drag-over");
  chooseFile(event.dataTransfer.files[0]);
});

// The empty canvas is one big target: a click anywhere outside its buttons opens the picker.
byId("placeholder").addEventListener("click", event => {
  if (!event.target.closest("button")) filePicker.click();
});
document.querySelectorAll("[data-choose]").forEach(button => {
  button.addEventListener("click", () => filePicker.click());
});
filePicker.addEventListener("change", () => {
  chooseFile(filePicker.files[0]);
  filePicker.value = "";
});
byId("sample").addEventListener("click", () => openImage(samplePortraitBlob(), true));
function resetChecks() {
  for (const input of selfChecks) input.checked = false;
  updateCheckCount();
}
for (const input of selfChecks) input.addEventListener("change", updateCheckCount);

documentPicker.addEventListener("change", () => {
  resetChecks();
  updatePreset();
});
for (const button of languageOptions) {
  button.addEventListener("click", () => {
    const code = button.dataset.lang;
    try { localStorage.setItem("tw-id-photo-language", code); } catch { /* Storage can be disabled. */ }
    updateLanguage(code);
    languageMenu.open = false;
    languageToggle.focus();
  });
}
document.addEventListener("click", event => {
  if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
});
languageMenu.addEventListener("focusout", event => {
  if (event.relatedTarget && !languageMenu.contains(event.relatedTarget)) languageMenu.open = false;
});
languageMenu.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !languageMenu.open) return;
  event.preventDefault();
  languageMenu.open = false;
  languageToggle.focus();
});
zoomSlider.addEventListener("input", () => { setZoom(Number(zoomSlider.value) / 100); requestRender(); });
tiltSlider.addEventListener("input", () => { editing.tilt = Number(tiltSlider.value); requestRender(); });
brightnessSlider.addEventListener("input", () => { editing.brightness = Number(brightnessSlider.value); requestRender(); });
byId("rotate").addEventListener("click", () => { editing.turn = (editing.turn + 90) % 360; requestRender(); });
byId("fit-crop").addEventListener("click", () => {
  if (!image) return;
  editing.x = 0;
  editing.y = 0;
  const zoom = zoomForCenteredCrop(image, editing, photoPixels(presets[documentPicker.value]));
  setZoom(Math.ceil(zoom * 100) / 100);
  requestRender();
});
byId("reset").addEventListener("click", () => { editing = { ...initialEdit }; requestRender(); });
byId("flip").addEventListener("click", () => { editing.flip = !editing.flip; requestRender(); });
function jumpTo(section, heading) {
  byId(section).scrollIntoView({ block: "start" });
  byId(heading).focus({ preventScroll: true });
}

byId("review").addEventListener("click", () => jumpTo("result", "result-heading"));
byId("jump-result").addEventListener("click", () => jumpTo("result", "result-heading"));
byId("jump-edit").addEventListener("click", () => jumpTo("crop-station", "edit-heading"));
for (const id of ["orientation", "margin", "cuts", "guide-toggle"]) byId(id).addEventListener("change", requestRender);

// Sheet settings show every option as a one-tap button. Buttons reuse each option's
// data-t key, so updateLanguage translates them with the rest of the page.
for (const id of ["orientation", "margin", "cuts"]) {
  const select = byId(id);
  const group = document.createElement("div");
  group.className = "choice";
  for (const option of select.options) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.t = option.dataset.t;
    button.dataset.value = option.value;
    button.addEventListener("click", () => {
      if (select.value === option.value) return;
      select.value = option.value;
      select.dispatchEvent(new Event("change"));
    });
    group.append(button);
  }
  const sync = () => {
    for (const button of group.children) button.setAttribute("aria-pressed", button.dataset.value === select.value);
  };
  select.addEventListener("change", sync);
  sync();
  select.after(group);
}
for (const mode of ["sheet", "single"]) {
  byId(mode + "-tab").addEventListener("click", () => {
    outputMode = mode;
    byId("sheet-tab").setAttribute("aria-pressed", mode === "sheet");
    byId("single-tab").setAttribute("aria-pressed", mode === "single");
    byId("settings").hidden = mode !== "sheet";
    setDownloadStatus("");
    requestRender();
  });
}

downloadButton.addEventListener("click", async () => {
  if (!image || exporting) return;
  exporting = true;
  downloadButton.disabled = true;
  setDownloadStatus("saving");
  try {
    const id = documentPicker.value;
    const mode = outputMode;
    const filename = `${sample ? "sample-" : ""}tw-id-photo-${id.toLowerCase()}-${mode === "sheet" ? "4x6" : "single"}.jpg`;
    const { canvas } = createOutput(photoPixels(presets[id]), mode);
    const blob = await exportJpeg(canvas);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    setDownloadStatus("saved");
    downloaded = true;
    updateSteps();
  } catch {
    setDownloadStatus("failed");
  } finally {
    exporting = false;
    downloadButton.disabled = !image;
  }
});

let savedLanguage;
try { savedLanguage = localStorage.getItem("tw-id-photo-language"); } catch { /* Storage can be disabled. */ }
// ?lang=en (or any supported code) gives each language its own indexable URL; it wins over the saved choice.
const requestedLanguage = new URLSearchParams(location.search).get("lang");
updateLanguage([requestedLanguage, savedLanguage].find(code => languageCodes.includes(code)) || "zh-Hant");
new ResizeObserver(requestRender).observe(stage);

// Pin the preview beside the editor only if it fits below the header; otherwise the
// download button could sit off-screen while the panel is stuck.
const resultPanel = byId("result");
function updatePinnedResult() {
  const headerHeight = document.querySelector(".top").offsetHeight;
  resultPanel.classList.toggle("pinned", resultPanel.offsetHeight + headerHeight + 24 <= innerHeight);
}
new ResizeObserver(updatePinnedResult).observe(resultPanel);
addEventListener("resize", updatePinnedResult);

// site.js owns the theme toggle; redraw the canvas mask when the theme changes.
document.addEventListener("themechange", requestRender);

// Highlight the mobile tab for the section currently on screen.
const dockTabs = { "crop-station": byId("jump-edit"), result: byId("jump-result") };
new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const [id, tab] of Object.entries(dockTabs)) tab.setAttribute("aria-current", id === entry.target.id);
  }
}, { rootMargin: "-45% 0px -45% 0px" }).observe(byId("crop-station"));
new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    byId("jump-edit").setAttribute("aria-current", "false");
    byId("jump-result").setAttribute("aria-current", "true");
  }
}, { rootMargin: "-45% 0px -45% 0px" }).observe(byId("result"));
