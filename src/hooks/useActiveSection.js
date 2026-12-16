import { useEffect, useState } from "react";

export function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    if (!sectionIds || sectionIds.length === 0) return undefined;

    let frameId = null;

    const updateActiveSection = () => {
      frameId = null;
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // Activate last section when scrolled to the bottom of the page
      if (scrollY + viewportHeight >= docHeight - 24) {
        const lastEl = document.getElementById(sectionIds[sectionIds.length - 1]);
        if (lastEl) {
          setActiveSection(sectionIds[sectionIds.length - 1]);
          return;
        }
      }

      const triggerLine = Math.max(130, viewportHeight * 0.34);
      let current = "";

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= triggerLine) {
          current = id;
        }
      }

      setActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    // Initial calculation and observer for lazy-loaded sections
    scheduleUpdate();

    const mutationObserver = new MutationObserver(() => {
      scheduleUpdate();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      mutationObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [sectionIds]);

  return activeSection;
}
