import { useEffect, useState } from "react";

function ScrollProgress({ progressBarRef, phaseLabelRef }) {
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector(".site-footer");
    if (!footer || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span
          ref={progressBarRef}
          style={{ transform: "scaleX(0)", transformOrigin: "0%" }}
        />
      </div>
      <div
        className={`scroll-phase-indicator ${footerVisible ? "is-hidden-footer" : ""}`}
        aria-hidden="true"
      >
        <span className="scroll-phase-dot" />
        <span ref={phaseLabelRef}>01 / INTRO</span>
      </div>
    </>
  );
}

export default ScrollProgress;
