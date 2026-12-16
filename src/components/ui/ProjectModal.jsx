import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FaExpand, FaExternalLinkAlt, FaGithub, FaTimes } from "react-icons/fa";

function ProjectModal({ project, projectNumber = "", onClose }) {
  const [showFullImage, setShowFullImage] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const closeButtonRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const expandButtonRef = useRef(null);
  const modalRef = useRef(null);
  const lightboxRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    setShowFullImage(false);
    setImageFailed(false);
  }, [project]);

  useEffect(() => {
    if (project && !wasOpenRef.current) {
      wasOpenRef.current = true;
      lastTriggerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(focusTimer);
    }

    if (!project && wasOpenRef.current) {
      wasOpenRef.current = false;
      const previousTrigger = lastTriggerRef.current;
      lastTriggerRef.current = null;
      if (previousTrigger && previousTrigger.isConnected) {
        previousTrigger.focus();
      }
    }

    return undefined;
  }, [project]);

  useEffect(() => {
    if (!showFullImage) return undefined;
    const timer = window.setTimeout(() => {
      lightboxCloseRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [showFullImage]);

  useEffect(() => {
    if (!project) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (showFullImage) {
          setShowFullImage(false);
          expandButtonRef.current?.focus();
        } else {
          onClose();
        }
        return;
      }

      if (event.key === "Tab") {
        const container = showFullImage ? lightboxRef.current : modalRef.current;
        if (!container) return;
        const focusable = Array.from(
          container.querySelectorAll(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !container.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.classList.add("modal-open");
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, project, showFullImage]);

  const handleCloseLightbox = () => {
    setShowFullImage(false);
    window.setTimeout(() => {
      expandButtonRef.current?.focus();
    }, 20);
  };

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          className="modal-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.article
            ref={modalRef}
            className="project-modal"
            data-lenis-prevent
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="modal-topbar">
              <div className="modal-meta-line">
                {projectNumber ? <span className="modal-number">{projectNumber}</span> : null}
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.type}</span>
              </div>

              <button
                ref={closeButtonRef}
                className="modal-close"
                type="button"
                onClick={onClose}
                aria-label="Close project details"
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>

            <h2 id="project-modal-title">{project.title}</h2>
            <p className="modal-lead">{project.summary}</p>

            {project.image && !imageFailed ? (
              <div className="modal-image-container">
                <div className="modal-window-bar">
                  <span className="modal-window-title">
                    {project.category} · {project.id}.app
                  </span>
                  <button
                    ref={expandButtonRef}
                    type="button"
                    className="modal-zoom-btn"
                    onClick={() => setShowFullImage(true)}
                  >
                    <FaExpand aria-hidden="true" />
                    <span>Full View</span>
                  </button>
                </div>
                <button
                  type="button"
                  className="modal-image-wrapper"
                  onClick={() => setShowFullImage(true)}
                  aria-label={`Open full resolution preview of ${project.title}`}
                >
                  <img
                    src={project.image}
                    alt={`${project.title} screenshot`}
                    referrerPolicy="no-referrer"
                    className="modal-project-img"
                    onError={() => setImageFailed(true)}
                  />
                  <span className="modal-image-overlay" aria-hidden="true">
                    Expand preview
                  </span>
                </button>
              </div>
            ) : null}

            <div className="modal-section">
              <h3>Overview</h3>
              <p>{project.description}</p>
              {project.outcome ? (
                <div className="modal-outcome-card">
                  <span className="modal-outcome-label">Key Outcome</span>
                  <p className="modal-outcome-note">{project.outcome}</p>
                </div>
              ) : null}
            </div>

            <div className="modal-section">
              <h3>Technologies</h3>
              <div className="badge-row">
                {project.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>

            <div className="modal-section">
              <h3>Verified Features</h3>
              <ul className="feature-list modal-features">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>

            {project.architecture?.length ? (
              <div className="modal-section">
                <h3>Architecture</h3>
                <div className="architecture-row modal-architecture">
                  {project.architecture.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="project-actions modal-links-row">
              <a
                className="button secondary"
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaGithub aria-hidden="true" />
                <span>GitHub Repository</span>
              </a>
              {project.demo ? (
                <a
                  className="button primary"
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Live Demo</span>
                  <FaExternalLinkAlt aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </motion.article>

          <AnimatePresence>
            {showFullImage && project.image && !imageFailed ? (
              <motion.div
                ref={lightboxRef}
                className="full-image-lightbox"
                data-lenis-prevent
                role="dialog"
                aria-modal="true"
                aria-label={`${project.title} full screenshot`}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleCloseLightbox();
                }}
              >
                <button
                  ref={lightboxCloseRef}
                  className="lightbox-close-btn"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleCloseLightbox();
                  }}
                  aria-label="Close full image view"
                >
                  <FaTimes aria-hidden="true" />
                </button>
                <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
                  <img
                    src={project.image}
                    alt={`${project.title} full resolution screenshot`}
                    referrerPolicy="no-referrer"
                    className="lightbox-img"
                  />
                  <span className="lightbox-caption">{project.title} — Full Screenshot</span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default ProjectModal;

