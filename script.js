// STYLE STUDIO - FRONTEND JAVASCRIPT
const STORAGE_KEY = "styleStudioDesigns";
let selectedColor = "#e9a0b5";
let wardrobeFilter = "all";
let editingId = null;

function loadData() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}
let designs = loadData();

function storeDesigns() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
    return true;
  } catch (error) {
    alert("Unable to save. Your browser storage may be full.");
    return false;
  }
}

function showPage(pageId, btn) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active-page"));
  document.getElementById(pageId).classList.add("active-page");
  document.querySelectorAll(".nav-btn").forEach(button => button.classList.remove("active"));
  if (btn) {
    btn.classList.add("active");
  } else {
    const index = {home: 0, design: 1, inspiration: 2, wardrobe: 3}[pageId];
    document.querySelectorAll(".nav-btn")[index]?.classList.add("active");
  }
  if (pageId === "wardrobe") renderWardrobe();
  if (pageId === "home") renderHome();
}

function changeColor(color) {
  selectedColor = color;
  document.getElementById("customColor").value = color;
  updatePreview();
}

function updatePreview() {
  const name = document.getElementById("designName").value.trim() || "My Dream Dress";
  const category = document.getElementById("category").value;
  const fabric = document.getElementById("fabric").value;
  const type = document.getElementById("dressType").value;
  const pattern = document.getElementById("pattern").value;
  const dress = document.getElementById("dressShape");
  dress.className = "dress " + type;
  dress.style.setProperty("--dress-color", selectedColor);

  const patternStyle = {
    "Plain": "none",
    "Floral": "radial-gradient(circle, rgba(255,255,255,.8) 2px, transparent 3px)",
    "Polka Dots": "radial-gradient(circle, rgba(255,255,255,.8) 3px, transparent 4px)",
    "Stripes": "repeating-linear-gradient(45deg, transparent 0 10px, rgba(255,255,255,.4) 10px 13px)"
  };
  dress.querySelector(".dress-body").style.backgroundImage = patternStyle[pattern];
  dress.querySelector(".dress-skirt").style.backgroundImage = patternStyle[pattern];
  document.getElementById("previewName").textContent = name;
  document.getElementById("previewDetails").textContent = `${category} • ${fabric} • ${pattern}`;
}

function resetDesign() {
  editingId = null;
  document.getElementById("designName").value = "My Dream Dress";
  document.getElementById("category").value = "Western";
  document.getElementById("dressType").value = "a-line";
  document.getElementById("fabric").value = "Silk";
  document.getElementById("pattern").value = "Plain";
  selectedColor = "#e9a0b5";
  document.getElementById("customColor").value = selectedColor;
  document.getElementById("saveButton").textContent = "♡ Save Design";
  updatePreview();
}

function getCurrentDesign() {
  return {
    id: editingId || Date.now(),
    name: document.getElementById("designName").value.trim() || "My Dream Dress",
    category: document.getElementById("category").value,
    type: document.getElementById("dressType").value,
    fabric: document.getElementById("fabric").value,
    pattern: document.getElementById("pattern").value,
    color: selectedColor,
    favourite: editingId ? !!designs.find(d => d.id === editingId)?.favourite : false,
    date: new Date().toLocaleDateString()
  };
}

function saveDesign() {
  const design = getCurrentDesign();
  designs.unshift(design);
  if (!storeDesigns()) {
    designs.shift();
    return;
  }
  renderWardrobe();
  renderHome();
  alert("Your design has been saved successfully! ♡");
}

function createDesignCard(item) {
  const card = document.createElement("article");
  card.className = "saved-card";

  const preview = document.createElement("div");
  preview.className = "saved-preview";
  preview.style.background = item.color + "35";
  preview.textContent = "👗";

  const title = document.createElement("h3");
  title.textContent = item.name;

  const details = document.createElement("p");
  details.textContent = `${item.category} • ${item.fabric}`;

  const date = document.createElement("p");
  date.textContent = item.date || "";

  const actions = document.createElement("div");
  actions.className = "saved-actions";

  const fav = document.createElement("button");
  fav.textContent = item.favourite ? "♥ Liked" : "♡ Like";
  fav.onclick = () => toggleFavourite(item.id);

  const edit = document.createElement("button");
  edit.textContent = "Edit";
  edit.onclick = () => editDesign(item.id);

  const remove = document.createElement("button");
  remove.textContent = "Delete";
  remove.onclick = () => deleteDesign(item.id);

  actions.append(fav, edit, remove);
  card.append(preview, title, details, date, actions);
  return card;
}

function renderWardrobe() {
  const container = document.getElementById("wardrobeGrid");
  container.innerHTML = "";
  const filtered = wardrobeFilter === "fav" ? designs.filter(item => item.favourite) : designs;
  if (!filtered.length) {
    container.innerHTML = '<div class="empty-message">No designs here yet. Start creating your fashion collection! ♡</div>';
    return;
  }
  filtered.forEach(item => container.appendChild(createDesignCard(item)));
}

function filterWardrobe(filter, btn) {
  wardrobeFilter = filter;
  document.querySelectorAll(".wardrobe-tabs button").forEach(button => button.classList.remove("active"));
  btn.classList.add("active");
  renderWardrobe();
}

function toggleFavourite(id) {
  const item = designs.find(design => design.id === id);
  if (!item) return;
  item.favourite = !item.favourite;
  storeDesigns();
  renderWardrobe();
  renderHome();
}

function deleteDesign(id) {
  if (!confirm("Are you sure you want to delete this design?")) return;
  designs = designs.filter(item => item.id !== id);
  storeDesigns();
  renderWardrobe();
  renderHome();
  if (editingId === id) resetDesign();
}

function editDesign(id) {
  const item = designs.find(design => design.id === id);
  if (!item) return;
  editingId = id;
  document.getElementById("designName").value = item.name;
  document.getElementById("category").value = item.category;
  document.getElementById("dressType").value = item.type;
  document.getElementById("fabric").value = item.fabric;
  document.getElementById("pattern").value = item.pattern;
  selectedColor = item.color;
  document.getElementById("customColor").value = selectedColor;
  document.getElementById("saveButton").textContent = "✓ Update Design";
  document.getElementById("saveButton").onclick = updateDesign;
  updatePreview();
  showPage("design");
}

function updateDesign() {
  const index = designs.findIndex(item => item.id === editingId);
  if (index < 0) return;
  const updated = getCurrentDesign();
  designs[index] = updated;
  if (!storeDesigns()) return;
  editingId = null;
  document.getElementById("saveButton").textContent = "♡ Save Design";
  document.getElementById("saveButton").onclick = saveDesign;
  renderWardrobe();
  renderHome();
  alert("Design updated successfully! ♡");
}

function renderHome() {
  document.getElementById("designCount").textContent = designs.length;
  document.getElementById("favCount").textContent = designs.filter(item => item.favourite).length;
  const recent = document.getElementById("recentDesigns");
  recent.innerHTML = "";
  if (!designs.length) {
    recent.innerHTML = '<div class="empty-message">Your fashion journey starts here! ✨</div>';
    return;
  }
  designs.slice(0, 3).forEach(item => recent.appendChild(createDesignCard(item)));
}

function chooseCategory(category) {
  document.getElementById("category").value = category;
  showPage("design");
  updatePreview();
}

function searchInspiration() {
  const search = document.getElementById("searchInput").value.toLowerCase().trim();
  document.querySelectorAll(".inspire-card").forEach(card => {
    card.style.display = (card.dataset.name + " " + card.innerText).toLowerCase().includes(search) ? "" : "none";
  });
}

function inspireDesign(category, type, color) {
  document.getElementById("category").value = category;
  document.getElementById("dressType").value = type;
  editingId = null;
  document.getElementById("saveButton").textContent = "♡ Save Design";
  document.getElementById("saveButton").onclick = saveDesign;
  changeColor(color);
  showPage("design");
  updatePreview();
}

function toggleDark() {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  document.querySelector(".theme-btn").textContent = dark ? "☀" : "☾";
  try { localStorage.setItem("styleStudioDark", dark ? "yes" : "no"); } catch (error) {}
}

function downloadDesign() {
  const name = document.getElementById("designName").value.trim() || "My Dream Dress";
  const type = document.getElementById("dressType").value;
  const category = document.getElementById("category").value;
  const fabric = document.getElementById("fabric").value;
  const pattern = document.getElementById("pattern").value;
  const color = selectedColor;

  let skirt = '<path d="M170 230 L430 230 L500 570 L100 570 Z"';
  if (type === "frock") skirt = '<path d="M190 230 L410 230 L455 450 L145 450 Z"';
  if (type === "skirt") skirt = '<path d="M165 200 L435 200 L500 570 L100 570 Z"';
  if (type === "gown") skirt = '<path d="M170 230 L430 230 L530 620 L70 620 Z"';

  const patternMarkup = pattern === "Stripes"
    ? '<path d="M130 300 L470 300 M115 370 L485 370 M100 440 L500 440" stroke="#fff" stroke-width="8" opacity=".45"/>'
    : pattern === "Polka Dots" || pattern === "Floral"
      ? '<g fill="#fff" opacity=".65"><circle cx="220" cy="330" r="9"/><circle cx="340" cy="390" r="9"/><circle cx="260" cy="470" r="9"/><circle cx="390" cy="500" r="9"/></g>'
      : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
    <rect width="600" height="760" rx="28" fill="#fff7f1"/>
    <text x="300" y="65" text-anchor="middle" font-family="Georgia" font-size="32" fill="#9d526e">STYLE STUDIO</text>
    <text x="300" y="105" text-anchor="middle" font-family="Arial" font-size="17" fill="#806b72">${escapeXML(name)}</text>
    <g fill="${color}" stroke="#9b6678" stroke-width="3">
      <path d="M245 145 Q300 185 355 145 L390 250 L350 275 L330 225 L270 225 L250 275 L210 250 Z"/>
      ${skirt} />
    </g>
    <path d="M260 150 Q300 190 340 150" fill="none" stroke="#fff" stroke-width="7"/>
    ${patternMarkup}
    <path d="M245 275 L355 275" stroke="#fff" stroke-width="8" opacity=".7"/>
    <text x="300" y="690" text-anchor="middle" font-family="Arial" font-size="18" fill="#806b72">${escapeXML(category)} • ${escapeXML(fabric)} • ${escapeXML(pattern)}</text>
    <text x="300" y="725" text-anchor="middle" font-family="Arial" font-size="13" fill="#b85e7e">Designed with creativity &amp; love</text>
  </svg>`;

  const blob = new Blob([svg], {type: "image/svg+xml;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name.replace(/[^a-z0-9_-]/gi, "_") + ".svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeXML(value) {
  return String(value).replace(/[<>&'"]/g, char => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;"
  }[char]));
}

// INITIAL SETUP
document.getElementById("designName").addEventListener("input", updatePreview);
try {
  if (localStorage.getItem("styleStudioDark") === "yes") {
    document.body.classList.add("dark");
    document.querySelector(".theme-btn").textContent = "☀";
  }
} catch (error) {}
updatePreview();
renderHome();
