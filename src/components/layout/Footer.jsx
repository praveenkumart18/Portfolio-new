import { motion, useReducedMotion } from "framer-motion";
import { FaArrowUp, FaEnvelope, FaFileArrowDown, FaGithub, FaLinkedin } from "react-icons/fa6";
import { navItems, profile, socials } from "../../constants/portfolio";
import { scrollToTarget } from "../../scroll/storyState";
import { scrollToId } from "../../utils/scroll";
import { handleResumeDownload } from "../../utils/downloadResume";

const easeCustom = [0.22, 1, 0.36, 1];

function Footer() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const currentYear = new Date().getFullYear();

  const handleSmoothNav = (event, href) => {
    event.preventDefault();
    scrollToId(href);
  };

  return (
    <motion.footer
      className="site-footer"
      initial={shouldReduceMotion ? false : { y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: easeCustom }}
    >
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a
              className="brand footer-brand"
              href="#home"
              onClick={(event) => handleSmoothNav(event, "#home")}
              aria-label="PK Praveen Kumar — Return to top"
            >
              <span>PK</span>
              <div className="footer-brand-titles">
                <strong>Praveen Kumar</strong>
                <small>{profile.role}</small>
              </div>
            </a>

            <p className="footer-summary">
              Software developer and MCA graduate focused on full-stack web applications,
              Node.js APIs, and dependable backend architecture.
            </p>

            <div className="footer-meta-line">
              <span className="about-lime-mark" aria-hidden="true" />
              <span>{profile.location}</span>
            </div>
          </div>

          <nav className="footer-col" aria-label="Footer navigation">
            <h3>Navigate</h3>
            <div className="footer-links">
              {navItems.map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="footer-nav-item"
                  onClick={(event) => handleSmoothNav(event, item.href)}
                >
                  <span className="footer-link-index">{String(index + 1).padStart(2, "0")}</span>
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </nav>

          <div className="footer-col">
            <h3>Connect</h3>
            <div className="footer-links">
              {socials.map((social) => {
                const Icon =
                  social.label === "GitHub"
                    ? FaGithub
                    : social.label === "LinkedIn"
                      ? FaLinkedin
                      : FaEnvelope;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="footer-social-item"
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    <span className="footer-social-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span>{social.label}</span>
                  </a>
                );
              })}
              <a
                href={profile.resume}
                className="footer-social-item"
                download="resume.pdf"
                onClick={(event) => handleResumeDownload(event, profile.resume, "resume.pdf")}
              >
                <span className="footer-social-icon" aria-hidden="true">
                  <FaFileArrowDown />
                </span>
                <span>Resume PDF</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-credit-group">
            <span>Designed &amp; Developed by Praveen Kumar.</span>
            <span className="footer-sep" aria-hidden="true">
              ·
            </span>
            <span>
              © {currentYear} {profile.name}
            </span>
          </div>

          <button
            type="button"
            className="footer-top-btn"
            onClick={() => scrollToTarget(0)}
            aria-label="Scroll back to top"
          >
            <span>Back to Top</span>
            <span className="footer-top-square" aria-hidden="true">
              <FaArrowUp />
            </span>
          </button>
        </div>
      </div>
    </motion.footer>
  );
}

export default Footer;

