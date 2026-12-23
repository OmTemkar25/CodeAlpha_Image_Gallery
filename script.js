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
  visibleCards = cards.filter(card =>
    activeFilter === "all" || card.dataset.category === activeFilter
  );

  cards.forEach(card => {
    card.classList.toggle("is-hidden", !visibleCards.includes(card));
  });

  filterButtons.forEach(button => {
    const active = button.dataset.filter === activeFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (imageCount) imageCount.textContent = visibleCards.length;
  if (emptyState) emptyState.hidden = visibleCards.length !== 0;
}

function showImage(index) {
  if (!visibleCards.length) return;

  currentIndex = (index + visibleCards.length) % visibleCards.length;
  const card = visibleCards[currentIndex];
  const image = card.querySelector("img");

  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || card.dataset.title || "Gallery photograph";
  lightboxTitle.textContent = card.dataset.title || "Untitled photograph";
  lightboxLocation.textContent = card.dataset.location || "";
  lightboxCounter.textContent =
    String(currentIndex + 1).padStart(2, "0") + " / " +
    String(visibleCards.length).padStart(2, "0");
}

function openLightbox(card) {
  const index = visibleCards.indexOf(card);
  if (index < 0 || !lightbox) return;

  lastFocusedElement = document.activeElement;
  showImage(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  closeButton?.focus();
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  lightboxImage.removeAttribute("src");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter || "all";
    applyFilter();
  });
});

cards.forEach(card => {
  card.addEventListener("click", () => openLightbox(card));
});

closeButton?.addEventListener("click", closeLightbox);
previousButton?.addEventListener("click", () => showImage(currentIndex - 1));
nextButton?.addEventListener("click", () => showImage(currentIndex + 1));

lightbox?.addEventListener("click", event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", event => {
  if (!lightbox?.classList.contains("open")) return;

  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showImage(currentIndex - 1);
  if (event.key === "ArrowRight") showImage(currentIndex + 1);

  if (event.key === "Tab") {
    const controls = [closeButton, previousButton, nextButton].filter(Boolean);
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

function setTheme(isDark) {
  document.body.classList.toggle("dark-theme", isDark);
  themeToggle?.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  if (themeToggle) {
    themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.querySelector("span").textContent = isDark ? "☀" : "◐";
  }
}

themeToggle?.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-theme");
  setTheme(isDark);
  try {
    localStorage.setItem("frame-gallery-theme", isDark ? "dark" : "light");
  } catch (error) {
    // Theme still works for the current page if storage is unavailable.
  }
});

try {
  setTheme(localStorage.getItem("frame-gallery-theme") === "dark");
} catch (error) {
  setTheme(false);
}

applyFilter();
