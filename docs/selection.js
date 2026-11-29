"use strict";

const byId = id => document.getElementById(id);
const viewer = byId("viewer");
let catalog;
let selectedScene;
let selectedSource;
let activeEntry;
let trigger;
let nearViewport;
const onNearViewport = new WeakMap();

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function siteURL(path) {
  if (!path) return "";
  try {
    const url = new URL(path, document.baseURI);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function externalLink(url, text) {
  const link = element("a", "", text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function pageURL(scene, ref, source = selectedSource) {
  const url = new URL(location.href);
  if (scene && scene !== "all") url.searchParams.set("scene", scene);
  else url.searchParams.delete("scene");
  if (ref) url.searchParams.set("ref", ref);
  else url.searchParams.delete("ref");
  if (source) url.searchParams.set("source", source);
  else url.searchParams.delete("source");
  url.hash = "";
  return url;
}

const aliases = {explain: "science", silent: "cinema"};
function sceneFor(id) { return catalog.scenes.find(scene => scene.id === id); }

function showThumbnail(box, entry, priority) {
  const format = entry.format || "";
  const credit = element("div", "art-fallback");
  credit.append(element("strong", "", entry.original || entry.name), element("small", "", "原站提供预览"));
  box.append(credit);
  if (format) box.append(element("span", "art-type", format));

  function whenNear(callback) {
    if (!nearViewport) { callback(); return; }
    onNearViewport.set(box, callback);
    nearViewport.observe(box);
  }

  function addImage(path, fallback, isAnimated = false) {
    const img = element("img");
    img.alt = "";
    img.loading = priority ? "eager" : "lazy";
    img.decoding = "async";
    img.style.opacity = "0";
    img.addEventListener("load", () => {
      const portrait = img.naturalWidth < img.naturalHeight * 1.2;
      if (isAnimated) {
        // Keep the contact sheet still. The source GIF plays only in its detail view.
        const frame = element("canvas");
        const scale = Math.min(1, 800 / img.naturalWidth, 1000 / img.naturalHeight);
        frame.width = Math.max(1, Math.round(img.naturalWidth * scale));
        frame.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const context = frame.getContext("2d");
        if (!context) { img.remove(); return; }
        context.drawImage(img, 0, 0, frame.width, frame.height);
        frame.classList.toggle("portrait", portrait);
        frame.setAttribute("aria-hidden", "true");
        img.replaceWith(frame);
      } else {
        img.classList.toggle("portrait", portrait);
        img.style.opacity = "1";
      }
      credit.hidden = true;
    }, {once: true});
    img.addEventListener("error", () => {
      img.remove();
      fallback();
    }, {once: true});
    box.append(img);
    if (isAnimated) whenNear(() => { img.loading = "eager"; img.src = path; });
    else img.src = path;
  }

  const media = siteURL(entry.media);
  function useVideoStill() {
    if (!media || entry.mediaType !== "video") return;
    const video = element("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-hidden", "true");
    video.hidden = true;
    video.addEventListener("loadeddata", () => {
      video.classList.toggle("portrait", video.videoWidth < video.videoHeight * 1.2);
      video.hidden = false;
      credit.hidden = true;
    }, {once: true});
    video.addEventListener("error", () => video.remove(), {once: true});
    box.append(video);
    const stillUrl = new URL(media);
    if (!stillUrl.hash) stillUrl.hash = "t=0.12";
    whenNear(() => { video.src = stillUrl.href; });
  }

  const image = siteURL(entry.image);
  if (image) {
    const animated = /[.]gif$/i.test(new URL(image).pathname) || (image === media && entry.mediaType === "gif");
    addImage(image, () => {
      if (media && image !== media && ["gif", "image"].includes(entry.mediaType)) {
        addImage(media, () => {}, entry.mediaType === "gif");
      } else {
        useVideoStill();
      }
    }, animated);
  } else if (media && ["gif", "image"].includes(entry.mediaType)) {
    addImage(media, () => {}, entry.mediaType === "gif");
  }
  else useVideoStill();
}

function card(entry, priority) {
  const item = element("article", "ref-card");
  const link = element("a", "card-open");
  link.href = pageURL(selectedScene, entry.id);
  link.setAttribute("aria-haspopup", "dialog");
  link.setAttribute("aria-label", "查看参考详情，" + entry.name);
  link.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = link;
    history.pushState({openedReference: true}, "", link.href);
    reflectURL();
  });
  const art = element("div", "art");
  showThumbnail(art, entry, priority);
  const meta = element("p", "meta-line");
  meta.append(element("span", "", sceneFor(entry.scene)?.name), element("span", "", entry.source));
  const head = element("div", "card-head");
  const arrow = element("span", "card-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  head.append(element("h3", "", entry.name), arrow);
  link.append(art, meta, head, element("p", "card-why", entry.why));
  item.append(link);
  return item;
}

function listForScene(id) {
  if (id !== "all") return catalog.entries.filter(entry => entry.scene === id);
  const groups = catalog.scenes.map(scene => catalog.entries.filter(entry => entry.scene === scene.id));
  const entries = [];
  for (let i = 0; groups.some(group => group.length > i); i++) {
    for (const group of groups) if (group[i]) entries.push(group[i]);
  }
  return entries;
}

function setFilters(id, source) {
  if (id === selectedScene && source === selectedSource) return;
  selectedScene = id;
  selectedSource = source;
  const filtered = listForScene(id).filter(entry => !source || entry.source === source);
  const scene = sceneFor(id);
  for (const button of byId("scene-options").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.value === id));
  }
  byId("count").textContent = filtered.length + " 个参考";
  byId("source-filter").value = source;
  byId("empty-filter").hidden = filtered.length > 0;
  byId("scene-intro").textContent = scene?.intro || "";
  byId("scene-intro").hidden = !scene?.intro;
  nearViewport?.disconnect();
  const cards = byId("cards");
  cards.replaceChildren(...filtered.map((entry, index) => card(entry, index < 3)));
  cards.setAttribute("aria-busy", "false");
}

function sourceButton(url, text) {
  return externalLink(url, text + " ↗");
}

function showFrames(entry) {
  const strip = byId("ref-frames");
  const frames = entry.referenceFrames || [];
  strip.replaceChildren();
  strip.hidden = frames.length === 0;
  frames.forEach((path, index) => {
    const url = siteURL(path);
    if (!url) return;
    const link = externalLink(url, "");
    const img = element("img");
    img.alt = entry.name + "，参考画面 " + (index + 1);
    img.loading = "lazy";
    img.src = url;
    link.append(img);
    strip.append(link);
  });
}

function promptPreview(text) {
  const paragraphs = document.createDocumentFragment();
  for (const paragraph of text.split("\n\n")) {
    const p = element("p");
    for (const part of paragraph.split(/(https?:\/\/[^\s]+)/g)) {
      if (/^https?:\/\//.test(part)) p.append(sourceButton(part, "打开"));
      else p.append(part);
    }
    paragraphs.append(p);
  }
  return paragraphs;
}

function detailMedia(entry) {
  const wrapper = byId("ref-media");
  wrapper.replaceChildren();
  const media = siteURL(entry.media);
  const image = siteURL(entry.imageRole === "context" ? entry.referenceFrames?.[0] : entry.image);
  const visit = siteURL(entry.previewUrl) || siteURL(entry.sourceUrl);
  function useExternal() {
    const fallback = element("p", "no-media");
    fallback.append("可在作者页面查看这条参考。");
    if (visit) fallback.append(" ", sourceButton(visit, "打开原作"));
    wrapper.replaceChildren(fallback);
  }
  function showStill(path) {
    if (!path) { useExternal(); return; }
    const stage = element("div", "media-stage");
    const a = externalLink(visit || path, "");
    a.setAttribute("aria-label", "打开原作，" + entry.name);
    const img = element("img");
    img.alt = entry.original || entry.name;
    img.addEventListener("error", () => {
      if (wrapper.contains(img)) useExternal();
    }, {once: true});
    img.src = path;
    a.append(img);
    stage.append(a);
    wrapper.replaceChildren(stage);
  }
  if (media && entry.mediaType === "video") {
    const stage = element("div", "media-stage");
    const video = element("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", entry.name + "，来源预览");
    if (image) video.poster = image;
    video.addEventListener("error", () => {
      if (wrapper.contains(video)) showStill(image);
    }, {once: true});
    video.src = media;
    stage.append(video);
    wrapper.append(stage);
  } else {
    showStill((["gif", "image"].includes(entry.mediaType) && media) || image);
  }
}

function showEntry(entry) {
  if (viewer.open && activeEntry === entry.id) return;
  activeEntry = entry.id;
  document.title = entry.name + " · Avery的视频风格库";
  byId("ref-label").textContent = [sceneFor(entry.scene)?.name, entry.format].filter(Boolean).join(" / ");
  byId("ref-title").textContent = entry.name;
  byId("ref-original").textContent = [entry.original !== entry.name && entry.original, entry.originalSpec].filter(Boolean).join(" · ");
  const source = [entry.source, entry.credit].filter(Boolean);
  byId("ref-credit").textContent = [...new Set(source)].join(" · ");
  const refLinks = byId("ref-links");
  refLinks.replaceChildren();
  const preview = siteURL(entry.previewUrl);
  const sourceURL = siteURL(entry.sourceUrl);
  if (preview) refLinks.append(sourceButton(preview, "看来源示例"));
  if (sourceURL && sourceURL !== preview) refLinks.append(sourceButton(sourceURL, "原始出处"));
  if (entry.styleGuideUrl && entry.styleGuideUrl !== sourceURL) refLinks.append(sourceButton(siteURL(entry.styleGuideUrl), "作者风格说明"));
  if (entry.image && entry.image !== entry.previewUrl && entry.image !== entry.media && entry.imageRole !== "context") {
    refLinks.append(sourceButton(siteURL(entry.image), "打开参考画面"));
  }
  const licenseURL = siteURL(entry.licenseUrl);
  if (licenseURL && entry.licenseLabel) refLinks.append(sourceButton(licenseURL, entry.licenseLabel));
  else if (entry.licenseLabel) refLinks.append(element("span", "", entry.licenseLabel));
  const sourceNote = byId("ref-source-note");
  sourceNote.textContent = [...new Set([entry.assetNote, entry.acquisitionNote].filter(Boolean))].join(" ");
  sourceNote.hidden = !sourceNote.textContent;
  byId("ref-why").textContent = entry.why;
  byId("ref-prompt").replaceChildren(promptPreview(entry.prompt));
  byId("copy-prompt").disabled = !entry.prompt;
  byId("save-image").disabled = false;
  byId("save-image").hidden = !(entry.image || entry.referenceFrames?.length || entry.media);
  byId("copy-status").textContent = "";
  byId("copy-manual").hidden = true;
  detailMedia(entry);
  showFrames(entry);
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
}

function reflectURL() {
  const params = new URLSearchParams(location.search);
  const requestedScene = params.get("scene");
  const id = aliases[requestedScene] || requestedScene;
  const entry = catalog.entries.find(item => item.id === params.get("ref"));
  const source = params.get("source");
  setFilters(sceneFor(id) ? id : "all", catalog.sources?.some(item => item.name === source) ? source : "");
  if (entry) { showEntry(entry); return; }
  if (viewer.open) {
    viewer.close();
    byId("ref-media").replaceChildren();
    if (trigger?.isConnected) trigger.focus({preventScroll: true});
  }
  activeEntry = null;
  document.title = "Avery的视频风格库";
}

function dismiss() {
  if (history.state?.openedReference) { history.back(); return; }
  history.replaceState(null, "", pageURL(selectedScene));
  reflectURL();
}

async function copy(text, success) {
  const field = byId("copy-manual");
  const status = byId("copy-status");
  field.hidden = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const button = document.activeElement;
    field.value = text;
    field.hidden = false;
    field.focus();
    field.select();
    try { if (!document.execCommand("copy")) throw new Error(); }
    catch { status.textContent = "请复制下方已选中的文字。"; return; }
    field.hidden = true;
    button?.focus({preventScroll: true});
  }
  status.textContent = success;
}

async function init() {
  const response = await fetch("./selection.json", {cache: "no-cache"});
  if (!response.ok) throw new Error("Catalog unavailable");
  catalog = await response.json();
  if (!catalog.scenes?.length || !catalog.entries?.length) throw new Error("Catalog empty");
  if ("IntersectionObserver" in window) {
    nearViewport = new IntersectionObserver(items => {
      for (const item of items) {
        if (!item.isIntersecting) continue;
        const load = onNearViewport.get(item.target);
        nearViewport.unobserve(item.target);
        onNearViewport.delete(item.target);
        load?.();
      }
    }, {rootMargin: "100px"});
  }
  for (const scene of [{id: "all", name: "全部"}, ...catalog.scenes]) {
    const button = element("button", "", scene.name);
    button.type = "button";
    button.value = scene.id;
    button.setAttribute("aria-controls", "cards");
    button.addEventListener("click", () => {
      if (selectedScene === scene.id) return;
      history.pushState(null, "", pageURL(scene.id));
      reflectURL();
    });
    byId("scene-options").append(button);
  }
  const sourceFilter = byId("source-filter");
  for (const source of catalog.sources || []) {
    sourceFilter.add(new Option(source.name, source.name));
  }
  function changeSource(source) {
    history.pushState(null, "", pageURL(selectedScene, null, source));
    reflectURL();
  }
  sourceFilter.addEventListener("change", () => changeSource(sourceFilter.value));
  byId("clear-source").addEventListener("click", () => {
    changeSource("");
    sourceFilter.focus();
  });
  byId("dismiss").addEventListener("click", dismiss);
  viewer.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  byId("copy-prompt").addEventListener("click", () => {
    const entry = catalog.entries.find(item => item.id === activeEntry);
    if (entry) copy(entry.prompt, "已复制导演提示词与参考资料");
  });
  byId("copy-url").addEventListener("click", () => copy(pageURL(selectedScene, activeEntry).href, "已复制本条参考的链接"));
  byId("save-image").addEventListener("click", async () => {
    const entry = catalog.entries.find(item => item.id === activeEntry);
    if (!entry) return;
    const button = byId("save-image");
    const status = byId("copy-status");
    button.disabled = true;
    status.textContent = "正在读取原作画面…";
    try {
      await saveReferenceImage(entry, byId("ref-media").querySelector("video")?.currentTime);
      if (activeEntry === entry.id) status.textContent = "已导出 PNG，可与提示词一起上传给 AI。";
    } catch {
      if (activeEntry === entry.id) status.textContent = "暂时无法导出。可打开上方来源示例，截取需要的画面并上传给 AI。";
    } finally {
      if (activeEntry === entry.id) button.disabled = false;
    }
  });
  window.addEventListener("popstate", reflectURL);
  reflectURL();
}

init().catch(() => {
  byId("cards").setAttribute("aria-busy", "false");
  byId("load-error").hidden = false;
});
