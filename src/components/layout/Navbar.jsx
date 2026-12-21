import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaMoon, FaSun } from "react-icons/fa";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { navItems } from "../../constants/portfolio";
import { useActiveSection } from "../../hooks/useActiveSection";
import { scrollToId } from "../../utils/scroll";
import { spawnPixelBurst } from "../../utils/pixelBurst";

function LimeArrowIcon() {
  return (
    <span className="nav-connect-square" aria-hidden="true">
      <svg
        className="nav-connect-arrow"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2.5 6H9.5M9.5 6L6.5 3M9.5 6L6.5 9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    </span>
  );
}

function LimeGeoMark() {
  return (
    <svg
      className="nav-geo-icon"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M6 0.75L11.25 6L6 11.25L0.75 6L6 0.75Z" fill="var(--accent)" />
    </svg>
  );
}

function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const menuButtonRef = useRef(null);
  const firstMobileLinkRef = useRef(null);

  const sectionIds = useMemo(() => navItems.map((item) => item.href.replace("#", "")), []);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 860) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    firstMobileLinkRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  const handleNavigate = (event, href) => {
    event.preventDefault();
    setOpen(false);
    scrollToId(href);
  };

  return (
    <motion.header
      className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "is-menu-open" : ""}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="nav-shell">
        <a
          className="nav-brand"
          href="#home"
          onClick={(event) => handleNavigate(event, "#home")}
          aria-label="PK Praveen Kumar — Go to top"
        >
          <span className="nav-logo-pk">PK</span>
          <span className="nav-logo-divider" aria-hidden="true" />
          <span className="nav-logo-text">PRAVEEN KUMAR</span>
          <LimeGeoMark />
        </a>

        <nav className="nav-center" aria-label="Primary navigation">
          {navItems.map((item) => {
            const id = item.href.replace("#", "");
            const isActive = activeSection === id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? "active" : ""}`}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => handleNavigate(event, item.href)}
              >
                <span className="nav-link-indicator" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="nav-right">
          <a
            className="nav-connect"
            href="#contact"
            onClick={(event) => {
              spawnPixelBurst(event);
              handleNavigate(event, "#contact");
            }}
          >
            <span className="nav-connect-text">LET&apos;S CONNECT</span>
            <LimeArrowIcon />
          </a>

          <button
            className="icon-button nav-theme-button"
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <span className="nav-theme-icon-wrap" aria-hidden="true">
              <FaMoon className="nav-theme-icon nav-theme-icon-moon" />
              <FaSun className="nav-theme-icon nav-theme-icon-sun" />
            </span>
          </button>

          <button
            ref={menuButtonRef}
            className="icon-button nav-menu-button"
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
          >
            {open ? <HiX aria-hidden="true" /> : <HiMenuAlt3 aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <>
            <motion.div
              className="mobile-nav-backdrop"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-nav-panel"
              className="mobile-nav-panel"
              aria-label="Mobile navigation"
              initial={shouldReduceMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mobile-nav-header">
                <span>NAVIGATION INDEX</span>
                <span>{navItems.length.toString().padStart(2, "0")} SECTIONS</span>
              </div>

              <div className="mobile-nav-links">
                {navItems.map((item, index) => {
                  const id = item.href.replace("#", "");
                  const isActive = activeSection === id;
                  return (
                    <a
                      key={item.href}
                      ref={index === 0 ? firstMobileLinkRef : undefined}
                      href={item.href}
                      className={`mobile-nav-link ${isActive ? "active" : ""}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(event) => handleNavigate(event, item.href)}
                    >
                      <span className="mobile-nav-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="mobile-nav-label">{item.label}</span>
                      <span className="mobile-nav-dot" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>

              <div className="mobile-nav-footer">
                <a
                  className="nav-connect mobile-nav-connect"
                  href="#contact"
                  onClick={(event) => handleNavigate(event, "#contact")}
                >
                  <span className="nav-connect-text">LET&apos;S CONNECT</span>
                  <LimeArrowIcon />
                </a>
              </div>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}

export default Navbar;
