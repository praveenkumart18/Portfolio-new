import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FaGraduationCap } from "react-icons/fa";
import { education, experience } from "../../constants/portfolio";
import SectionHeader from "../ui/SectionHeader";

const easeCustom = [0.22, 1, 0.36, 1];

// Verified technology/focus keywords explicitly named in each experience item
const verifiedExperienceTags = {
  "Web Developer — SK Research Group of Companies, Madurai": [
    "PHP",
    "MySQL",
    "WordPress",
    "Hostinger",
    "VS Code",
    "Adobe Photoshop",
    "Adobe Illustrator",
  ],
  "Web Developer Intern — SK Research Group of Companies, Madurai": [
    "PHP",
    "MySQL",
    "WordPress",
    "Hostinger",
    "VS Code",
  ],
  "Software Developer Intern — A N Enterprises, Chennai": ["React.js", "Node.js", "Express.js", "PostgreSQL", "REST APIs"],
  "MERN Stack Workshop": ["React", "Express APIs", "MongoDB Atlas", "REST APIs"],
  "Postman Student Expert": ["API Design", "Automated Testing", "API Mocking", "CI/CD"],
};

function Experience() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [allowScrollMotion, setAllowScrollMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(min-width: 769px)");
    const syncViewport = () => setAllowScrollMotion(mq.matches);
    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  const animateCards = allowScrollMotion && !shouldReduceMotion;

  return (
    <section id="experience" className="section-block alt-section">
      <div className="container">
        <SectionHeader
          number="05"
          eyebrow="EXPERIENCE & EDUCATION"
          title="Hands-On Engineering & Academic Foundation."
          description="Work experience, internships, API certification, hands-on engineering workshops, and formal computer science degrees shaping my software engineering practice."
        />

        {/* Part A — Experience Vertical Timeline */}
        <div className="exp-section-block">
          <div className="exp-subhead">
            <div className="exp-subhead-left">
              <span className="exp-subhead-index">01</span>
              <span className="exp-subhead-label">Work Experience, Internships &amp; Certifications</span>
            </div>
            <span className="exp-subhead-count">
              {String(experience.length).padStart(2, "0")} VERIFIED MILESTONES
            </span>
          </div>

          <ol className="exp-timeline" aria-label="Experience and certification timeline">
            {experience.map((item, index) => {
              const Icon = item.icon;
              const tags = verifiedExperienceTags[item.title] ?? [];
              const isCertification = item.category === "Certification" || item.category === "Full-Time";

              return (
                <motion.li
                  key={item.title}
                  className="exp-timeline-item"
                  initial={animateCards ? { y: 14 } : false}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.48,
                    delay: animateCards ? Math.min(index * 0.05, 0.2) : 0,
                    ease: easeCustom,
                  }}
                >
                  <div className="exp-timeline-rail" aria-hidden="true">
                    <span className={`exp-timeline-marker ${isCertification ? "is-certified" : ""}`}>
                      <Icon />
                    </span>
                  </div>

                  <article className="exp-card">
                    <div className="exp-card-top">
                      <div className="exp-card-badges">
                        <span className="exp-card-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`exp-category-tag ${isCertification ? "is-certified" : ""}`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <span className="exp-card-meta">{item.meta}</span>
                    </div>

                    <h3 className="exp-card-title">{item.title}</h3>
                    <p className="exp-card-details">{item.details}</p>

                    {tags.length ? (
                      <ul className="exp-tags" aria-label={`${item.title} focus areas`}>
                        {tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                </motion.li>
              );
            })}
          </ol>
        </div>

        {/* Part B — Academic Education Profile */}
        <div className="edu-section-block" aria-labelledby="education-heading">
          <div className="exp-subhead">
            <div className="exp-subhead-left">
              <span className="exp-subhead-index">02</span>
              <h3 id="education-heading" className="exp-subhead-label">
                Academic Education
              </h3>
            </div>
            <span className="exp-subhead-count">
              {String(education.length).padStart(2, "0")} DEGREES
            </span>
          </div>

          <div className="edu-grid">
            {education.map((item, index) => {
              const isPrimary = index === 0;
              return (
                <motion.article
                  key={item.degree}
                  className={`edu-card ${isPrimary ? "is-primary" : ""}`}
                  initial={animateCards ? { y: 14 } : false}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.48,
                    delay: animateCards ? index * 0.07 : 0,
                    ease: easeCustom,
                  }}
                >
                  <div className="edu-card-header">
                    <div className="edu-card-meta">
                      <span className="edu-period-badge">{item.period}</span>
                      <span className="edu-level-label">{item.level}</span>
                    </div>
                    <span className="edu-icon-box" aria-hidden="true">
                      <FaGraduationCap />
                    </span>
                  </div>

                  <div className="edu-card-body">
                    <h4 className="edu-degree">{item.degree}</h4>
                    <p className="edu-institution">{item.place}</p>
                    <p className="edu-detail">{item.detail}</p>
                  </div>

                  <div className="edu-card-footer">
                    <span className="edu-index-code">
                      ACADEMIC · {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="edu-status-text">{item.period}</span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Experience;

