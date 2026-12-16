import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { skillGroups, technologyCards } from "../../constants/portfolio";
import SectionHeader from "../ui/SectionHeader";

const easeCustom = [0.22, 1, 0.36, 1];

function TechGlassCard({ item, index, canTilt, animateEntrance, reducedMotion }) {
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    if (!canTilt || reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);

    const rotateY = ((px - 0.5) * 7.5).toFixed(2);
    const rotateX = ((0.5 - py) * 7.5).toFixed(2);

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

  const Icon = item.icon;

  return (
    <motion.article
      ref={cardRef}
      className="tech-glass-card"
      initial={animateEntrance && !reducedMotion ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.34,
        delay: animateEntrance ? Math.min(index * 0.025, 0.18) : 0,
        ease: easeCustom,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="tech-card-refraction" aria-hidden="true" />
      <div className="tech-card-top">
        <div className="tech-card-icon" aria-hidden="true">
          <Icon />
        </div>
        <div className="tech-card-meta">
          <span className="tech-card-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="tech-card-category">{item.category}</span>
        </div>
      </div>

      <h3 className="tech-card-name">{item.name}</h3>
      <p className="tech-card-desc">{item.description}</p>
    </motion.article>
  );
}

function Skills() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [hasFiltered, setHasFiltered] = useState(false);
  const [canTilt, setCanTilt] = useState(false);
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

  const categories = useMemo(
    () => [
      {
        id: "all",
        label: "All",
        count: technologyCards.length,
        description:
          "Verified technologies and backend concepts across frontend, server, database, tooling, and security layers.",
      },
      ...skillGroups.map((group) => ({
        id: group.categoryId,
        label: group.title,
        count: group.skills.length,
        description: group.description,
      })),
    ],
    [],
  );

  const activeCategoryObj = useMemo(
    () => categories.find((cat) => cat.id === activeCategory) ?? categories[0],
    [activeCategory, categories],
  );

  const visibleCards = useMemo(() => {
    if (activeCategory === "all") return technologyCards;
    return technologyCards.filter((card) => card.categoryId === activeCategory);
  }, [activeCategory]);

  const handleCategoryChange = (categoryId) => {
    if (categoryId === activeCategory) return;
    setHasFiltered(true);
    setActiveCategory(categoryId);
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % categories.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + categories.length) % categories.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = categories.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const targetCategory = categories[nextIndex];
    if (targetCategory) {
      handleCategoryChange(targetCategory.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section id="skills" className="section-block alt-section">
      <div className="container">
        <SectionHeader
          number="03"
          eyebrow="TECHNOLOGY ECOSYSTEM"
          title="Technologies I Work With."
          description="Core frontend, backend, database, developer tooling, and API security technologies used across full-stack production builds."
        />

        <div className="tech-controls-row">
          <div className="tech-filter-bar" role="tablist" aria-label="Filter technologies by category">
            {categories.map((cat, idx) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`skills-tab-${cat.id}`}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls="skills-ecosystem-panel"
                  className={`tech-filter-tab ${isActive ? "is-active" : ""}`}
                  onClick={() => handleCategoryChange(cat.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                >
                  <span>{cat.label}</span>
                  <span className="tech-filter-count">{String(cat.count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          <div className="tech-category-context" aria-live="polite">
            <span className="tech-context-badge">
              {activeCategoryObj.label} · {String(visibleCards.length).padStart(2, "0")} ITEMS
            </span>
            <p className="tech-context-copy">{activeCategoryObj.description}</p>
          </div>
        </div>

        <div
          id="skills-ecosystem-panel"
          role="tabpanel"
          aria-labelledby={`skills-tab-${activeCategory}`}
          key={activeCategory}
          className="tech-cards-grid"
        >
          {visibleCards.map((item, index) => (
            <TechGlassCard
              key={`${item.categoryId}-${item.name}`}
              item={item}
              index={index}
              canTilt={canTilt}
              animateEntrance={hasFiltered}
              reducedMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
