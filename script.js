// ---------- 1. Image data (edit this list to use your own images) ----------
const images = [
  { title: "Morning Light",   category: "Nature",       id: 10 },
  { title: "Green Escape",    category: "Nature",       id: 15 },
  { title: "Still Waters",    category: "Nature",       id: 1015 },
  { title: "Mountain Calm",   category: "Nature",       id: 1018 },
  { title: "Best Friend",     category: "Animals",      id: 237 },
  { title: "Curious Look",    category: "Animals",      id: 1025 },
  { title: "Wild Gaze",       category: "Animals",      id: 1003 },
  { title: "Sky Watcher",     category: "Animals",      id: 1024 },
  { title: "Old Stones",      category: "Architecture", id: 1040 },
  { title: "Urban Lines",     category: "Architecture", id: 1031 },
  { title: "Open Space",      category: "Architecture", id: 164 },
  { title: "Quiet Corner",    category: "Architecture", id: 1067 },
  { title: "On the Water",    category: "Travel",       id: 1011 },
  { title: "Road Ahead",      category: "Travel",       id: 1016 },
  { title: "Coastal Escape",  category: "Travel",       id: 1041 },
  { title: "Golden Hour",     category: "Travel",       id: 1043 }
].map(img => ({
  ...img,
  thumb: `https://picsum.photos/id/${img.id}/600/450`,
  full:  `https://picsum.photos/id/${img.id}/1400/900`
}));

// ---------- 2. DOM references ----------
const gallery   = document.getElementById("gallery");
const filtersEl = document.getElementById("filters");
const lightbox  = document.getElementById("lightbox");
const lbImg     = document.getElementById("lbImg");
const lbTitle   = document.getElementById("lbTitle");
const lbCounter = document.getElementById("lbCounter");
const lbClose   = document.getElementById("lbClose");
const lbPrev    = document.getElementById("lbPrev");
const lbNext    = document.getElementById("lbNext");

let cards = [];            // all card elements
let visibleCards = [];     // cards currently shown (after filtering)
let current = 0;           // index inside visibleCards
let lastFocused = null;    // element to return focus to
let loadToken = 0;         // prevents race conditions on fast clicking

// ---------- 3. Build gallery cards ----------
images.forEach((img, i) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.dataset.category = img.category;
  card.dataset.index = i;
  card.style.animationDelay = `${i * 40}ms`;
  card.setAttribute("aria-label", `Open ${img.title}`);
  card.innerHTML = `
    <img src="${img.thumb}" alt="${img.title}" loading="lazy">
    <span class="overlay">
      <strong>${img.title}</strong>
      <small>${img.category}</small>
    </span>`;
  card.addEventListener("click", () => openLightbox(card));
  gallery.appendChild(card);
  cards.push(card);
});
visibleCards = [...cards];

// ---------- 4. Build filter buttons (bonus) ----------
const categories = ["All", ...new Set(images.map(img => img.category))];

categories.forEach((cat, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "filter-btn" + (i === 0 ? " active" : "");
  btn.textContent = cat;
  btn.dataset.filter = cat;
  btn.addEventListener("click", () => applyFilter(cat, btn));
  filtersEl.appendChild(btn);
});

function applyFilter(category, activeBtn) {
  filtersEl.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  activeBtn.classList.add("active");

  let delay = 0;
  cards.forEach(card => {
    const show = category === "All" || card.dataset.category === category;
    card.hidden = !show;
    if (show) {
      // restart the fade-in animation for a smooth transition
      card.style.animation = "none";
      void card.offsetHeight;
      card.style.animation = "";
      card.style.animationDelay = `${delay * 50}ms`;
      delay++;
    }
  });
  visibleCards = cards.filter(card => !card.hidden);
}

// ---------- 5. Lightbox ----------
function openLightbox(card) {
  lastFocused = document.activeElement;
  current = visibleCards.indexOf(card);
  lightbox.classList.add("open");
  document.body.classList.add("no-scroll");
  showImage(current);
  lbClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.classList.remove("no-scroll");
  if (lastFocused) lastFocused.focus();
}

function showImage(index) {
  const total = visibleCards.length;
  current = (index + total) % total;            // wrap around
  const data = images[visibleCards[current].dataset.index];
  const token = ++loadToken;

  lbImg.classList.add("fade");                  // fade out

  const loader = new Image();
  const done = () => {
    if (token !== loadToken) return;            // a newer request exists
    lbImg.src = data.full;
    lbImg.alt = data.title;
    lbTitle.textContent = data.title;
    lbCounter.textContent = `${current + 1} / ${total}`;
    lbImg.classList.remove("fade");             // fade in
    preload(current + 1);
    preload(current - 1);
  };
  loader.onload = done;
  loader.onerror = done;
  loader.src = data.full;
}

function preload(index) {
  const total = visibleCards.length;
  const data = images[visibleCards[(index + total) % total].dataset.index];
  new Image().src = data.full;
}

const next = () => showImage(current + 1);
const prev = () => showImage(current - 1);

// ---------- 6. Lightbox events ----------
lbNext.addEventListener("click", next);
lbPrev.addEventListener("click", prev);
lbClose.addEventListener("click", closeLightbox);

// click on dark background closes
lightbox.addEventListener("click", e => {
  if (e.target === lightbox) closeLightbox();
});

// keyboard support
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft")  prev();
  if (e.key === "Escape")     closeLightbox();
});

// swipe support for touch devices
let touchStartX = 0;
lightbox.addEventListener("touchstart", e => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener("touchend", e => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 50) diff < 0 ? next() : prev();
}, { passive: true });