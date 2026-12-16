import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import Hero from "../components/sections/Hero";
import Profile from "../components/sections/Profile";
import Skills from "../components/sections/Skills";
import Projects from "../components/sections/Projects";
import Experience from "../components/sections/Experience";
import Contact from "../components/sections/Contact";
import AmbientBackground from "../components/ui/AmbientBackground";
import { useScrollStory } from "../scroll/useScrollStory";

function PortfolioPage({ theme = "light", introGateOpen = false, progressBarRef, phaseLabelRef }) {
  const storyRootRef = useRef(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useScrollStory({
    rootRef: storyRootRef,
    progressBarRef,
    phaseLabelRef,
    reducedMotion: shouldReduceMotion,
  });

  return (
    <div ref={storyRootRef} className="scroll-story-root">
      <AmbientBackground />

      <div className="scroll-story-content">
        <Hero theme={theme} introGateOpen={introGateOpen} />
        <Profile />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </div>
    </div>
  );
}

export default PortfolioPage;
