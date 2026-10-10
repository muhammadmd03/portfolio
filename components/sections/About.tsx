"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/data/site-config";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      ref={ref}
      className="section-padding"
      aria-label="About Muhammad"
    >
      <div className="container-narrow">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Text content */}
          <div>
            <motion.p
              custom={0}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
              className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4"
            >
              About
            </motion.p>
            <motion.h2
              custom={1}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
              className="font-display font-bold text-4xl text-text-primary leading-tight mb-8"
            >
              Two years in.
              <br />
              <span className="text-text-secondary">Obsessed with story and pacing.</span>
            </motion.h2>

            <motion.p
              custom={2}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
              className="font-body text-base text-text-secondary leading-relaxed mb-8"
            >
              {siteConfig.bio}
            </motion.p>

            {/* Works best with */}
            <motion.div
              custom={3}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
            >
              <p className="text-sm font-body font-medium text-text-primary mb-4">
                Works best with
              </p>
              <ul className="space-y-3" role="list">
                {siteConfig.worksWellWith.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-body text-text-secondary">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* 3D Volumetric Clay Avatar Illustration */}
          <motion.div
            custom={1}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={fadeUp}
            className="relative flex items-center justify-center lg:justify-end"
          >
            {/* Multi-layered warm ambient 3D glow behind avatar */}
            <div
              className="absolute w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] lg:w-[500px] lg:h-[500px] rounded-full pointer-events-none -z-10"
              style={{
                background:
                  "radial-gradient(circle, rgba(245,166,35,0.28) 0%, rgba(245,166,35,0.12) 45%, rgba(245,166,35,0.02) 70%, transparent 85%)",
                filter: "blur(55px)",
                top: "12%",
                left: "50%",
                transform: "translateX(-50%)",
              }}
              aria-hidden="true"
            />
            <div
              className="absolute w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full pointer-events-none -z-10"
              style={{
                background:
                  "radial-gradient(circle, rgba(245,166,35,0.35) 0%, rgba(245,166,35,0.12) 55%, transparent 75%)",
                filter: "blur(35px)",
                top: "18%",
                left: "50%",
                transform: "translateX(-50%)",
              }}
              aria-hidden="true"
            />

            {/* Floating 3D clay character illustration */}
            <motion.div
              animate={shouldReduceMotion ? {} : { y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[460px] xl:max-w-[480px] flex justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/avatar.png"
                alt="Muhammad — Volumetric 3D clay illustration"
                className="w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_24px_48px_rgba(245,166,35,0.22)] [mask-image:linear-gradient(to_bottom,black_75%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_75%,transparent_100%)]"
                width={480}
                height={480}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
