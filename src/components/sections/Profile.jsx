import { motion, useReducedMotion } from "framer-motion";
import { FaArrowRight, FaGraduationCap } from "react-icons/fa6";
import { aboutPillars, education, profile, workingStyle } from "../../constants/portfolio";
import { scrollToId } from "../../utils/scroll";
import SectionHeader from "../ui/SectionHeader";

const easeCustom = [0.22, 1, 0.36, 1];

function Profile() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const primaryEducation = education[0];

  return (
    <section id="profile" className="section-block profile-section">
      <div className="container">
        <SectionHeader
          number="02"
          eyebrow="ABOUT ME"
          title="Curious Mind. Passionate Developer."
          description="I'm Praveen Kumar, a software developer and MCA graduate from Kongu Engineering College. I enjoy building web applications, developing backend systems, designing APIs and exploring technologies that solve real-world problems."
        />

        <div className="about-layout">
          <motion.article
            className="glass-card about-narrative-card"
            initial={shouldReduceMotion ? false : { y: 18 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: easeCustom }}
          >
            <div className="about-identity-line">
              <span className="about-lime-mark" aria-hidden="true" />
              <span>{profile.name}</span>
              <span className="about-identity-sep" aria-hidden="true">
                ·
              </span>
              <span>{profile.role}</span>
              <span className="about-identity-sep" aria-hidden="true">
                ·
              </span>
              <span>{profile.location}</span>
            </div>

            <h3 className="about-lead-heading">
              Practical full-stack systems shaped by clean APIs, structured data, and real user workflows.
            </h3>

            <p className="about-reveal-copy">
              My work bridges responsive React interfaces with dependable Node.js and Express.js backend services. Across projects like HostelHub, SwitchChat, and Employee Task Manager, I focus on clear role boundaries, JWT-secured endpoints, database modeling, and maintainable architecture.
            </p>

            <dl className="about-key-facts" aria-label="Professional highlights">
              <div className="about-fact-item">
                <dt>Degree</dt>
                <dd>{primaryEducation.degree}</dd>
              </div>
              <div className="about-fact-item">
                <dt>Institution</dt>
                <dd>{primaryEducation.place}</dd>
              </div>
              <div className="about-fact-item">
                <dt>Graduation</dt>
                <dd>{primaryEducation.period}</dd>
              </div>
            </dl>

            <div className="about-pillars-grid">
              {aboutPillars.map((pillar) => (
                <div className="about-pillar-cell" key={pillar.label}>
                  <div className="about-pillar-meta">
                    <span className="about-pillar-index">{pillar.index}</span>
                    <span>{pillar.label}</span>
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.description}</p>
                </div>
              ))}
            </div>
          </motion.article>

          <motion.aside
            className="glass-card about-education-card"
            initial={shouldReduceMotion ? false : { y: 18 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.06, ease: easeCustom }}
          >
            <div className="about-card-head">
              <div className="about-card-title-group">
                <span className="about-card-icon-box" aria-hidden="true">
                  <FaGraduationCap />
                </span>
                <h3>Education</h3>
              </div>
              <span className="about-card-sub">ACADEMIC RECORD</span>
            </div>

            <div className="about-education-list">
              {education.map((item, idx) => (
                <div
                  className={`about-education-entry ${idx === 0 ? "is-primary" : ""}`}
                  key={item.degree}
                >
                  <div className="about-edu-meta">
                    <span>{item.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.level}</span>
                  </div>
                  <h4>{item.degree}</h4>
                  <strong className="about-edu-place">{item.place}</strong>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="about-approach-strip">
              <div className="about-approach-header">
                <span className="about-approach-label">Development Workflow</span>
                <span className="about-approach-count">
                  {String(workingStyle.length).padStart(2, "0")} PRINCIPLES
                </span>
              </div>
              <ol className="about-workflow-steps">
                {workingStyle.map((step, index) => (
                  <li key={step}>
                    <span className="about-step-num">{String(index + 1).padStart(2, "0")}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <a
                href="#projects"
                className="about-evidence-link"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToId("#projects");
                }}
              >
                <span>View Implemented Systems</span>
                <FaArrowRight aria-hidden="true" />
              </a>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}

export default Profile;
