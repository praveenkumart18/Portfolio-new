import { motion, useReducedMotion } from "framer-motion";

const headerReveal = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
  },
};

function SectionHeader({ number, eyebrow, title, description }) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      className="section-header"
      variants={headerReveal}
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      <div className="section-label">
        <span>{number}</span>
        <strong>{eyebrow}</strong>
      </div>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
    </motion.div>
  );
}

export default SectionHeader;
