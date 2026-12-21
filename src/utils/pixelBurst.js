const PIXEL_COUNT = 9;
const BURST_DURATION_MS = 380;

export function spawnPixelBurst(event) {
  if (typeof window === "undefined" || !event) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Disable on screens narrower than 768px
  if (window.innerWidth < 768) return;

  // Disable on touch devices / coarse pointers
  if (
    event.nativeEvent?.pointerType === "touch" ||
    window.matchMedia("(hover: none), (pointer: coarse)").matches
  ) {
    return;
  }

  let originX = event.clientX;
  let originY = event.clientY;

  // Fallback to element center for keyboard activation (Enter / Space)
  if (originX === 0 && originY === 0 && event.currentTarget) {
    const rect = event.currentTarget.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const color = isDark ? "#5B8CFF" : "#2F6BFF";

  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.className = "pixel-burst-layer";
  document.body.appendChild(container);

  for (let i = 0; i < PIXEL_COUNT; i += 1) {
    const pixel = document.createElement("span");
    pixel.className = "pixel-burst-dot";
    const size = i % 3 === 0 ? 6 : 5;
    pixel.style.width = `${size}px`;
    pixel.style.height = `${size}px`;
    pixel.style.left = `${originX}px`;
    pixel.style.top = `${originY}px`;
    pixel.style.backgroundColor = color;
    container.appendChild(pixel);

    const baseAngle = (i / PIXEL_COUNT) * Math.PI * 2;
    const jitter = (i % 2 === 0 ? 1 : -1) * 0.14;
    const angle = baseAngle + jitter;
    const distance = 22 + (i % 3) * 8;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    if (typeof pixel.animate === "function") {
      pixel.animate(
        [
          {
            transform: "translate(-50%, -50%) scale(1)",
            opacity: 1,
          },
          {
            transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(0.35)`,
            opacity: 0,
          },
        ],
        {
          duration: BURST_DURATION_MS,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards",
        },
      );
    }
  }

  window.setTimeout(() => {
    container.remove();
  }, BURST_DURATION_MS + 60);
}
