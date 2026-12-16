import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollWordReveal({ text, className = "", as = "p" }) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const words = useMemo(() => text.split(" "), [text]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || shouldReduceMotion) return undefined;

    const isMobile = window.innerWidth < 768;
    const wordEls = container.querySelectorAll(".scroll-word-token");
    if (!wordEls.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        {
          opacity: 0.16,
          y: 8,
          filter: isMobile ? "none" : "blur(4px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: isMobile ? "none" : "blur(0px)",
          stagger: 0.035,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "filter,transform",
          scrollTrigger: {
            trigger: container,
            start: "top 86%",
            end: "bottom 58%",
            scrub: 0.45,
          },
        },
      );
    }, container);

    return () => ctx.revert();
  }, [shouldReduceMotion, words]);

  const Tag = as || "p";

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={containerRef} className={`scroll-word-reveal ${className}`.trim()}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="scroll-word-token"
          style={{ display: "inline-block", marginRight: "0.28em" }}
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
