import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ScrollReveal.css";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollReveal({
  children,
  mode = "scrub",
  splitBy = "words",
  effect = "fade",
  stagger = 0.05,
  duration = 0.8,
  smoothing = 0,
  baseOpacity = 0.1,
  baseRotation = 0,
  baseOffset = 0,
  enableBlur = true,
  blurStrength = 4,
  highlightColor = "",
  containerClassName = "",
  textClassName = "",
}) {
  const headingRef = useRef(null);
  const text = useMemo(() => typeof children === "string" ? children : null, [children]);

  useEffect(() => {
    const root = headingRef.current;
    if (!root) return undefined;
    const pieces = Array.from(root.querySelectorAll("[data-scroll-piece]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { gsap.set(pieces, { clearProps: "all", opacity: 1 }); return undefined; }
    const from = {
      autoAlpha: baseOpacity,
      y: baseOffset + (effect === "rise" ? 18 : 0),
      rotateX: effect === "flip" ? 70 : 0,
      scale: effect === "scale" ? 0.78 : 1,
      filter: enableBlur ? `blur(${blurStrength}px)` : "blur(0px)",
    };
    const to = { autoAlpha: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)", ease: "none", stagger };
    const tween = gsap.fromTo(pieces, from, {
      ...to,
      scrollTrigger: {
        trigger: root,
        start: "top 86%",
        end: "bottom 42%",
        scrub: mode === "scrub" ? Math.max(0, smoothing) || true : false,
        toggleActions: mode === "enter" ? "play none none none" : undefined,
      },
      duration: mode === "enter" ? duration : undefined,
    });
    if (baseRotation) gsap.fromTo(root, { rotate: baseRotation, transformOrigin: "0% 50%" }, { rotate: 0, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom 45%", scrub: mode === "scrub" ? Math.max(0, smoothing) || true : false } });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.killTweensOf(root);
      gsap.set(pieces, { clearProps: "all" });
    };
  }, [baseOpacity, baseOffset, baseRotation, blurStrength, duration, effect, enableBlur, mode, smoothing, stagger, splitBy]);

  const parts = text ? (splitBy === "chars" ? Array.from(text) : text.split(/(\s+)/)) : null;
  return (
    <h2 ref={headingRef} className={`scroll-reveal ${containerClassName}`} data-split-by={splitBy} aria-label={text || undefined}>
      <span className={`scroll-reveal-text ${textClassName}`} aria-hidden={text ? "true" : undefined}>
        {parts ? parts.map((part, index) => part.trim() ? <span key={index} className="scroll-reveal-word" data-scroll-piece>{part}</span> : part) : children}
      </span>
    </h2>
  );
}
