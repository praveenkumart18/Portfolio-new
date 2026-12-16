import type Lenis from "lenis";

export type StoryPhase =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "contact";

export interface ScrollStoryState {
  progress: number;
  velocity: number;
  phase: StoryPhase;
}

export const INITIAL_STORY_STATE: ScrollStoryState = {
  progress: 0,
  velocity: 0,
  phase: "hero",
};

export const scrollStoryState: ScrollStoryState = { ...INITIAL_STORY_STATE };

export function resetScrollStoryState() {
  Object.assign(scrollStoryState, INITIAL_STORY_STATE);
}

export function getPhaseForProgress(progress: number): StoryPhase {
  if (progress < 0.16) return "hero";
  if (progress < 0.34) return "about";
  if (progress < 0.54) return "skills";
  if (progress < 0.74) return "projects";
  if (progress < 0.88) return "experience";
  return "contact";
}

export const PHASE_LABELS: Record<StoryPhase, string> = {
  hero: "01 / INTRO",
  about: "02 / PROFILE",
  skills: "03 / TECH STACK",
  projects: "04 / PROJECTS",
  experience: "05 / EXPERIENCE",
  contact: "06 / CONNECT",
};

let activeLenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

export function scrollToTarget(target: string | number) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof target === "number") {
    if (activeLenis && !prefersReduced) {
      activeLenis.scrollTo(target, { duration: 1.05 });
    } else {
      window.scrollTo({ top: target, behavior: prefersReduced ? "auto" : "smooth" });
    }
    return;
  }

  const element = document.querySelector(target);
  if (!element) return;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(element as HTMLElement, {
      duration: 1.05,
      offset: 0,
    });
  } else {
    element.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }
}
