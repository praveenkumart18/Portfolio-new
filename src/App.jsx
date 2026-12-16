import { Suspense, lazy, useCallback, useRef, useState } from "react";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import BackToTop from "./components/ui/BackToTop";
import LoadingScreen from "./components/ui/LoadingScreen";
import ScrollProgress from "./components/ui/ScrollProgress";
import { useTheme } from "./hooks/useTheme";
import "./styles/main.css";

const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));

function App() {
  const { theme, toggleTheme } = useTheme();
  const [loaderFinished, setLoaderFinished] = useState(false);
  const progressBarRef = useRef(null);
  const phaseLabelRef = useRef(null);

  const handleLoaderComplete = useCallback(() => {
    setLoaderFinished(true);
  }, []);

  return (
    <div className="app" data-theme={theme}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <LoadingScreen onComplete={handleLoaderComplete} />
      <ScrollProgress progressBarRef={progressBarRef} phaseLabelRef={phaseLabelRef} />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<div className="page-fallback">Preparing portfolio...</div>}>
          <PortfolioPage
            theme={theme}
            introGateOpen={loaderFinished}
            progressBarRef={progressBarRef}
            phaseLabelRef={phaseLabelRef}
          />
        </Suspense>
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}

export default App;
