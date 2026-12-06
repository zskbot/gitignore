const API = "https://api.github.com";
const fallback = [
  { name: "Kohana", category: "framework", description: "Kohana PHP framework", content: "application/cache/*\napplication/logs/*" },
  { name: "Objective-C", category: "language", description: "Objective-C and Xcode", content: "# xcode\nbuild/*\n*.pbxuser\n*.mode1v3\n*.perspectivev3\n# osx\n.DS_Store\nprofile\n" },
  { name: "Rails", category: "framework", description: "Ruby on Rails", content: ".bundle\nlog/*\ntmp/*\ndb/*.sqlite3\npublic/system/*\n" }
];
const $ = (selector) => document.querySelector(selector);
const state = { templates: [], selected: null, filter: "all", query: "", contentCache: new Map(), selectionRequest: 0 };
const list = $("#template-list"), code = $("#code-content"), search = $("#search");
const categoryFor = (name) => {
  const lower = name.toLowerCase();
  const frameworks = /^(rails|django|laravel|symfony|kohana|react|vue|angular|next|nuxt|svelte|flutter|spring|gatsby|astro|ember|nestjs|express|fastapi|flask|phoenix|\.net|yii|cakephp)/;
  const tools = /(visualstudio|vscode|intellij|eclipse|vim|emacs|macos|windows|linux|docker|terraform|ansible|vagrant|composer|gradle|maven|cmake|unity|unreal|godot|xcode)/;
  if (frameworks.test(lower)) return "framework";
  if (tools.test(lower)) return "tools";
  return "language";
};
const descriptionFor = (name) => ({ "Objective-C": "Objective-C · Xcode", "C++": "C++ language", "C": "C language", "Kohana": "Kohana PHP framework", "Rails": "Ruby on Rails" }[name] || name.replace(/([a-z])([A-Z])/g, "$1 $2"));
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2100);
}
function renderList() {
  const query = state.query.trim().toLowerCase();
  const filtered = state.templates.filter(item =>
    (state.filter === "all" || item.category === state.filter) &&
    (!query || item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query))
  );
  $("#visible-count").textContent = String(filtered.length).padStart(2, "0");
  list.innerHTML = "";
  if (!filtered.length) {
    list.innerHTML = '<div class="empty">No matching templates. Try another search.</div>';
    return;
  }
  const fragment = document.createDocumentFragment();
  filtered.forEach(item => {
    const button = document.createElement("button");
    button.className = "template-item" + (state.selected?.name === item.name ? " active" : "");
    button.type = "button";
    button.setAttribute("aria-pressed", String(state.selected?.name === item.name));
    const left = document.createElement("span"), strong = document.createElement("strong"), small = document.createElement("small"), arrow = document.createElement("span");
    strong.textContent = item.name;
    small.textContent = item.description;
    arrow.className = "arrow";
    arrow.textContent = "→";
    left.append(strong, small);
    button.append(left, arrow);
    button.addEventListener("click", () => selectTemplate(item));
    fragment.append(button);
  });
  list.append(fragment);
}
function updatePreview(content) {
  code.textContent = content;
  const lines = content.length ? content.replace(/\n$/, "").split("\n").length : 0;
  $("#line-count").textContent = lines + " LINES";
  $("#preview-status").textContent = content ? "TEMPLATE LOADED" : "EMPTY TEMPLATE";
  $("#copy-btn").disabled = !content;
  $("#download-btn").disabled = !content;
}
async function loadContent(item) {
  if (item.content !== undefined) return item.content;
  if (state.contentCache.has(item.name)) return state.contentCache.get(item.name);
  const response = await fetch(API + "/gitignore/templates/" + encodeURIComponent(item.name), { headers: { Accept: "text/plain" } });
  if (!response.ok) throw new Error("GitHub returned " + response.status);
  const content = await response.text();
  state.contentCache.set(item.name, content);
  return content;
}
async function selectTemplate(item) {
  const requestId = ++state.selectionRequest;
  state.selected = item;
  renderList();
  $("#selected-name").textContent = item.name + ".gitignore";
  $("#selected-meta").textContent = item.description + " · GitHub template";
  code.textContent = "# Loading " + item.name + ".gitignore …";
  $("#copy-btn").disabled = true;
  $("#download-btn").disabled = true;
  try {
    const content = await loadContent(item);
    if (requestId !== state.selectionRequest) return;
    item.currentContent = content;
    updatePreview(content);
  } catch (error) {
    if (requestId !== state.selectionRequest) return;
    code.textContent = "# Could not load this template. Check your connection and try again.";
    $("#preview-status").textContent = "LOAD FAILED";
    notify("Unable to load template");
  }
}
async function loadTemplates() {
  try {
    const response = await fetch(API + "/gitignore/templates", { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error("GitHub API " + response.status);
    const names = await response.json();
    state.templates = names.map(name => ({ name, category: categoryFor(name), description: descriptionFor(name) })).sort((a, b) => a.name.localeCompare(b.name));
    $("#preview-status").textContent = "CONNECTED TO GITHUB";
  } catch (error) {
    state.templates = fallback.map(({ name, category, description, content }) => ({ name, category, description, content }));
    $("#preview-status").textContent = "OFFLINE FALLBACK · 3 TEMPLATES";
    notify("GitHub index unavailable — showing local templates");
  }
  $("#template-count").textContent = state.templates.length + " TEMPLATES";
  renderList();
  const preferred = state.templates.find(item => item.name === "Node") || state.templates.find(item => item.name === "Rails") || state.templates[0];
  if (preferred) selectTemplate(preferred);
}
search.addEventListener("input", () => { state.query = search.value; renderList(); });
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  state.filter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  renderList();
}));
$("#copy-btn").addEventListener("click", async () => {
  if (!state.selected?.currentContent) return;
  try {
    await navigator.clipboard.writeText(state.selected.currentContent);
    notify("Copied " + state.selected.name + ".gitignore");
  } catch (error) {
    notify("Clipboard access unavailable");
  }
});
$("#download-btn").addEventListener("click", () => {
  if (!state.selected?.currentContent) return;
  const blob = new Blob([state.selected.currentContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob), anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = ".gitignore";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("Downloaded .gitignore");
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape" && document.activeElement === search) {
    search.value = "";
    state.query = "";
    renderList();
    search.blur();
  }
});
loadTemplates();
