const cards = [...document.querySelectorAll(".gallery-card")];
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const imageCount = document.getElementById("image-count");
const emptyState = document.getElementById("empty-state");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxLocation = document.getElementById("lightbox-location");
const lightboxCounter = document.getElementById("lightbox-counter");
const closeButton = document.getElementById("lightbox-close");
const previousButton = document.getElementById("lightbox-prev");
const nextButton = document.getElementById("lightbox-next");
const themeToggle = document.getElementById("theme-toggle");

let visibleCards = [...cards];
let currentIndex = 0;
let activeFilter = "all";
let lastFocusedElement = null;

function applyFilter() {
  visibleCards = cards.filter((card) =>
    activeFilter === "all" || card.dataset.category === activeFilter
  );

  cards.forEach((card) => card.classList.toggle("is-hidden", !visibleCards.includes(card)));
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === activeFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  imageCount.textContent = visibleCards.length;
  emptyState.hidden = visibleCards.length !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    applyFilter();
  });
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
  lightboxCounter.textContent = String(currentIndex + 1).padStart(2, "0") + " / " + String(visibleCards.length).padStart(2, "0");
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

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  if (lastFocusedElement) lastFocusedElement.focus();
}

cards.forEach((card) => card.addEventListener("click", () => openLightbox(card)));
closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => showImage(currentIndex - 1));
nextButton.addEventListener("click", () => showImage(currentIndex + 1));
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
  const dark = document.body.classList.toggle("dark-theme");
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  themeToggle.title = dark ? "Switch to light theme" : "Switch to dark theme";
  localStorage.setItem("frame-gallery-theme", dark ? "dark" : "light");
});

if (localStorage.getItem("frame-gallery-theme") === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.setAttribute("aria-label", "Switch to light theme");
  themeToggle.title = "Switch to light theme";
}

applyFilter();
