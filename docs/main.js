"use strict";

const byId = id => document.getElementById(id);

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function detailLink(id) {
  return "./style.html?style=" + encodeURIComponent(id);
}

function durationText(seconds) {
  const total = Math.round(Number(seconds));
  if (!Number.isFinite(total) || total <= 0) return "";
  return String(Math.floor(total / 60)) + ":" + String(total % 60).padStart(2, "0");
}

async function readPrompt(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Prompt unavailable");
  const content = (await response.text()).trim();
  if (!content) throw new Error("Empty prompt");
  return content;
}

let noticeTimer;

function announce(message) {
  const notice = byId("notice");
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2800);
}

function manualCopy(content) {
  const previousFocus = document.activeElement;
  const dialog = make("dialog", "manual");
  dialog.setAttribute("aria-label", "手动复制");
  const input = make("textarea");
  input.readOnly = true;
  input.rows = content.length > 150 ? 8 : 3;
  input.value = content;
  input.setAttribute("aria-label", "要复制的内容");
  const close = make("button", "", "关闭");
  close.type = "button";
  dialog.append(make("h2", "", "手动复制"), input, make("p", "", "可按 Ctrl+C、⌘C 或长按选中内容复制。"), close);
  document.body.append(dialog);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { dialog.remove(); previousFocus?.focus(); }, {once: true});
  dialog.showModal();
  input.focus();
  input.select();
}

async function copyContent(content, message) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(content);
      announce(message);
      return;
    } catch { /* Some browsers allow the selection-based fallback instead. */ }
  }
  const previousFocus = document.activeElement;
  const selection = make("textarea");
  selection.value = content;
  selection.readOnly = true;
  selection.tabIndex = -1;
  selection.style.cssText = "position:fixed;top:0;left:-10000px;";
  document.body.append(selection);
  selection.focus({preventScroll: true});
  selection.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch { /* Offer manual copy below. */ }
  selection.remove();
  previousFocus?.focus({preventScroll: true});
  if (copied) announce(message);
  else manualCopy(content);
}

function filmCard(style) {
  const article = make("article", "film-card");
  const link = make("a", "card-link");
  link.href = detailLink(style.id);
  link.setAttribute("aria-label", style.name + "，观看《" + style.filmTitle + "》并查看风格描述");
  const picture = make("div", "card-art");
  const img = make("img");
  img.src = style.cover;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.width = 960;
  img.height = 540;
  picture.append(img, make("span", "duration", durationText(style.duration)));
  const meta = make("div", "card-meta");
  const english = make("span", "card-english", style.english);
  english.lang = "en";
  meta.append(make("span", "card-scenes", style.scenes.join(" / ")), english);
  const heading = make("div", "card-title");
  const arrow = make("span", "", "↗");
  arrow.setAttribute("aria-hidden", "true");
  heading.append(make("h3", "", style.name), arrow);
  link.append(picture, meta, heading, make("p", "card-description", style.description));
  article.append(link);
  return article;
}

function renderCatalog(styles) {
  const filters = byId("filters");
  const cards = byId("cards");
  const scenes = [...new Set(styles.flatMap(style => style.scenes))];
  const filtersByScene = new Map();
  function select(scene) {
    const visible = scene ? styles.filter(style => style.scenes.includes(scene)) : styles;
    for (const [value, button] of filtersByScene) {
      button.setAttribute("aria-pressed", String(scene === value));
    }
    cards.replaceChildren(...visible.map(filmCard));
    byId("results-count").textContent = (scene || "全部场景") + "，共 " + visible.length + " 种风格";
  }
  for (const scene of [null, ...scenes]) {
    const button = make("button", "", scene || "全部");
    button.type = "button";
    button.addEventListener("click", () => select(scene));
    filtersByScene.set(scene, button);
    filters.append(button);
  }
  select(null);
}

function renderFeature(style) {
  const art = byId("feature-art");
  art.src = style.cover;
  art.hidden = false;
  byId("feature-english").textContent = style.english;
  byId("feature-name").textContent = style.name;
  byId("feature-desc").textContent = style.description;
  byId("feature-film").textContent = "《" + style.filmTitle + "》";
  byId("feature-time").textContent = durationText(style.duration);
  byId("open-feature").href = detailLink(style.id);
  byId("feature-caption").hidden = false;

  const screening = byId("screening");
  const video = byId("screening-video");
  const title = "《" + style.filmTitle + "》";
  byId("screening-title").textContent = title;
  video.setAttribute("aria-label", "播放" + title);
  video.poster = style.cover;
  video.src = style.film;
  byId("play-feature").addEventListener("click", () => {
    screening.showModal();
    const playback = video.play();
    if (playback) playback.catch(() => { video.focus(); });
  });
  byId("close-screening").addEventListener("click", () => screening.close());
  screening.addEventListener("close", () => { video.pause(); });
  screening.addEventListener("click", event => {
    if (event.target !== screening) return;
    const bounds = screening.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) screening.close();
  });

  const copy = byId("copy-feature");
  let prompt = "";
  // Cache the body ahead of the click so clipboard access retains the user's gesture.
  readPrompt(style.prompt).then(content => { prompt = content; }).catch(() => {});
  copy.addEventListener("click", async () => {
    try {
      if (!prompt) prompt = await readPrompt(style.prompt);
      await copyContent(prompt, "已复制风格 Prompt");
    } catch {
      announce("风格描述暂时无法读取，请打开详情重试");
    }
  });
  byId("feature-actions").hidden = false;
  byId("feature").setAttribute("aria-busy", "false");
}

async function renderDetail(style) {
  document.title = style.name + " · Avery 的 AI 视频风格库";
  document.querySelector('meta[name="description"]').content = style.description;
  const raw = new URL(style.prompt, document.baseURI).href;
  const alternate = make("link");
  alternate.rel = "alternate";
  alternate.type = "text/markdown";
  alternate.href = raw;
  document.head.append(alternate);
  byId("detail-name").textContent = style.name;
  byId("detail-english").textContent = style.english;
  byId("detail-desc").textContent = style.description;
  byId("detail-scenes").textContent = style.scenes.join(" / ");
  byId("film-title").textContent = "《" + style.filmTitle + "》";
  byId("detail-logline").textContent = style.logline;
  byId("detail-time").textContent = durationText(style.duration);
  const film = byId("detail-video");
  film.poster = style.cover;
  film.src = style.film;
  byId("prompt-source").href = raw;
  byId("copy-agent").addEventListener("click", () => copyContent(raw, "已复制 Agent 可读取的链接"));
  byId("detail-content").hidden = false;

  const body = byId("prompt-body");
  try {
    const content = await readPrompt(style.prompt);
    const paragraphs = content.split(/\r?\n\s*\r?\n/);
    body.replaceChildren(...paragraphs.map(paragraph => make("p", "", paragraph)));
    const button = byId("copy-prompt");
    button.disabled = false;
    button.addEventListener("click", () => copyContent(content, "已复制风格 Prompt"));
  } catch {
    body.append(make("p", "", "风格描述暂时无法载入，可通过下方 Markdown 原文查看。"));
  } finally {
    body.setAttribute("aria-busy", "false");
  }
}

async function init() {
  const response = await fetch("./styles/index.json");
  if (!response.ok) throw new Error("Index unavailable");
  const {styles} = await response.json();
  if (!Array.isArray(styles) || !styles.length) throw new Error("No styles");
  if (document.body.dataset.page === "home") {
    renderCatalog(styles);
    renderFeature(styles.find(style => style.id === "midnight-frequency") || styles[0]);
    return;
  }
  const id = new URLSearchParams(location.search).get("style");
  const style = styles.find(entry => entry.id === id);
  if (!style) throw new Error("Unknown style");
  await renderDetail(style);
}
init().catch(() => {
  byId("load-error").hidden = false;
  byId("feature")?.setAttribute("aria-busy", "false");
});
