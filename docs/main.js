"use strict";

const byId = id => document.getElementById(id);

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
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

const promptCache = new Map();

function cachedPrompt(path) {
  if (!promptCache.has(path)) {
    const pending = readPrompt(path).catch(error => {
      promptCache.delete(path);
      throw error;
    });
    promptCache.set(path, pending);
  }
  return promptCache.get(path);
}

function bindPrompt(button, style) {
  let ready = "";
  cachedPrompt(style.prompt).then(text => { ready = text; }).catch(() => {});
  button.onclick = async () => {
    try {
      const text = ready || await cachedPrompt(style.prompt);
      await copyContent(text, "已复制风格提示词，可和你的选题一起发给 AI");
    } catch {
      announce("提示词暂时无法读取，可在风格详情打开 Markdown 原文");
    }
  };
}

const activePlayers = new WeakMap();

function createPlayer(container, style, videoId) {
  activePlayers.get(container)?.();
  const shell = make("div", "film-shell");
  const video = make("video");
  video.id = videoId;
  video.controls = true;
  video.playsInline = true;
  video.preload = "none";
  video.poster = style.cover;
  video.src = style.film;
  video.tabIndex = -1;
  video.setAttribute("aria-label", "示例短片《" + style.filmTitle + "》");
  video.setAttribute("aria-hidden", "true");

  const poster = make("button", "poster");
  poster.type = "button";
  poster.setAttribute("aria-label", "播放样片《" + style.filmTitle + "》，" + style.duration + " 秒");
  const photo = make("img");
  photo.src = style.cover;
  photo.alt = "";
  photo.fetchPriority = "high";
  const overlay = make("span", "poster-info");
  const titles = make("span");
  titles.append(make("span", "poster-label", "有声样片 / " + durationText(style.duration)), make("strong", "poster-title", style.filmTitle));
  const play = make("span", "play-circle");
  play.setAttribute("aria-hidden", "true");
  overlay.append(titles, play);
  poster.append(photo, overlay);
  shell.append(video, poster);

  const error = make("p", "film-error", "浏览器未能播放短片。");
  const direct = make("a", "", "打开 MP4");
  direct.href = style.film;
  error.append(direct);
  error.hidden = true;
  video.addEventListener("error", () => { error.hidden = false; });
  container.replaceChildren(shell, error);

  let frameTarget = null;
  let seekSourceReady = false;
  let rangeRequest;
  let blobUrl;
  const transfer = new AbortController();

  function dispose() {
    transfer.abort();
    video.pause();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    window.removeEventListener("pagehide", leave);
  }
  function leave(event) {
    if (!event.persisted) dispose();
  }
  activePlayers.set(container, dispose);

  function resume() {
    video.play()?.catch(failure => {
      // Swapping a non-seekable stream for a Blob cancels the old playback request.
      if (failure.name === "AbortError" || transfer.signal.aborted) return;
      if (video.error) error.hidden = false;
      else announce("可点播放器的播放键继续");
    });
  }

  function seekLatestFrame() {
    if (frameTarget === null || !seekSourceReady || video.readyState < 1) return;
    video.currentTime = frameTarget;
    frameTarget = null;
  }
  video.addEventListener("loadedmetadata", seekLatestFrame);

  // A server that ignores Range can play sequentially and silently reset all seeks to zero.
  // Probe once, on the first frame jump. A 206 transfers just one byte; a 200 supplies
  // the file needed to give the browser a seekable, reusable local source.
  async function prepareSeekSource() {
    window.addEventListener("pagehide", leave);
    try {
      const response = await fetch(style.film, {
        headers: { Range: "bytes=0-0" },
        signal: transfer.signal,
      });
      if (!response.ok) throw new Error("Seek source unavailable");
      if (response.status === 206) {
        seekSourceReady = true;
        void response.body?.cancel();
        seekLatestFrame();
        return;
      }
      const blob = await response.blob();
      if (transfer.signal.aborted) return;
      const wasPlaying = !video.paused;
      blobUrl = URL.createObjectURL(blob);
      video.src = blobUrl;
      video.load();
      seekSourceReady = true;
      if (wasPlaying) resume();
    } catch (failure) {
      if (transfer.signal.aborted) return;
      rangeRequest = null;
      // A cross-origin or otherwise unavailable probe may still allow a native seek.
      if (video.readyState >= 1 && frameTarget !== null) video.currentTime = frameTarget;
      announce("无法预载跳转位置，可使用播放器进度条");
    }
  }

  function start(at) {
    poster.hidden = true;
    video.removeAttribute("aria-hidden");
    video.tabIndex = 0;
    video.focus({preventScroll:true});
    if (Number.isFinite(at)) {
      frameTarget = at;
      if (seekSourceReady) {
        seekLatestFrame();
      } else if (!rangeRequest) {
        // Skip the probe if the native player already exposes this position.
        const ranges = video.seekable;
        for (let i = 0; i < ranges.length; i++) {
          if (at >= ranges.start(i) && at <= ranges.end(i)) {
            video.currentTime = at;
            frameTarget = null;
            break;
          }
        }
        if (frameTarget !== null) rangeRequest = prepareSeekSource();
      }
    }
    resume();
  }
  poster.addEventListener("click", () => start());
  return start;
}

function renderFrames(style, play) {
  if (!style.beats?.length) return;
  const buttons = style.beats.map(beat => {
    const button = make("button", "frame");
    button.type = "button";
    button.setAttribute("aria-label", "从 " + beat.at + " 秒播放，" + beat.label);
    const picture = make("span", "frame-art");
    const img = make("img");
    img.loading = "lazy";
    img.src = beat.image;
    img.alt = "";
    picture.append(img, make("span", "frame-time", durationText(Math.floor(beat.at)) || "0:00"));
    button.append(picture, make("span", "frame-caption", beat.label));
    button.addEventListener("click", () => {
      byId("detail-player").scrollIntoView({block:"center"});
      play(Number(beat.at));
    });
    return button;
  });
  byId("frames").replaceChildren(...buttons);
  byId("frames-section").hidden = false;
}

async function renderDetail(style, sceneId) {
  document.title = style.name + " · Avery的视频风格库";
  document.querySelector('meta[name="description"]').content = style.description;
  const raw = new URL(style.prompt, document.baseURI).href;
  const alternate = make("link");
  alternate.rel = "alternate";
  alternate.type = "text/markdown";
  alternate.href = raw;
  document.head.append(alternate);
  const alias = {explain: "science", silent: "cinema"};
  const scene = alias[sceneId] || sceneId;
  if (["talk", "product", "cinema", "science", "shot"].includes(scene)) {
    byId("back").href = "./index.html?scene=" + scene + "#catalog";
  }
  byId("archive-note").hidden = style.status !== "archived";
  if (style.inspiration) {
    const ref = byId("inspiration-link");
    ref.href = style.inspiration.url;
    ref.textContent = style.inspiration.creator + "《" + style.inspiration.title + "》 ↗";
    byId("inspiration").hidden = false;
  }
  byId("detail-name").textContent = style.name;
  byId("detail-en").textContent = style.english;
  byId("film-title").textContent = "《" + style.filmTitle + "》";
  byId("film-logline").textContent = style.logline;
  byId("look").textContent = style.look || style.description;
  byId("pacing").textContent = style.pacing || style.description;
  const play = createPlayer(byId("detail-player"), style, "detail-video");
  renderFrames(style, play);
  byId("prompt-source").href = raw;
  byId("copy-agent").onclick = () => copyContent(raw, "已复制 Agent 可读取的风格链接");
  bindPrompt(byId("copy-prompt"), style);
  bindPrompt(byId("copy-full"), style);
  byId("detail-content").hidden = false;

  const body = byId("prompt-body");
  try {
    const prompt = await cachedPrompt(style.prompt);
    body.replaceChildren(...prompt.split(/\r?\n\s*\r?\n/).map(paragraph => make("p", "", paragraph)));
  } catch {
    body.textContent = "提示词暂时无法读取，可打开 Markdown 原文重试。";
  } finally {
    body.setAttribute("aria-busy", "false");
  }
}

async function init() {
  const response = await fetch("./styles/index.json", {cache: "no-cache"});
  if (!response.ok) throw new Error("Index unavailable");
  const {styles} = await response.json();
  if (!Array.isArray(styles) || !styles.length) throw new Error("No styles");
  const params = new URLSearchParams(location.search);
  const style = styles.find(entry => entry.id === params.get("style"));
  if (!style) throw new Error("Unknown style");
  await renderDetail(style, params.get("scene"));
}
init().catch(() => { byId("load-error").hidden = false; });
