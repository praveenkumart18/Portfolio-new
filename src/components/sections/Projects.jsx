import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import { filters, projects } from "../../constants/portfolio";
import ProjectModal from "../ui/ProjectModal";
import SectionHeader from "../ui/SectionHeader";

const easeCustom = [0.22, 1, 0.36, 1];

const filterDescriptions = {
  All: "Complete archive of full-stack platforms, real-time web applications, productivity tools, and browser games.",
  "Full Stack": "End-to-end MERN systems featuring role-based access, REST APIs, and database workflows.",
  "Chat Applications": "Low-latency real-time messaging built with WebSockets and persistent room state.",
  Productivity: "Workflow, task delegation, and daily focus tools designed for structured execution.",
  Games: "Interactive HTML5 Canvas arcade builds driven by animation loops and physics math.",
};

function toSlug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function LimeArrowGlyph() {
  return (
    <span className="showcase-lime-arrow" aria-hidden="true">
      <svg width="13" height="13" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M2.5 6H9.5M9.5 6L6.5 3M9.5 6L6.5 9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    </span>
  );
}

const ProjectShowcaseCard = forwardRef(function ProjectShowcaseCard(
  { project, displayIndex, projectNumber, isFeaturedHero, canTilt, animateEntrance, onSelect, reducedMotion },
  forwardedRef,
) {
  const cardRef = useRef(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const setRefs = useCallback(
    (node) => {
      cardRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  const handlePointerMove = (event) => {
    if (!canTilt || reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);

    const maxTilt = isFeaturedHero ? 4 : 6.5;
    const rotateY = ((px - 0.5) * maxTilt).toFixed(2);
    const rotateX = ((0.5 - py) * maxTilt).toFixed(2);

    el.style.setProperty("--rx", `${rotateX}deg`);
    el.style.setProperty("--ry", `${rotateY}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--gx", "50%");
    el.style.setProperty("--gy", "50%");
  };

  return (
    <motion.article
      ref={setRefs}
      layout={!reducedMotion}
      className={`showcase-card ${isFeaturedHero ? "is-featured-hero" : ""}`}
      initial={animateEntrance && !reducedMotion ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{
        duration: 0.36,
        delay: animateEntrance ? Math.min(displayIndex * 0.04, 0.2) : 0,
        ease: easeCustom,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="showcase-card-sheen" aria-hidden="true" />

      <button
        type="button"
        className="showcase-media-trigger"
        onClick={() => onSelect(project, projectNumber)}
        aria-label={`Inspect ${project.title} details`}
      >
        <div className="showcase-media">
          {!imageLoaded && !imageFailed && <div className="showcase-media-skeleton" />}
          {!imageFailed && project.image ? (
            <img
              src={project.image}
              alt={`${project.title} interface preview`}
              loading={isFeaturedHero || displayIndex < 3 ? "eager" : "lazy"}
              referrerPolicy="no-referrer"
              className={`showcase-media-img ${imageLoaded ? "is-loaded" : ""}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="showcase-media-fallback">
              <span>{projectNumber}</span>
              <strong>{project.title}</strong>
            </div>
          )}
          <div className="showcase-media-scrim" aria-hidden="true" />

          <div className="showcase-media-topbar">
            <span className="showcase-number">{projectNumber}</span>
            <span className="showcase-category">
              {isFeaturedHero ? `Featured · ${project.category}` : project.category}
            </span>
          </div>

          <span className="showcase-inspect-cue" aria-hidden="true">
            <span>Inspect Build</span>
            <LimeArrowGlyph />
          </span>
        </div>
      </button>

      <div className="showcase-body">
        <div className="showcase-head">
          <span className="showcase-type">{project.type}</span>
          <h3 className="showcase-title">
            <button
              type="button"
              className="showcase-title-btn"
              onClick={() => onSelect(project, projectNumber)}
            >
              {project.title}
            </button>
          </h3>
        </div>

        <p className="showcase-summary">{project.summary}</p>

        <ul className="showcase-stack" aria-label={`${project.title} technologies`}>
          {project.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>

        <div className="showcase-actions">
          <div
            className={`showcase-actions-primary ${project.demo ? "has-demo" : "is-single"}`}
          >
            <a
              className="showcase-btn showcase-btn-repo"
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} source code on GitHub`}
            >
              <FaGithub aria-hidden="true" />
              <span>GitHub</span>
            </a>

            {project.demo ? (
              <a
                className="showcase-btn showcase-btn-demo"
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} live demo`}
              >
                <span>Live Demo</span>
                <FaExternalLinkAlt aria-hidden="true" />
              </a>
            ) : null}
          </div>

          <button
            type="button"
            className="showcase-btn showcase-btn-details"
            onClick={() => onSelect(project, projectNumber)}
          >
            <span>View Details</span>
            <LimeArrowGlyph />
          </button>
        </div>
      </div>
    </motion.article>
  );
});

function Projects() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [hasFiltered, setHasFiltered] = useState(false);
  const [canTilt, setCanTilt] = useState(false);
  const [modalState, setModalState] = useState(null);
  const tabRefs = useRef([]);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 861px)");
    const updateTiltSupport = () => setCanTilt(mq.matches);
    updateTiltSupport();
    mq.addEventListener("change", updateTiltSupport);
    return () => mq.removeEventListener("change", updateTiltSupport);
  }, []);

  const projectNumberById = useMemo(() => {
    const map = new Map();
    projects.forEach((project, idx) => {
      map.set(project.id, String(idx + 1).padStart(2, "0"));
    });
    return map;
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { All: projects.length };
    filters.slice(1).forEach((filter) => {
      counts[filter] = projects.filter(
        (p) => p.category.toLowerCase() === filter.toLowerCase(),
      ).length;
    });
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    return projects.filter(
      (project) => project.category.toLowerCase() === activeFilter.toLowerCase(),
    );
  }, [activeFilter]);

  const handleFilterChange = (filter) => {
    if (filter === activeFilter) return;
    setHasFiltered(true);
    setActiveFilter(filter);
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % filters.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + filters.length) % filters.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = filters.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const targetFilter = filters[nextIndex];
    if (targetFilter) {
      handleFilterChange(targetFilter);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleSelectProject = useCallback((project, projectNumber) => {
    setModalState({ project, projectNumber });
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalState(null);
  }, []);

  const activeSlug = toSlug(activeFilter);

  return (
    <section id="projects" className="section-block">
      <div className="container">
        <SectionHeader
          number="04"
          eyebrow="SELECTED WORKS"
          title="Things I've Built."
          description="Projects built through experimentation, problem-solving and continuous learning."
        />

        <div className="tech-controls-row">
          <div className="tech-filter-bar" role="tablist" aria-label="Filter projects by category">
            {filters.map((filter, idx) => {
              const isActive = activeFilter === filter;
              const slug = toSlug(filter);
              return (
                <button
                  key={filter}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`projects-tab-${slug}`}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls="projects-showcase-panel"
                  className={`tech-filter-tab ${isActive ? "is-active" : ""}`}
                  onClick={() => handleFilterChange(filter)}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                >
                  <span>{filter}</span>
                  <span className="tech-filter-count">
                    {String(categoryCounts[filter] ?? 0).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="tech-category-context" aria-live="polite">
            <span className="tech-context-badge">
              {activeFilter} · {String(filteredProjects.length).padStart(2, "0")}{" "}
              {filteredProjects.length === 1 ? "PROJECT" : "PROJECTS"}
            </span>
            <p className="tech-context-copy">
              {filterDescriptions[activeFilter] ?? filterDescriptions.All}
            </p>
          </div>
        </div>

        <div
          id="projects-showcase-panel"
          role="tabpanel"
          aria-labelledby={`projects-tab-${activeSlug}`}
        >
          {filteredProjects.length ? (
            <div className="showcase-grid">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, index) => (
                  <ProjectShowcaseCard
                    key={project.id}
                    project={project}
                    displayIndex={index}
                    projectNumber={projectNumberById.get(project.id) ?? String(index + 1).padStart(2, "0")}
                    isFeaturedHero={activeFilter === "All" && project.id === "hostelhub"}
                    canTilt={canTilt}
                    animateEntrance={hasFiltered}
                    onSelect={handleSelectProject}
                    reducedMotion={shouldReduceMotion}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="empty-panel">No projects match this category yet.</div>
          )}
        </div>
      </div>

      <ProjectModal
        project={modalState?.project ?? null}
        projectNumber={modalState?.projectNumber ?? ""}
        onClose={handleCloseModal}
      />
    </section>
  );
}

export default Projects;

