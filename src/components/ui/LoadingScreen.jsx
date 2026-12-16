import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import "./LoadingScreen.css";

function LoadingScreen({ onComplete }) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [progress, setProgress] = useState(() => (shouldReduceMotion ? 100 : 0));
  const [isFinished, setIsFinished] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let animationFrameId = null;
    let holdTimer = null;
    let fadeTimer = null;

    if (shouldReduceMotion) {
      holdTimer = window.setTimeout(() => {
        setIsFinished(true);
        fadeTimer = window.setTimeout(() => {
          setIsMounted(false);
          document.body.style.overflow = originalOverflow;
          if (onComplete) onComplete();
        }, 120);
      }, 120);

      return () => {
        if (holdTimer) window.clearTimeout(holdTimer);
        if (fadeTimer) window.clearTimeout(fadeTimer);
        document.body.style.overflow = originalOverflow;
      };
    }

    let startTime = null;
    const duration = 1100;

    const updateProgress = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const current = Math.min(Math.floor((elapsed / duration) * 100), 100);

      setProgress(current);

      if (current < 100) {
        animationFrameId = requestAnimationFrame(updateProgress);
      } else {
        holdTimer = window.setTimeout(() => {
          setIsFinished(true);
          fadeTimer = window.setTimeout(() => {
            setIsMounted(false);
            document.body.style.overflow = originalOverflow;
            if (onComplete) onComplete();
          }, 420);
        }, 160);
      }
    };

    animationFrameId = requestAnimationFrame(updateProgress);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (holdTimer) window.clearTimeout(holdTimer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
      document.body.style.overflow = originalOverflow;
    };
  }, [onComplete, shouldReduceMotion]);

  if (!isMounted) return null;

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          className="loading-screen-container"
          initial={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.99 }}
          transition={{
            duration: shouldReduceMotion ? 0.12 : 0.42,
            ease: [0.22, 1, 0.36, 1],
          }}
          role="status"
          aria-label="Loading portfolio"
        >
          {/* Ambient background glow */}
          <div className="loading-bg-glow" />

          <div className="loading-content">
            {/* Monogram Badge */}
            <motion.div
              className="loading-brand-badge"
              initial={shouldReduceMotion ? false : { scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="loading-mark-box">
                <span className="loading-mark-text">PK</span>
              </div>
              <div className="loading-pulse-ring" />
            </motion.div>

            {/* Title / Eyebrow */}
            <motion.div
              className="loading-text-group"
              initial={shouldReduceMotion ? false : { y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: shouldReduceMotion ? 0 : 0.12,
                duration: shouldReduceMotion ? 0 : 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span className="loading-title">PRAVEEN KUMAR T</span>
              <span className="loading-subtitle">
                THE DIGITAL FRONTIER <span className="loading-cursor">_</span>
              </span>
            </motion.div>

            {/* Progress Bar & Counter */}
            <div className="loading-progress-wrapper">
              <div className="loading-progress-track">
                <div
                  className="loading-progress-fill"
                  style={{ width: `${progress}%` }}
                >
                  <div className="loading-progress-glow-tip" />
                </div>
              </div>

              <div className="loading-meta-row">
                <span className="loading-status-msg" aria-live="polite">
                  {progress < 40
                    ? "INITIALIZING SYSTEM"
                    : progress < 80
                    ? "LOADING MODULES"
                    : "READY"}
                </span>
                <span className="loading-percentage" aria-hidden="true">
                  {progress}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LoadingScreen;
