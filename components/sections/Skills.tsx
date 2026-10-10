"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/data/site-config";

// ─── Animated count-up hook ────────────────────────────────────────────────
function useCountUp(target: number, duration: number, start: boolean): number {
  const [value, setValue] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!start) return;
    if (shouldReduceMotion) {
      setValue(target);
      return;
    }

    const startTime = performance.now();
    let raf: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration, shouldReduceMotion]);

  return value;
}

// ─── Single skill bar ─────────────────────────────────────────────────────────
interface SkillBarProps {
  name: string;
  level: number;
  index: number;
  inView: boolean;
}

function SkillBar({ name, level, index, inView }: SkillBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const displayed = useCountUp(level, 1, inView);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        delay: index * 0.1,
        duration: 0.55,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="space-y-2"
    >
      {/* Label row */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-body text-text-primary">{name}</span>
        <span
          className="text-sm font-display font-semibold text-accent tabular-nums w-8 text-right"
          aria-hidden="true"
        >
          {displayed}%
        </span>
      </div>

      {/* Track + fill */}
      <div
        className="relative h-1.5 rounded-full bg-surface-2 overflow-hidden"
        role="progressbar"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${name}: ${level}%`}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-accent"
          initial={{ width: 0 }}
          animate={inView ? { width: `${level}%` } : { width: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  delay: index * 0.1 + 0.1,
                  duration: 1,
                  ease: [0.16, 1, 0.3, 1],
                }
          }
        />
      </div>
    </motion.div>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────────
export default function Skills() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      id="skills"
      ref={ref}
      className="section-padding bg-surface border-y border-border"
      aria-label="Skills and tools"
    >
      <div className="container-narrow">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14"
        >
          <p className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4">
            Skills
          </p>
          <h2 className="font-display font-bold text-4xl text-text-primary leading-tight">
            Tools I work in every day.
          </h2>
        </motion.div>

        {/* Progress bars */}
        <div className="max-w-2xl space-y-6 mb-12">
          {siteConfig.skills.map((skill, i) => (
            <SkillBar
              key={skill.name}
              name={skill.name}
              level={skill.level}
              index={i}
              inView={inView}
            />
          ))}
        </div>

        {/* Capability tags */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <p className="text-xs font-body font-medium tracking-widest uppercase text-text-muted mb-4">
            Specialisations
          </p>
          <div className="flex flex-wrap gap-2" role="list" aria-label="Capability tags">
            {siteConfig.capabilityTags.map((tag) => (
              <span
                key={tag}
                role="listitem"
                className="text-xs font-body px-3 py-1.5 rounded border border-border text-text-secondary hover:border-accent/30 hover:text-text-primary transition-colors duration-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
