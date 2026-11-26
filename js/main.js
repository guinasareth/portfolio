const contact = {
  linkedin: "",
  email: "",
};

const navigation = document.querySelector(".site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const mobileLayout = window.matchMedia("(max-width: 49rem)");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

function setMenuOpen(open, restoreFocus = false) {
  menuToggle.setAttribute("aria-expanded", String(open));
  if (restoreFocus) menuToggle.focus();
}

document.documentElement.classList.add("has-menu");
menuToggle.hidden = false;

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

const sectionLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));

for (const { link, section } of sectionLinks) {
  link.addEventListener("click", () => {
    if (!mobileLayout.matches) return;
    setMenuOpen(false);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false, true);
  }
});

mobileLayout.addEventListener("change", () => setMenuOpen(false));

const header = document.querySelector(".site-header");
const readingProgress = document.querySelector(".reading-progress");
readingProgress.hidden = false;
let navigationUpdatePending = false;

function updateCurrentSection() {
  navigationUpdatePending = false;
  const readingPosition = header.getBoundingClientRect().bottom + 44;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollY = window.scrollY;
  const atBottom = scrollY >= scrollableHeight - 4;
  let current;

  for (const item of sectionLinks) {
    if (item.section.getBoundingClientRect().top <= readingPosition) current = item;
  }

  if (atBottom) current = sectionLinks.at(-1);

  const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, scrollY / scrollableHeight)) : 0;
  readingProgress.style.transform = `scaleX(${progress})`;
  for (const item of sectionLinks) {
    if (item === current) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}

function scheduleNavigationUpdate() {
  if (navigationUpdatePending) return;
  navigationUpdatePending = true;
  window.requestAnimationFrame(updateCurrentSection);
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
window.addEventListener("load", scheduleNavigationUpdate);
if ("ResizeObserver" in window) {
  const layoutObserver = new ResizeObserver(scheduleNavigationUpdate);
  layoutObserver.observe(document.querySelector("main"));
}
scheduleNavigationUpdate();

for (const poster of document.querySelectorAll("[data-anime-select]")) {
  const details = document.getElementById(poster.hash.slice(1));
  poster.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    details.open = true;
    details.querySelector("summary").focus();
  });
}

const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const galleryLinks = galleryItems.map(item => item.querySelector(".gallery-link"));
const filters = document.querySelector(".gallery-filters");
const filterButtons = Array.from(filters.querySelectorAll("button"));
const galleryCount = filters.querySelector(".gallery-count");
let activeFilter = "all";

galleryCount.textContent = `${galleryItems.length} imagens`;
filters.hidden = false;

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    if (activeFilter === filter) return;
    activeFilter = filter;

    for (const option of filterButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }

    const visibleItems = galleryItems.filter(item => filter === "all" || item.dataset.medium === filter);
    for (const item of galleryItems) item.hidden = !visibleItems.includes(item);
    galleryCount.textContent = `${visibleItems.length} imagens`;
    scheduleNavigationUpdate();

    if (motionPreference.matches || !Element.prototype.animate) return;
    visibleItems.forEach((item, index) => {
      for (const animation of item.getAnimations()) animation.cancel();
      item.animate([{ opacity: .45, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], {
        duration: 300,
        delay: index * 28,
        easing: "cubic-bezier(.2, .7, .2, 1)",
        fill: "backwards",
      });
    });
  });
}

const lightbox = document.querySelector(".lightbox");

if (typeof lightbox.showModal === "function") {
  const frame = lightbox.querySelector(".lightbox-frame");
  const image = lightbox.querySelector(".lightbox-image");
  const caption = lightbox.querySelector("#lightbox-title");
  const count = lightbox.querySelector(".lightbox-count");
  let slides = [];
  let currentIndex = 0;
  let trigger;
  let touchStart;
  let slideAnimation;

  function showSlide(index, direction = 0) {
    currentIndex = (index + slides.length) % slides.length;
    const link = slides[currentIndex];
    slideAnimation?.cancel();
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    caption.textContent = link.closest("figure").querySelector("figcaption").textContent;
    count.textContent = `${currentIndex + 1} / ${slides.length}`;

    if (!direction || motionPreference.matches || typeof image.animate !== "function") return;
    const expectedSource = image.src;
    image.decode().then(() => {
      if (!lightbox.open || image.src !== expectedSource || motionPreference.matches) return;
      slideAnimation = image.animate(
        [
          { opacity: .45, transform: `perspective(860px) translate3d(${direction * 18}px, 0, -34px) rotateY(${direction * -13}deg)` },
          { opacity: 1, transform: "perspective(860px) translate3d(0, 0, 0) rotateY(0)" },
        ],
        { duration: 340, easing: "cubic-bezier(.2, .7, .2, 1)" }
      );
    }).catch(() => {});
  }

  function openLightbox(event, link) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = event.currentTarget;
    slides = link.closest("figure").hidden
      ? galleryLinks
      : galleryLinks.filter(item => !item.closest("figure").hidden);
    showSlide(slides.indexOf(link));
    lightbox.showModal();
  }

  for (const link of galleryLinks) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => openLightbox(event, link));
  }

  for (const link of document.querySelectorAll("[data-gallery-target]")) {
    const target = document.getElementById(link.dataset.galleryTarget);
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => openLightbox(event, target));
  }

  function advance(direction) {
    showSlide(currentIndex + direction, direction);
  }

  lightbox.querySelector(".lightbox-previous").addEventListener("click", () => advance(-1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => advance(1));
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    advance(event.key === "ArrowLeft" ? -1 : 1);
  });
  frame.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && event.isPrimary) {
      touchStart = { x: event.clientX, y: event.clientY };
    }
  });
  frame.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch" || !event.isPrimary) return;
    const horizontal = event.clientX - touchStart.x;
    const vertical = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > 1.4 * Math.abs(vertical)) {
      advance(horizontal < 0 ? 1 : -1);
    }
  });
  frame.addEventListener("pointercancel", () => { touchStart = undefined; });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    touchStart = undefined;
    slideAnimation?.cancel();
    trigger?.focus({ preventScroll: true });
  });
}

if (contact.linkedin.trim()) {
  document.querySelector("[data-linkedin]").href = contact.linkedin.trim();
  document.querySelector("[data-linkedin-row]").hidden = false;
}

const email = contact.email.trim();

if (email) {
  const emailLink = document.querySelector("[data-email]");
  const copyButton = document.querySelector("[data-copy-email]");
  const copyStatus = document.querySelector("[data-copy-status]");

  emailLink.href = "mailto:" + email;
  document.querySelector("[data-email-text]").textContent = email;
  document.querySelector("[data-email-row]").hidden = false;
  copyStatus.hidden = false;

  copyButton.addEventListener("click", async () => {
    copyStatus.textContent = "";
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = "E-mail copiado.";
    } catch {
      copyStatus.textContent = "A cópia automática falhou. Selecione o endereço para copiar.";
    }
  });
}
