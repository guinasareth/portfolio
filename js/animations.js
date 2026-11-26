const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointerCanHover = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");

let tiltedScene;
let pointerPosition;
let tiltFrame = 0;

function resetTilt(scene) {
  scene.removeAttribute("data-tilting");
  for (const property of ["--tilt-x", "--tilt-y", "--light-x", "--light-y"]) {
    scene.style.removeProperty(property);
  }
  if (tiltedScene === scene) {
    window.cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    tiltedScene = undefined;
  }
}

function renderTilt() {
  tiltFrame = 0;
  const { left, top, width, height } = tiltedScene.getBoundingClientRect();
  if (!width || !height) return;

  const x = Math.max(0, Math.min(1, (pointerPosition.x - left) / width));
  const y = Math.max(0, Math.min(1, (pointerPosition.y - top) / height));
  const range = tiltedScene.classList.contains("hero-visual") ? 14 : 19;
  tiltedScene.style.setProperty("--tilt-x", `${((.5 - y) * range).toFixed(2)}deg`);
  tiltedScene.style.setProperty("--tilt-y", `${((x - .5) * range).toFixed(2)}deg`);
  tiltedScene.style.setProperty("--light-x", `${Math.round(x * 100)}%`);
  tiltedScene.style.setProperty("--light-y", `${Math.round(y * 100)}%`);
}

for (const scene of document.querySelectorAll("[data-tilt]")) {
  scene.addEventListener("pointermove", event => {
    if (event.pointerType === "touch" || reducedMotion.matches || !pointerCanHover.matches) return;
    if (tiltedScene && tiltedScene !== scene) resetTilt(tiltedScene);
    tiltedScene = scene;
    scene.setAttribute("data-tilting", "");
    pointerPosition = { x: event.clientX, y: event.clientY };
    if (!tiltFrame) tiltFrame = window.requestAnimationFrame(renderTilt);
  }, { passive: true });

  scene.addEventListener("pointerleave", () => resetTilt(scene));
  scene.addEventListener("pointercancel", () => resetTilt(scene));
}

function clearTilt() {
  if (tiltedScene) resetTilt(tiltedScene);
}

window.addEventListener("blur", clearTilt);
pointerCanHover.addEventListener("change", clearTilt);

const cube = document.querySelector(".monogram-cube");
const cubeControl = document.querySelector(".cube-control");
let cubeTurns = 0;

function updateMotionControls() {
  clearTilt();
  cubeControl.hidden = reducedMotion.matches;
}

reducedMotion.addEventListener("change", updateMotionControls);
updateMotionControls();

cubeControl.addEventListener("click", () => {
  cubeTurns += 1;
  cube.style.setProperty("--cube-turn", `${cubeTurns * 360}deg`);
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.classList.add("is-revealed");
    }
  }, { threshold: 0.12 });

  const sections = ".about-copy, .portrait, .technologies, .section-heading, .project-scene, "
    + ".feature-copy, .secondary-copy, .experience-entry, .drawing-heading, "
    + ".hobby-media, .hobby-copy, .anime-poster, .contact-methods";
  document.querySelectorAll(sections).forEach(element => observer.observe(element));

  document.querySelectorAll(".gallery-item").forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${(index % 4) * 45}ms`);
    observer.observe(item);
  });
}
