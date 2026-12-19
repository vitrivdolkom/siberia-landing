"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Download,
  Menu,
  Moon,
  Star,
  Sun,
  X,
} from "lucide-react";
import { Brand, github, GitHub } from "./brand";
import { Artwork } from "./artwork";
import type { Metrics } from "@/lib/metrics";

function Navigation({ stars }: { stars: number }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <header
      className="topbar"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <a className="brand-link" href="#" onClick={() => setOpen(false)}>
        <Brand />
      </a>
      <nav data-open={open} id="navigation" onClick={() => setOpen(false)}>
        <a href="#projects">Projects</a>
        <Link href="/docs">Docs</Link>
        <a href="#about">Community</a>
        <a href="#faq">FAQ</a>
        <a href="https://reactuse.org/">
          ReactUse <ArrowUpRight size={14} />
        </a>
      </nav>
      <div className="actions">
        <a href={github} title="siberiacancode on GitHub" aria-label={`GitHub, ${stars} stars`}>
          <GitHub />
          <Star size={14} />
          {stars.toLocaleString("en-US")}
        </a>
        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="day" size={18} />
          <Moon className="night" size={17} />
        </button>
        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}

function Breakdown({ metrics }: { metrics: Metrics }) {
  return (
    <>
      <h3>GitHub stars</h3>
      <p>One count per repository · {metrics.github.date}</p>
      {Object.entries(metrics.github.stars).map(([repo, count]) => (
        <a key={repo} href={`${github}/${repo}/stargazers`}>
          {repo}
          <span>{count.toLocaleString("en-US")}</span>
        </a>
      ))}
      <h3>npm downloads</h3>
      <p>
        {metrics.npm.start} — {metrics.npm.end}
      </p>
      {Object.entries(metrics.npm.downloads)
        .sort((a, b) => b[1] - a[1])
        .map(([pkg, count]) => (
          <a key={pkg} href={`https://www.npmjs.com/package/${pkg}`}>
            {pkg}
            <span>{count.toLocaleString("en-US")}</span>
          </a>
        ))}
    </>
  );
}

export function Hero({ metrics }: { metrics: Metrics }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const total = (counts: Record<string, number>) =>
    Object.values(counts).reduce((sum, n) => sum + n, 0);
  const stars = total(metrics.github.stars);
  const stats = [
    { label: "GitHub stars", value: stars, Icon: Star },
    { label: "Weekly downloads", value: total(metrics.npm.downloads), Icon: Download },
    { label: "npm packages", value: Object.keys(metrics.npm.downloads).length, Icon: Box },
  ];
  return (
    <>
      <Navigation stars={stars} />
      <section className="hero" aria-label="Siberia Can Code">
        <Artwork />
        <div className="hero-copy">
          <h1>
            Siberia <em>Can</em> Code
          </h1>
          <p>
            An open-source ecosystem of TypeScript libraries
            <br className="wide-break" /> and developer tools for the modern web.
          </p>
          <div className="buttons">
            <a href="#projects" className="cta primary">
              Explore projects <ArrowDownRight size={17} />
            </a>
            <Link href="/docs" className="cta secondary">
              <BookOpen size={17} /> Read docs
            </Link>
          </div>
        </div>
        <button
          className="metrics"
          aria-haspopup="dialog"
          title="View statistics by repository and package"
          onClick={() => dialog.current?.showModal()}
        >
          {stats.map(({ label, value, Icon }) => (
            <span key={label}>
              <strong aria-label={value.toLocaleString("en-US")}>
                {Array.from(value.toLocaleString("en-US"), (digit, i) => (
                  <span
                    aria-hidden="true"
                    key={i}
                    style={{ animationDelay: `${0.32 + i * 0.05}s` }}
                  >
                    {digit}
                  </span>
                ))}
              </strong>
              <small>
                <Icon size={15} />
                {label}
              </small>
            </span>
          ))}
        </button>
        <dialog
          className="breakdown"
          aria-label="Ecosystem statistics"
          ref={dialog}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div>
            <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={20} />
            </button>
            <Breakdown metrics={metrics} />
          </div>
        </dialog>
      </section>
    </>
  );
}
