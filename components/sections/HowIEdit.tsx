"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { siteConfig } from "@/data/site-config";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};

// Minimal SVG icons for each card — no third-party dependency
function IconStory() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M3 4h16M3 8h12M3 12h14M3 16h8" stroke="#F5A623" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconPacing() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M2 16l4-6 4 3 4-8 4 5" stroke="#F5A623" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconMotion() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="4" stroke="#F5A623" strokeWidth="1.5"/>
      <path d="M11 2v3M11 17v3M2 11h3M17 11h3M4.93 4.93l2.12 2.12M14.95 14.95l2.12 2.12M4.93 17.07l2.12-2.12M14.95 7.05l2.12-2.12" stroke="#F5A623" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

const cardIcons = [IconStory, IconPacing, IconMotion];

export default function HowIEdit() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      id="approach"
      ref={ref}
      className="section-padding bg-surface border-y border-border"
      aria-label="How I edit — my approach"
    >
      <div className="container-narrow">
        <motion.div
          custom={0}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={fadeUp}
          className="mb-14"
        >
          <p className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4">
            Approach
          </p>
          <h2 className="font-display font-bold text-4xl text-text-primary leading-tight">
            How I edit.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {siteConfig.editingApproach.map((card, i) => {
            const Icon = cardIcons[i];
            return (
              <motion.article
                key={card.id}
                custom={i + 1}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
                variants={fadeUp}
                className="group rounded-lg border border-border bg-background p-7 hover:border-accent/40 transition-colors duration-500"
                aria-labelledby={`approach-title-${card.id}`}
              >
                {/* Number + icon row */}
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-body font-medium tracking-widest text-text-muted">
                    {card.label}
                  </span>
                  <div className="w-9 h-9 rounded border border-border bg-surface flex items-center justify-center group-hover:border-accent/40 transition-colors duration-300">
                    <Icon />
                  </div>
                </div>

                <h3
                  id={`approach-title-${card.id}`}
                  className="font-display font-semibold text-xl text-text-primary mb-3"
                >
                  {card.title}
                </h3>
                <p className="font-body text-sm text-text-secondary leading-relaxed">
                  {card.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
