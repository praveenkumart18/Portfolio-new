import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FaArrowDown, FaArrowRight, FaDownload } from "react-icons/fa";
import { profile } from "../../constants/portfolio";
import { scrollToId } from "../../utils/scroll";
import { handleResumeDownload } from "../../utils/downloadResume";
import { spawnPixelBurst } from "../../utils/pixelBurst";

const KeyboardHeroCanvas = lazy(() => import("../hero3d/KeyboardHeroCanvas"));

let introPlayedInPage = false;

const easeMoss = [0.22, 1, 0.36, 1];

const copyContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const headlineRise = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, ease: easeMoss },
  },
};

const itemRise = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.56, ease: easeMoss },
  },
};

function LazyFallbackReveal({ introGateOpen, onFallbackReveal }) {
  useEffect(() => {
    if (!introGateOpen) return undefined;
    const timer = window.setTimeout(onFallbackReveal, 350);
    return () => window.clearTimeout(timer);
  }, [introGateOpen, onFallbackReveal]);

  return <div className="hero-3d-loading" aria-hidden="true" />;
}

function Hero({ theme = "light", introGateOpen = false }) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [skipInitialIntro] = useState(() => introPlayedInPage);
  const [heroRevealed, setHeroRevealed] = useState(() => shouldReduceMotion || introPlayedInPage);

  const handleHeroReveal = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    introPlayedInPage = true;
    setHeroRevealed(true);
  }, []);

  // Safety fallback once loader finishes so hero copy is never blocked if WebGL stalls
  useEffect(() => {
    if (heroRevealed || !introGateOpen) return undefined;
    const safetyTimer = window.setTimeout(() => {
      setHeroRevealed(true);
    }, 4500);
    return () => window.clearTimeout(safetyTimer);
  }, [heroRevealed, introGateOpen]);

  const handleExploreClick = (event) => {
    spawnPixelBurst(event);
    event.preventDefault();
    scrollToId("#projects");
  };

  const handleScrollExplore = (event) => {
    event.preventDefault();
    scrollToId("#profile");
  };

  const copyState = heroRevealed ? "visible" : "hidden";

  return (
    <section id="home" className="hero-frontier" aria-label="Introduction and 3D Keyboard Reveal">
      {/* Lazy-loaded 3D QWERTY Keyboard Unplug -> PK scene */}
      <Suspense fallback={<LazyFallbackReveal introGateOpen={introGateOpen} onFallbackReveal={handleHeroReveal} />}>
        <KeyboardHeroCanvas
          theme={theme}
          reducedMotion={shouldReduceMotion}
          introGateOpen={introGateOpen}
          skipInitialIntro={skipInitialIntro}
          onHeroReveal={handleHeroReveal}
          onIntroComplete={handleIntroComplete}
        />
      </Suspense>

      {/* Contrast scrim keeping left editorial headline crisp over 3D canvas */}
      <div className="hero-atmosphere-scrim" aria-hidden="true" />

      {/* Semantic HTML Overlay HUD */}
      <div className="hero-hud">
        {/* Left Editorial Hero Block */}
        <motion.div
          className="hero-editorial"
          variants={copyContainerVariants}
          initial={shouldReduceMotion || skipInitialIntro ? "visible" : "hidden"}
          animate={copyState}
        >
          <motion.span className="hero-lime-label" variants={itemRise}>
            <span className="hero-lime-mark" aria-hidden="true" />
            <span>SOFTWARE DEVELOPER</span>
          </motion.span>

          <div className="hero-headline-mask">
            <motion.h1 className="hero-headline" variants={headlineRise}>
              Building Digital <span>Experiences.</span>
            </motion.h1>
          </div>

          <motion.p className="hero-supporting" variants={itemRise}>
            Hi, I&apos;m Praveen Kumar — a developer passionate about building meaningful software solutions.
          </motion.p>

          <motion.p className="hero-role-strip" variants={itemRise}>
            <span>FULL STACK DEVELOPER</span>
            <span className="hero-role-sep" aria-hidden="true">
              |
            </span>
            <span>BACKEND DEVELOPER</span>
          </motion.p>

          <motion.div className="hero-cta-row" variants={itemRise}>
            <a
              className="button primary hero-cta-primary"
              href="#projects"
              onClick={handleExploreClick}
            >
              <span>Explore My Work</span>
              <FaArrowRight aria-hidden="true" />
            </a>

            <a
              className="button secondary hero-cta-secondary"
              href={profile.resume}
              download="resume.pdf"
              onClick={(event) => handleResumeDownload(event, profile.resume, "resume.pdf")}
            >
              <span>Download Resume</span>
              <FaDownload aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        {/* Top-Right Compact Floating Profile Card */}
        <motion.aside
          className="hero-profile-card"
          aria-label="Developer profile summary"
          initial={shouldReduceMotion || skipInitialIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
          animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.6, delay: 0.14, ease: easeMoss }}
        >
          <div className="hero-profile-top">
            <span className="hero-profile-kicker">PROFILE</span>
            <span className="hero-profile-monogram" aria-hidden="true">
              PK
            </span>
          </div>
          <strong className="hero-profile-name">Praveen Kumar</strong>
          <div className="hero-profile-meta-group">
            <span className="hero-profile-meta">MCA Graduate</span>
            <span className="hero-profile-meta">Software Developer</span>
          </div>
        </motion.aside>

        {/* Bottom HUD Bar */}
        <div className="hero-bottom-hud">
          <motion.div
            className="hero-manifesto"
            initial={shouldReduceMotion || skipInitialIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.6, delay: 0.22, ease: easeMoss }}
          >
            <p>Building reliable applications.</p>
            <p>Exploring new technologies.</p>
            <p>Turning ideas into reality.</p>
          </motion.div>

          <motion.div
            className="hero-bottom-actions"
            initial={shouldReduceMotion || skipInitialIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.6, delay: 0.28, ease: easeMoss }}
          >
            <span className="hero-location-label">
              <span className="hero-location-mark" aria-hidden="true" />
              <span>MADURAI, INDIA</span>
            </span>

            <a
              className="hero-scroll-cue"
              href="#profile"
              onClick={handleScrollExplore}
            >
              <span>SCROLL TO EXPLORE</span>
              <span className="hero-scroll-arrow" aria-hidden="true">
                <FaArrowDown />
              </span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
