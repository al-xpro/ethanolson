"use client";

import { useRef } from "react";
import { AnimatedTextLines } from "@/components/ui/AnimatedTextLines";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";

const AnimatedHeaderSection = ({
  subTitle,
  title,
  text,
  textColor,
  withScrollTrigger = false,
  as: Heading = "h2",
  attrs,
}: {
  subTitle: string;
  title: string;
  text: string;
  textColor: string;
  withScrollTrigger?: boolean;
  as?: "h1" | "h2";
  /** Visual Editor attributes (lib/cms/editable.ts) */
  attrs?: Record<string, string>;
}) => {
  const contextRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const shouldSplitTitle = title.includes(" ");
  const titleParts = shouldSplitTitle ? title.split(" ") : [title];

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const tl = gsap.timeline({
        scrollTrigger: withScrollTrigger
          ? {
              trigger: contextRef.current,
            }
          : undefined,
      });
      tl.from(contextRef.current, {
        y: "50vh",
        duration: 1,
        ease: "circ.out",
      });
      tl.from(
        headerRef.current,
        {
          opacity: 0,
          y: "200",
          duration: 1,
          ease: "circ.out",
        },
        "<+0.2"
      );
      // The block starts hidden in CSS (intro-hidden): otherwise the server-rendered heading
      // shows in place until the page's JavaScript runs, then drops away and enters again.
      // The tweens above have just set where everything starts (the text lines too), so it
      // can show now.
      gsap.set(contextRef.current, { visibility: "visible" });
    });
  }, []);

  return (
    <div ref={contextRef} {...attrs} className="intro-hidden relative z-10 h-full pointer-events-none">
      <div style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}>
        <div
          ref={headerRef}
          className="pointer-events-auto select-text flex flex-col justify-center pt-10 sm:pt-12 md:pt-16 xl:pt-[2.5vw] gap-10 xl:gap-[1.5vw]"
        >
          <p
            className={`text-xs md:text-sm xl:text-[1vw] font-light tracking-[0.5rem] uppercase px-5 sm:px-10 xl:px-[1.5vw] ${textColor}`}
          >
            {subTitle}
          </p>
          <div className="px-5 sm:px-10 xl:px-[1.5vw]">
            <Heading
              className={`flex flex-col gap-4 text-5xl sm:text-7xl md:text-[min(8rem,12.5vw)] xl:text-[5vw] [@media(max-height:560px)]:text-6xl max-w-md uppercase md:gap-16 xl:gap-[1.5vw] md:block ${textColor}`}
            >
              {titleParts.map((part, index) => (
                <span key={index}>{part} </span>
              ))}
            </Heading>
          </div>
        </div>
      </div>

      <div className={`relative px-5 sm:px-10 xl:px-[1.5vw] pointer-events-auto ${textColor}`}>
        <div className="absolute inset-x-0 border-t-2 xl:border-t-[0.1vw]" />
        <div className="py-10 sm:py-12 md:py-16 xl:py-[3.5vw] text-start">
          <AnimatedTextLines
            text={text}
            className={`font-light text-white/80 value-text-responsive ${textColor}`}
          />
        </div>
      </div>
    </div>
  );
};

export default AnimatedHeaderSection;
