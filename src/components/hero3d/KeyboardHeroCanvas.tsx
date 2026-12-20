import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import KeyboardScene from "./KeyboardScene";
import { detectSoftwareWebGL } from "./keyboardLayout";

// Suppress upstream @react-three/fiber v8 internal THREE.Clock deprecation warning on Three r183+
if (typeof window !== "undefined") {
  const win = window as Window & { __pkClockWarnFiltered?: boolean };
  if (!win.__pkClockWarnFiltered) {
    win.__pkClockWarnFiltered = true;
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      if (
        typeof args[0] === "string" &&
        args[0].includes("THREE.Clock: This module has been deprecated")
      ) {
        return;
      }
      origWarn.apply(console, args);
    };
  }
}

interface KeyboardHeroCanvasProps {
  theme: "light" | "dark";
  reducedMotion?: boolean;
  introGateOpen: boolean;
  skipInitialIntro: boolean;
  onHeroReveal: () => void;
  onIntroComplete: () => void;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function KeyboardHeroCanvas({
  theme,
  reducedMotion = false,
  introGateOpen,
  skipInitialIntro,
  onHeroReveal,
  onIntroComplete,
}: KeyboardHeroCanvasProps) {
  const [sceneReady, setSceneReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isPlaying, setIsPlaying] = useState(!reducedMotion && !skipInitialIntro);
  const [skipSignal, setSkipSignal] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false,
  );
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== "undefined" && document.hidden,
  );

  const pointerRef = useRef({ x: 0, y: 0 });
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const glCaps = useMemo(() => detectSoftwareWebGL(), []);

  useEffect(() => {
    if (!glCaps.supported) {
      setWebglUnavailable(true);
      setIsPlaying(false);
      onHeroReveal();
      onIntroComplete();
    }
  }, [glCaps.supported, onHeroReveal, onIntroComplete]);

  useEffect(() => {
    const handleResize = () => {
      setIsCompactViewport(window.innerWidth <= 860);
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Mouse parallax disabled on touch pointers and prefers-reduced-motion
  useEffect(() => {
    if (reducedMotion || isCompactViewport) {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      return undefined;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -(event.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [reducedMotion, isCompactViewport]);

  // WebGL context loss fallback
  useEffect(() => {
    const canvas = canvasElRef.current;
    if (!canvas) return undefined;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
      setIsPlaying(false);
      onHeroReveal();
      onIntroComplete();
    };

    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    };
  }, [sceneReady, onHeroReveal, onIntroComplete]);

  const handleSkipIntro = useCallback(() => {
    setSkipSignal((prev) => prev + 1);
    setIsPlaying(false);
    onHeroReveal();
    onIntroComplete();
  }, [onHeroReveal, onIntroComplete]);

  const handleWebGLError = useCallback(() => {
    setWebglUnavailable(true);
    setIsPlaying(false);
    onHeroReveal();
    onIntroComplete();
  }, [onHeroReveal, onIntroComplete]);

  if (webglUnavailable) {
    return (
      <div className="hero-keyboard-stage is-fallback" aria-hidden="true">
        <div className="hero-keyboard-fallback">
          <div className="hero-keyboard-fallback-pk">
            <span>P</span>
            <span>K</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`hero-keyboard-stage ${sceneReady ? "is-ready" : ""}`}>
      <div className="hero-keyboard-canvas-wrap">
        <WebGLErrorBoundary onError={handleWebGLError}>
          <Suspense fallback={<div className="hero-3d-loading" aria-hidden="true" />}>
            <Canvas
              frameloop={isTabHidden ? "never" : "always"}
              dpr={glCaps.isSoftwareGl ? 1 : [1, 2]}
              shadows={glCaps.isSoftwareGl ? false : "percentage"}
              camera={{ fov: 38, near: 0.2, far: 80, position: [0, 4.3, 11.4] }}
              gl={{
                antialias: !glCaps.isSoftwareGl,
                powerPreference: "high-performance",
                alpha: true,
              }}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = theme === "dark" ? 0.98 : 1.06;
                canvasElRef.current = gl.domElement;
                setSceneReady(true);
              }}
            >
              <KeyboardScene
                theme={theme}
                reducedMotion={reducedMotion}
                introGateOpen={introGateOpen}
                isCompactViewport={isCompactViewport}
                isSoftwareGl={glCaps.isSoftwareGl}
                skipSignal={skipSignal}
                replaySignal={0}
                skipInitialIntro={skipInitialIntro}
                pointerRef={pointerRef}
                onHeroReveal={onHeroReveal}
                onIntroComplete={onIntroComplete}
                onAnimationStateChange={setIsPlaying}
              />
            </Canvas>
          </Suspense>
        </WebGLErrorBoundary>
      </div>

      {introGateOpen && isPlaying && !reducedMotion ? (
        <div className="hero-skip-intro-wrap">
          <button
            type="button"
            className="hero-skip-intro-btn"
            onClick={handleSkipIntro}
            aria-label="Skip keyboard intro animation"
          >
            <span>Skip intro</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
