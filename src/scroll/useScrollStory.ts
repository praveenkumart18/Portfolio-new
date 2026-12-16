import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  PHASE_LABELS,
  getPhaseForProgress,
  registerLenis,
  resetScrollStoryState,
  scrollStoryState,
} from "./storyState";

gsap.registerPlugin(ScrollTrigger);

interface UseScrollStoryOptions {
  rootRef: React.RefObject<HTMLElement | null>;
  progressBarRef: React.RefObject<HTMLSpanElement | null>;
  phaseLabelRef: React.RefObject<HTMLSpanElement | null>;
  reducedMotion: boolean;
}

export function useScrollStory({
  rootRef,
  progressBarRef,
  phaseLabelRef,
  reducedMotion,
}: UseScrollStoryOptions) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    resetScrollStoryState();

    const syncHudIndicators = (progress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
      }
      const nextPhase = getPhaseForProgress(progress);
      if (scrollStoryState.phase !== nextPhase) {
        scrollStoryState.phase = nextPhase;
      }
      if (phaseLabelRef.current) {
        const label = PHASE_LABELS[nextPhase];
        if (phaseLabelRef.current.textContent !== label) {
          phaseLabelRef.current.textContent = label;
        }
      }
    };

    if (reducedMotion) {
      const handleReducedScroll = () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        scrollStoryState.progress = progress;
        syncHudIndicators(progress);
      };
      handleReducedScroll();
      window.addEventListener("scroll", handleReducedScroll, { passive: true });
      window.addEventListener("resize", handleReducedScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", handleReducedScroll);
        window.removeEventListener("resize", handleReducedScroll);
        resetScrollStoryState();
      };
    }

    const isMobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;

    let lenis: Lenis | null = null;
    if (!isMobile) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      registerLenis(lenis);
      lenis.on("scroll", (e: { velocity?: number }) => {
        scrollStoryState.velocity = e.velocity ?? 0;
        ScrollTrigger.update();
      });
    } else {
      registerLenis(null);
    }

    const onTick = (time: number) => {
      if (lenis) {
        lenis.raf(time * 1000);
      }
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scrollStoryState.progress = self.progress;
          syncHudIndicators(self.progress);
        },
      });

      // Hero HUD smooth GPU-composited fade as user scrolls past hero
      const heroHud = root.querySelector(".hero-hud");
      if (heroHud) {
        gsap.to(heroHud, {
          opacity: 0,
          y: -36,
          ease: "power1.in",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom 35%",
            scrub: true,
          },
        });
      }

      // Section entrance transitions (GPU transform + opacity only, once-revealed)
      const sections = gsap.utils.toArray<HTMLElement>(
        "#profile, #skills, #projects, #experience, #contact",
      );
      sections.forEach((section) => {
        gsap.fromTo(
          section,
          {
            opacity: 0.08,
            y: 22,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    }, root);

    const handleRefresh = () => ScrollTrigger.refresh();
    const refreshTimer = window.setTimeout(handleRefresh, 180);
    window.addEventListener("load", handleRefresh);
    document.fonts?.ready?.then(handleRefresh);
    syncHudIndicators(0);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", handleRefresh);
      gsap.ticker.remove(onTick);
      ctx.revert();
      if (lenis) {
        lenis.destroy();
      }
      registerLenis(null);
      resetScrollStoryState();
    };
  }, [rootRef, progressBarRef, phaseLabelRef, reducedMotion]);
}
