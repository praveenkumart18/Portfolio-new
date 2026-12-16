function ScrollProgress({ progressBarRef, phaseLabelRef }) {
  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span
          ref={progressBarRef}
          style={{ transform: "scaleX(0)", transformOrigin: "0%" }}
        />
      </div>
      <div className="scroll-phase-indicator" aria-hidden="true">
        <span className="scroll-phase-dot" />
        <span ref={phaseLabelRef}>01 / INTRO</span>
      </div>
    </>
  );
}

export default ScrollProgress;
