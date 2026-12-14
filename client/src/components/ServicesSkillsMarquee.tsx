"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/site";

const capabilityItems = [
  ...profile.services.map((service) => ({
    id: "service-" + service.number,
    label: service.title,
    category: "SERVICE",
    kind: "service" as const,
  })),
  ...skillGroups.flatMap((group) =>
    group.skills.map(([name]) => ({
      id: "skill-" + group.name + "-" + name,
      label: name,
      category: group.name.toUpperCase(),
      kind: "skill" as const,
    })),
  ),
].filter((item, index, all) =>
  all.findIndex((candidate) => candidate.label.toLowerCase() === item.label.toLowerCase()) === index,
);

function CapabilityItems({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      className={"capability-marquee-group" + (duplicate ? " is-duplicate" : "")}
      aria-hidden={duplicate || undefined}
      aria-label={duplicate ? undefined : "Services and technical skills"}
    >
      {capabilityItems.map((item) => (
        <li
          className="capability-marquee-item"
          data-kind={item.kind}
          key={item.id}
        >
          <span className="capability-marquee-category">{item.category}</span>
          <span className="capability-marquee-label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ServicesSkillsMarquee() {
  const [paused, setPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setPrefersReducedMotion(query.matches);
      setPaused(query.matches);
    };
    syncPreference();
    query.addEventListener("change", syncPreference);
    return () => query.removeEventListener("change", syncPreference);
  }, []);

  const motionPaused = paused || prefersReducedMotion;

  return (
    <section id="services" className="capability-marquee" aria-labelledby="capability-marquee-title">
      <div className="capability-marquee-heading">
        <p className="capability-marquee-title" id="capability-marquee-title">
          <span aria-hidden="true">✳</span> SERVICES <i>&amp;</i> SKILLS
        </p>
        <div className="capability-marquee-tools">
          <p className="capability-marquee-status">
            <span aria-hidden="true" />
            {capabilityItems.length} DISTINCT CAPABILITIES
          </p>
          <button
            className="capability-marquee-motion-control"
            type="button"
            aria-controls="capability-marquee-track"
            aria-label={prefersReducedMotion
              ? "Capability ticker is static because reduced motion is enabled"
              : motionPaused ? "Resume capabilities ticker" : "Pause capabilities ticker"}
            aria-pressed={motionPaused}
            disabled={prefersReducedMotion}
            onClick={() => setPaused((value) => !value)}
            title={prefersReducedMotion ? "Static mode" : motionPaused ? "Resume motion" : "Pause motion"}
          >
            {prefersReducedMotion
              ? <><Pause size={12} aria-hidden="true" /><span>STATIC</span></>
              : motionPaused
                ? <><Play size={12} aria-hidden="true" /><span>RESUME</span></>
                : <><Pause size={12} aria-hidden="true" /><span>PAUSE</span></>}
          </button>
        </div>
      </div>
      <div id="skills" className={"capability-marquee-window" + (motionPaused ? " is-paused" : "")} role="region" aria-label="Services and technical skills" tabIndex={motionPaused ? 0 : undefined}>
        <div id="capability-marquee-track" className={"capability-marquee-track" + (motionPaused ? " is-paused" : "")}>
          <CapabilityItems />
          <CapabilityItems duplicate />
        </div>
      </div>
    </section>
  );
}
