import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  FaArrowRight,
  FaCheck,
  FaCircleCheck,
  FaCircleExclamation,
  FaCopy,
  FaEnvelope,
  FaFileArrowDown,
  FaGithub,
  FaLinkedin,
  FaLocationDot,
  FaPaperPlane,
  FaPhone,
} from "react-icons/fa6";
import { profile, socials } from "../../data/portfolio";
import SectionHeader from "../ui/SectionHeader";
import { handleResumeDownload } from "../../utils/downloadResume";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(fieldName, value) {
  const trimmed = value.trim();
  if (fieldName === "name") {
    if (!trimmed || trimmed.length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
  } else if (fieldName === "email") {
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      return "Please enter a valid email address.";
    }
  } else if (fieldName === "subject") {
    if (!trimmed || trimmed.length < 3) {
      return "Please provide a short subject (at least 3 characters).";
    }
  } else if (fieldName === "message") {
    if (!trimmed || trimmed.length < 10) {
      return "Please enter a message (at least 10 characters).";
    }
  }
  return "";
}

function validateFields(values) {
  const errors = {};
  (["name", "email", "subject", "message"]).forEach((key) => {
    const error = validateField(key, values[key]);
    if (error) errors[key] = error;
  });
  return errors;
}

function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error | no_api_key
  const [statusMessage, setStatusMessage] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);

  const submittingRef = useRef(false);
  const copyTimerRef = useRef(null);
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const subjectInputRef = useRef(null);
  const messageInputRef = useRef(null);

  const shouldReduceMotion = Boolean(useReducedMotion());

  const githubUrl =
    socials.find((s) => s.label === "GitHub")?.href || `https://github.com/${profile.githubUser}`;
  const linkedinUrl =
    socials.find((s) => s.label === "LinkedIn")?.href ||
    "https://www.linkedin.com/in/praveenkumart18/";

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = profile.email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setEmailCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    if (touchedFields[name] || fieldErrors[name]) {
      const nextError = validateField(name, value);
      setFieldErrors((current) => {
        const next = { ...current };
        if (nextError) {
          next[name] = nextError;
        } else {
          delete next[name];
        }
        return next;
      });
    }

    if (status !== "idle" && status !== "loading") {
      setStatus("idle");
      setStatusMessage("");
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouchedFields((current) => ({ ...current, [name]: true }));
    const error = validateField(name, value);
    setFieldErrors((current) => {
      const next = { ...current };
      if (error) {
        next[name] = error;
      } else {
        delete next[name];
      }
      return next;
    });
  };

  const focusFirstInvalidField = (errors) => {
    const refMap = {
      name: nameInputRef,
      email: emailInputRef,
      subject: subjectInputRef,
      message: messageInputRef,
    };
    const firstKey = (["name", "email", "subject", "message"]).find((key) => errors[key]);
    if (firstKey) {
      refMap[firstKey]?.current?.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || status === "loading") return;

    const validationErrors = validateFields(formData);
    if (Object.keys(validationErrors).length > 0) {
      setTouchedFields({ name: true, email: true, subject: true, message: true });
      setFieldErrors(validationErrors);
      setStatus("idle");
      focusFirstInvalidField(validationErrors);
      return;
    }

    submittingRef.current = true;
    setFieldErrors({});
    setStatus("loading");
    setStatusMessage("");

    const accessKey = import.meta.env.VITE_WEB3_FORM_API;

    if (!accessKey || accessKey === "your_web3forms_key_here") {
      submittingRef.current = false;
      setStatus("no_api_key");
      setStatusMessage(
        "Direct API delivery is not configured yet (VITE_WEB3_FORM_API). Use the pre-filled email button below to send your message directly.",
      );
      return;
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          from_name: formData.name.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok && data?.success === true) {
        setFormData(initialForm);
        setTouchedFields({});
        setStatus("success");
        setStatusMessage("Message delivered successfully. I will get back to you soon.");
      } else {
        setStatus("error");
        setStatusMessage(
          data?.message || "Unable to submit right now. Please send via your email app below.",
        );
      }
    } catch {
      setStatus("error");
      setStatusMessage(
        "Network error while contacting the submission service. Please use the direct email link below.",
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const mailtoFallbackUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
    formData.subject.trim() || "Software Developer Opportunity",
  )}&body=${encodeURIComponent(
    `Hello Praveen,\n\nName: ${formData.name.trim() || "[Your Name]"}\nEmail: ${
      formData.email.trim() || "[Your Email]"
    }\n\nMessage:\n${formData.message.trim() || "[Your Message]"}`,
  )}`;

  const isLoading = status === "loading";

  return (
    <section id="contact" className="section-block contact-solutions-section">
      <div className="container">
        <div className={`moss-solutions-panel ${shouldReduceMotion ? "is-reduced-motion" : ""}`}>
          <div className="solutions-ambient-drift" aria-hidden="true" />

          <div className="solutions-panel-inner">
            <SectionHeader
              number="06"
              eyebrow="GET IN TOUCH"
              title="Have an Idea? Let's Build It Together."
              description="I'm always interested in learning, building new things and exploring opportunities to contribute to meaningful software projects."
            />

            <div className="solutions-grid">
              <div className="solutions-details-col">
                <div className="solutions-meta-strip">
                  <div className="solutions-status-line">
                    <span className="about-lime-mark" aria-hidden="true" />
                    <span>{profile.availability}</span>
                  </div>

                  <div className="solutions-location-line">
                    <FaLocationDot aria-hidden="true" />
                    <span>{profile.location}</span>
                  </div>
                </div>

                <h3 className="solutions-subhead">Direct Channels &amp; Resume</h3>
                <p className="solutions-copy">
                  Reach out directly for software developer internships, backend or full-stack roles,
                  or engineering collaborations.
                </p>

                <div className="solutions-channel-list">
                  <div className="solutions-channel-split">
                    <a
                      className="solutions-channel-row solutions-channel-main"
                      href={`mailto:${profile.email}`}
                    >
                      <div className="solutions-channel-icon" aria-hidden="true">
                        <FaEnvelope />
                      </div>
                      <div className="solutions-channel-text">
                        <span className="solutions-channel-label">Email</span>
                        <strong className="solutions-channel-value">{profile.email}</strong>
                      </div>
                      <FaArrowRight className="solutions-channel-arrow" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      className={`solutions-copy-btn ${emailCopied ? "is-copied" : ""}`}
                      onClick={handleCopyEmail}
                      aria-label={emailCopied ? "Email copied to clipboard" : `Copy ${profile.email}`}
                      title={emailCopied ? "Copied!" : "Copy email address"}
                    >
                      {emailCopied ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
                      <span>{emailCopied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  <a
                    className="solutions-channel-row"
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="solutions-channel-icon" aria-hidden="true">
                      <FaLinkedin />
                    </div>
                    <div className="solutions-channel-text">
                      <span className="solutions-channel-label">LinkedIn</span>
                      <strong className="solutions-channel-value">
                        linkedin.com/in/praveenkumart18
                      </strong>
                    </div>
                    <FaArrowRight className="solutions-channel-arrow" aria-hidden="true" />
                  </a>

                  <a
                    className="solutions-channel-row"
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="solutions-channel-icon" aria-hidden="true">
                      <FaGithub />
                    </div>
                    <div className="solutions-channel-text">
                      <span className="solutions-channel-label">GitHub</span>
                      <strong className="solutions-channel-value">
                        github.com/{profile.githubUser}
                      </strong>
                    </div>
                    <FaArrowRight className="solutions-channel-arrow" aria-hidden="true" />
                  </a>

                  <a
                    className="solutions-channel-row"
                    href={profile.resume}
                    download="resume.pdf"
                    onClick={(event) => handleResumeDownload(event, profile.resume, "resume.pdf")}
                  >
                    <div className="solutions-channel-icon" aria-hidden="true">
                      <FaFileArrowDown />
                    </div>
                    <div className="solutions-channel-text">
                      <span className="solutions-channel-label">Resume</span>
                      <strong className="solutions-channel-value">Download CV (PDF)</strong>
                    </div>
                    <FaArrowRight className="solutions-channel-arrow" aria-hidden="true" />
                  </a>

                  <a
                    className="solutions-channel-row"
                    href={`tel:${profile.phone.replaceAll(" ", "")}`}
                  >
                    <div className="solutions-channel-icon" aria-hidden="true">
                      <FaPhone />
                    </div>
                    <div className="solutions-channel-text">
                      <span className="solutions-channel-label">Phone</span>
                      <strong className="solutions-channel-value">{profile.phone}</strong>
                    </div>
                    <FaArrowRight className="solutions-channel-arrow" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="solutions-form-surface">
                <div className="solutions-form-head">
                  <span className="solutions-form-eyebrow">Direct Inquiry</span>
                  <span className="solutions-form-note">Fields marked * are required</span>
                </div>

                <form
                  className="solutions-form-col"
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={isLoading}
                >
                  <div className="solutions-form-grid">
                    <div className="solutions-field">
                      <label htmlFor="contact-name">Name *</label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={updateField}
                        onBlur={handleBlur}
                        readOnly={isLoading}
                        placeholder="Your full name"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? "error-name" : undefined}
                        autoComplete="name"
                      />
                      {fieldErrors.name ? (
                        <span id="error-name" className="field-error" role="alert">
                          {fieldErrors.name}
                        </span>
                      ) : null}
                    </div>

                    <div className="solutions-field">
                      <label htmlFor="contact-email">Email *</label>
                      <input
                        ref={emailInputRef}
                        id="contact-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={updateField}
                        onBlur={handleBlur}
                        readOnly={isLoading}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "error-email" : undefined}
                        autoComplete="email"
                      />
                      {fieldErrors.email ? (
                        <span id="error-email" className="field-error" role="alert">
                          {fieldErrors.email}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="solutions-field">
                    <label htmlFor="contact-subject">Subject *</label>
                    <input
                      ref={subjectInputRef}
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={updateField}
                      onBlur={handleBlur}
                      readOnly={isLoading}
                      placeholder="Opportunity, internship, or project inquiry"
                      aria-invalid={Boolean(fieldErrors.subject)}
                      aria-describedby={fieldErrors.subject ? "error-subject" : undefined}
                    />
                    {fieldErrors.subject ? (
                      <span id="error-subject" className="field-error" role="alert">
                        {fieldErrors.subject}
                      </span>
                    ) : null}
                  </div>

                  <div className="solutions-field">
                    <label htmlFor="contact-message">Message *</label>
                    <textarea
                      ref={messageInputRef}
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={updateField}
                      onBlur={handleBlur}
                      readOnly={isLoading}
                      placeholder="Share details about the role, team, or project we could build..."
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? "error-message" : undefined}
                    />
                    {fieldErrors.message ? (
                      <span id="error-message" className="field-error" role="alert">
                        {fieldErrors.message}
                      </span>
                    ) : null}
                  </div>

                  <div className="solutions-submit-row">
                    <button
                      className="solutions-submit-btn"
                      type="submit"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="submit-spinner" aria-hidden="true" />
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <span className="solutions-submit-square" aria-hidden="true">
                            <FaPaperPlane />
                          </span>
                        </>
                      )}
                    </button>
                  </div>

                  {status === "success" && (
                    <div className="solutions-feedback is-success" role="status" aria-live="polite">
                      <FaCircleCheck aria-hidden="true" />
                      <span>{statusMessage}</span>
                    </div>
                  )}

                  {(status === "error" || status === "no_api_key") && (
                    <div className="solutions-feedback is-warning" role="alert">
                      <div className="solutions-feedback-head">
                        <FaCircleExclamation aria-hidden="true" />
                        <span>{statusMessage}</span>
                      </div>
                      <a href={mailtoFallbackUrl} className="solutions-mailto-fallback">
                        <FaEnvelope aria-hidden="true" />
                        <span>Open Pre-Filled Email</span>
                        <FaArrowRight aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;

