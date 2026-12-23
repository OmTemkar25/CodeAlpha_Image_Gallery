const cards = [...document.querySelectorAll(".gallery-card")];
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const imageCount = document.getElementById("image-count");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("gallery-search");
const sortSelect = document.getElementById("gallery-sort");
const themeToggle = document.getElementById("theme-toggle");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxLocation = document.getElementById("lightbox-location");
const lightboxCounter = document.getElementById("lightbox-counter");
const closeButton = document.getElementById("lightbox-close");
const previousButton = document.getElementById("lightbox-prev");
const nextButton = document.getElementById("lightbox-next");
const favoriteToggle = document.getElementById("favorite-toggle");
const slideshowToggle = document.getElementById("slideshow-toggle");

const FAVORITES_KEY = "frame-gallery-favorites";
let favorites = new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"));
let visibleCards = [...cards];
let currentIndex = 0;
let activeFilter = "all";
let lastFocusedElement = null;
let slideshowTimer = null;

function cardKey(card) {
  return card.dataset.title;
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
}

function updateFavoriteButton() {
  const card = visibleCards[currentIndex];
  if (!card) return;
  const saved = favorites.has(cardKey(card));
  favoriteToggle.textContent = saved ? "♥ Saved to favorites" : "♡ Save to favorites";
  favoriteToggle.classList.toggle("is-saved", saved);
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  visibleCards = cards.filter((card) => {
    const matchesCategory = activeFilter === "all" ||
      (activeFilter === "favorites" ? favorites.has(cardKey(card)) : card.dataset.category === activeFilter);
    const matchesSearch = !query ||
      (card.dataset.title + " " + card.dataset.location + " " + card.dataset.category).toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const sortMode = sortSelect.value;
  if (sortMode === "az") visibleCards.sort((a, b) => cardKey(a).localeCompare(cardKey(b)));
  if (sortMode === "za") visibleCards.sort((a, b) => cardKey(b).localeCompare(cardKey(a)));

  const grid = document.getElementById("gallery-grid");
  const hiddenCards = cards.filter((card) => !visibleCards.includes(card));
  [...visibleCards, ...hiddenCards].forEach((card) => grid.appendChild(card));
  cards.forEach((card) => card.classList.toggle("is-hidden", !visibleCards.includes(card)));
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  imageCount.textContent = visibleCards.length;
  document.querySelectorAll("[data-count-for]").forEach((counter) => {
    const category = counter.dataset.countFor;
    counter.textContent = category === "all" ? cards.length : cards.filter((card) => card.dataset.category === category).length;
  });
  emptyState.hidden = visibleCards.length !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    applyFilters();
  });
});
searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);

document.getElementById("random-photo").addEventListener("click", () => {
  if (!visibleCards.length) {
    showToast("No photographs found. Try another search or category.");
    return;
  }
  const randomCard = visibleCards[Math.floor(Math.random() * visibleCards.length)];
  openLightbox(randomCard);
});

function showImage(index) {
  if (!visibleCards.length) return;
  currentIndex = (index + visibleCards.length) % visibleCards.length;
  const card = visibleCards[currentIndex];
  const image = card.querySelector("img");

  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxTitle.textContent = card.dataset.title;
  lightboxLocation.textContent = card.dataset.location;
  lightboxCounter.textContent = `${currentIndex + 1} / ${visibleCards.length}`;
  updateFavoriteButton();
}

function openLightbox(card) {
  lastFocusedElement = document.activeElement;
  currentIndex = visibleCards.indexOf(card);
  if (currentIndex < 0) return;
  showImage(currentIndex);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  closeButton.focus();
}

function stopSlideshow() {
  if (slideshowTimer) clearInterval(slideshowTimer);
  slideshowTimer = null;
  slideshowToggle.textContent = "▶ Slideshow";
}

function closeLightbox() {
  stopSlideshow();
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  if (lastFocusedElement) lastFocusedElement.focus();
}

cards.forEach((card) => card.addEventListener("click", () => openLightbox(card)));
closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => showImage(currentIndex - 1));
nextButton.addEventListener("click", () => showImage(currentIndex + 1));

favoriteToggle.addEventListener("click", () => {
  const card = visibleCards[currentIndex];
  if (!card) return;
  const key = cardKey(card);
  if (favorites.has(key)) favorites.delete(key);
  else favorites.add(key);
  saveFavorites();
  updateFavoriteButton();
  if (activeFilter === "favorites") applyFilters();
});

slideshowToggle.addEventListener("click", () => {
  if (slideshowTimer) {
    stopSlideshow();
    return;
  }
  if (visibleCards.length < 2) return;
  slideshowToggle.textContent = "Ⅱ Pause";
  slideshowTimer = setInterval(() => showImage(currentIndex + 1), 3000);
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showImage(currentIndex - 1);
  if (event.key === "ArrowRight") showImage(currentIndex + 1);
});

themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-theme");
  themeToggle.textContent = isLight ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  localStorage.setItem("frame-gallery-theme", isLight ? "light" : "dark");
});

if (localStorage.getItem("frame-gallery-theme") === "light") {
  document.body.classList.add("light-theme");
  themeToggle.textContent = "☾";
  themeToggle.setAttribute("aria-label", "Switch to dark theme");
}

const toast = document.createElement("div");
toast.className = "toast-message";
toast.setAttribute("role", "status");
document.body.appendChild(toast);
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

applyFilters();