import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

if (typeof window !== "undefined") {
  // Prevents jumps when the mobile address bar shows or hides
  ScrollTrigger.config({ ignoreMobileResize: true });
}

// Wrap scroll-driven animations in gsap.matchMedia().add(MOTION_OK, ...) so they
// are skipped (and reverted) when the visitor prefers reduced motion.
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

// SplitText builds its pieces as <div>s, which aren't valid inside a heading or a paragraph
// (accessibility checkers take each one for a block of its own). These are <span>s instead,
// laid out in globals.css, because SplitText only lays out its <div>s.
const pieces = { tag: "span", linesClass: "split-line", wordsClass: "split-piece", charsClass: "split-piece" };

/** Splits text that still reads well in pieces (lines, words), or that assistive tech skips */
export const splitText = (target: gsap.DOMTarget, vars: Pick<SplitText.Vars, "type" | "mask">) =>
  SplitText.create(target, { ...pieces, ...vars, aria: "none" });

/**
 * Splits a heading into letters, masked by word. Assistive tech skips the letters and reads a
 * visually hidden copy: SplitText's own aria-label would leave the heading without content.
 * Reverting the split restores the heading, so the copy goes with it.
 */
export function splitHeading(heading: Element) {
  const copy = document.createElement("span");
  copy.className = "visually-hidden";
  copy.textContent = heading.textContent;
  const split = SplitText.create(heading, { ...pieces, type: "chars,words", mask: "words" });
  heading.removeAttribute("aria-label");
  heading.prepend(copy);
  return split;
}

export { gsap, ScrollTrigger, useGSAP };
