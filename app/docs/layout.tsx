import { Suspense } from "react";
import { RootProvider } from "fumadocs-ui/provider/next";
import { source } from "@/lib/source";
import { getMetrics } from "@/lib/metrics";
import { DocsHeader, Sidebar, type Group } from "./navigation";
import "./docs.css";

function navigation() {
  const groups: Group[] = [];
  for (const node of source.pageTree.children) {
    if (node.type === "separator") groups.push({ label: String(node.name), pages: [] });
    if (node.type === "page") {
      if (!groups.length) groups.push({ label: "Documentation", pages: [] });
      groups[groups.length - 1].pages.push({
        title: node.url === "/docs" ? "Introduction" : String(node.name),
        url: node.url,
      });
    }
  }
  return groups;
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const groups = navigation();
  const metrics = await getMetrics();
  return (
    <RootProvider theme={{ enabled: false }} search={{ enabled: false }}>
      <div className="manual" id="docs-top">
        <DocsHeader groups={groups} stars={metrics.github.stars.core} />
        <div className="manual-grid">
          <aside className="docs-rail">
            <Suspense fallback={null}>
              <Sidebar groups={groups} />
            </Suspense>
          </aside>
          {children}
        </div>
      </div>
    </RootProvider>
  );
}
