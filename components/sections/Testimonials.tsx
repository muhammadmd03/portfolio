"use client";

import { siteConfig } from "@/data/site-config";

// Returns null if testimonials array is empty — entire section is hidden
export default function Testimonials() {
  if (siteConfig.testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="section-padding"
      aria-label="Client testimonials"
    >
      <div className="container-narrow">
        <p className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4">
          Testimonials
        </p>
        <h2 className="font-display font-bold text-4xl text-text-primary leading-tight mb-14">
          What clients say.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {siteConfig.testimonials.map((t) => (
            <blockquote
              key={t.id}
              className="rounded-lg border border-border bg-surface p-6"
            >
              <p className="font-body text-base text-text-secondary leading-relaxed mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>
              <footer className="flex items-center gap-3">
                {t.avatar ? (
                  <img
                    src={t.avatar}
                    alt={`Portrait of ${t.name}`}
                    className="w-9 h-9 rounded-full border border-border object-cover"
                    width={36}
                    height={36}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full border border-border bg-surface-2 flex items-center justify-center" aria-hidden="true">
                    <span className="text-xs font-display font-bold text-text-muted">
                      {t.name[0]}
                    </span>
                  </div>
                )}
                <div>
                  <cite className="font-display font-semibold text-sm text-text-primary not-italic">
                    {t.name}
                  </cite>
                  <p className="text-xs font-body text-text-muted">{t.role}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
