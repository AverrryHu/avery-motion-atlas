(() => {
  "use strict";

  const storageKey = "avery-motion-archive.inbox.v1";
  const scenes = { talk: "口播", product: "产品宣传", cinema: "电影叙事", science: "知识科普", shot: "单镜头 / 特效" };
  const byId = id => document.getElementById(id);
  const form = byId("inspiration-form");
  const warning = byId("storage-warning");
  const checks = Array.from(form.querySelectorAll('input[name="scene"]'));
  let editing = null;
  let drafts = [];
  let persistent = true;
  let timer;

  function httpUrl(text) {
    try {
      const url = new URL(text);
      return ["http:", "https:"].includes(url.protocol) ? url : null;
    } catch {
      return null;
    }
  }

  function load() {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    const list = JSON.parse(stored);
    if (!Array.isArray(list)) throw new Error("Unexpected draft data");
    return list.filter(d => d && typeof d.id === "string" && typeof d.source === "string" && httpUrl(d.source))
      .map(draft => {
        const selected = Array.isArray(draft.scenes) ? draft.scenes : [];
        return { ...draft, scenes: [...new Set(selected.map(id => id === "explain" ? "science" : id))] };
      });
  }

  function storageFailed() {
    persistent = false;
    warning.hidden = false;
    warning.textContent = "浏览器存储不可用。当前修改仅保留在本页，离开前请导出 JSON。";
  }

  try { drafts = load(); } catch { storageFailed(); }

  function syncBeforeChange() {
    if (!persistent) return;
    try { drafts = load(); } catch { storageFailed(); }
  }

  function store() {
    if (persistent) {
      try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch { storageFailed(); }
    }
    render();
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function notify(message) {
    clearTimeout(timer);
    const box = byId("toast");
    box.textContent = message;
    box.hidden = false;
    timer = setTimeout(() => { box.hidden = true; }, 3500);
  }

  function resetForm() {
    editing = null;
    form.reset();
    byId("source").setCustomValidity("");
    byId("form-title").textContent = "记录一条灵感";
    byId("save").textContent = "存入收件箱";
    byId("cancel").hidden = true;
  }

  function edit(draft) {
    editing = draft.id;
    for (const field of ["source", "title", "author", "time", "note"]) byId(field).value = draft[field] || "";
    checks.forEach(c => { c.checked = (draft.scenes || []).includes(c.value); });
    byId("source").setCustomValidity("");
    byId("form-title").textContent = "编辑草稿";
    byId("save").textContent = "保存修改";
    byId("cancel").hidden = false;
    byId("source").focus();
  }

  function remove(draft) {
    if (!window.confirm("从本机收件箱移除「" + draft.title + "」？")) return;
    syncBeforeChange();
    drafts = drafts.filter(d => d.id !== draft.id);
    if (editing === draft.id) resetForm();
    store();
    notify("已移除草稿");
  }

  function exportFile(content) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2) + "\n"], { type: "application/json;charset=utf-8" }));
    const link = document.createElement("a");
    link.download = "avery-motion-drafts.json";
    link.href = url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copy(draft) {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
      notify("已复制这条草稿的 JSON");
    } catch {
      exportFile([draft]);
      notify("已改为导出这条草稿的 JSON");
    }
  }

  function suggestion(draft) {
    const host = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
    const repo = location.pathname.split("/")[1];
    if (!host || !/^[\w.-]+$/.test(repo) || /\.html?$/i.test(repo) || repo === "." || repo === "..") return null;
    const url = new URL("https://github.com/" + host[1] + "/" + repo + "/issues/new");
    const related = (draft.scenes || []).map(code => scenes[code]).filter(Boolean).join("、");
    const parts = [
      ["原作链接", draft.source], ["原作者", draft.author], ["参考时间", draft.time],
      ["适用场景", related], ["喜欢之处", draft.note]
    ];
    url.searchParams.set("title", "风格建议 · " + draft.title);
    url.searchParams.set("body", parts.filter(([, value]) => value).map(([label, value]) => "### " + label + "\n\n" + value).join("\n\n"));
    const link = element("a", "text-btn suggest", "提交 GitHub 建议");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function button(label, action, modifier = "") {
    const btn = element("button", "text-btn " + modifier, label);
    btn.type = "button";
    btn.addEventListener("click", action);
    return btn;
  }

  function card(draft) {
    const item = element("article", "draft");
    const title = element("h3");
    const url = httpUrl(draft.source);
    const link = element("a", "", draft.title || url.hostname);
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    title.append(link);
    const meta = [draft.author, url.hostname, draft.time].filter(Boolean).join(" · ");
    item.append(title, element("p", "metadata", meta));
    if (draft.note) item.append(element("p", "draft-note", draft.note));
    const tags = element("div", "card-tags");
    (Array.isArray(draft.scenes) ? draft.scenes : []).filter(code => Object.hasOwn(scenes, code)).forEach(code => tags.append(element("span", "tag", scenes[code])));
    if (tags.childElementCount) item.append(tags);
    const actions = element("div", "card-actions");
    actions.append(button("编辑", () => edit(draft)), button("复制 JSON", () => copy(draft)));
    const proposal = suggestion(draft);
    if (proposal) actions.append(proposal);
    actions.append(button("移除", () => remove(draft), "remove"));
    item.append(actions);
    return item;
  }

  function render() {
    byId("items").replaceChildren(...drafts.map(card));
    byId("count").textContent = drafts.length;
    byId("empty").hidden = drafts.length > 0;
    byId("download").disabled = drafts.length === 0;
  }

  function makeId() {
    const bytes = new Uint32Array(3);
    crypto.getRandomValues(bytes);
    return "ref-" + Array.from(bytes, n => n.toString(36)).join("-");
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const url = httpUrl(byId("source").value.trim());
    if (!url) {
      byId("source").setCustomValidity("请填写以 https:// 或 http:// 开头的原作链接");
      byId("source").reportValidity();
      return;
    }
    syncBeforeChange();
    const previous = editing && drafts.find(d => d.id === editing);
    const now = new Date().toISOString();
    const entry = {
      id: previous ? previous.id : makeId(), source: url.href, title: byId("title").value.trim() || url.hostname,
      author: byId("author").value.trim(), time: byId("time").value.trim(), note: byId("note").value.trim(),
      scenes: checks.filter(c => c.checked).map(c => c.value), status: "draft",
      created: previous ? previous.created : now, updated: now
    };
    drafts = [entry, ...drafts.filter(d => d.id !== entry.id)];
    resetForm();
    store();
    notify(previous ? "已保存修改" : "已存入收件箱");
  });

  byId("source").addEventListener("input", () => byId("source").setCustomValidity(""));
  byId("cancel").addEventListener("click", resetForm);
  byId("download").addEventListener("click", () => { if (drafts.length) exportFile(drafts); });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) {
      syncBeforeChange();
      render();
    }
  });
  render();
})();
