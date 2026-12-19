import { getContributors, getMetrics } from "@/lib/metrics";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Benefits, Community, FAQ } from "./sections";
import { Brand, github } from "./brand";
import { Catalog } from "./catalog";
import { Hero } from "./hero";
import "./landing.css";
import "./catalog.css";
import "./gallery.css";

export default async function Home() {
  const [metrics, contributors] = await Promise.all([getMetrics(), getContributors()]);
  return (
    <main className="landing">
      <Hero metrics={metrics} />
      <Catalog metrics={metrics} />
      <Community contributors={contributors} />
      <Benefits />
      <FAQ />
      <footer className="wrap bottom">
        <a href="#">
          <Brand />
        </a>
        <Link href="/docs">Documentation</Link>
        <a href="https://reactuse.org/">
          ReactUse <ArrowUpRight size={15} />
        </a>
        <a href={github}>
          GitHub <ArrowUpRight size={15} />
        </a>
        <a href="#" aria-label="Back to top">
          <ArrowUp size={18} />
        </a>
      </footer>
    </main>
  );
}
