"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Command } from "cmdk";
import { useFetchSearch } from "fumadocs-core/search/client";
import {
  ArrowRight,
  ArrowUpRight,
  CircleDashed,
  Menu,
  Moon,
  Search,
  Star,
  Sun,
  X,
  LoaderCircle,
} from "lucide-react";
import { docsProject, packageNames, projectPath } from "@/lib/projects";
import { Brand, github, GitHub, Npm } from "../brand";

export type Group = { label: string; pages: { title: string; url: string }[] };

export function Sidebar({ groups, close }: { groups: Group[]; close?: () => void }) {
  const pathname = usePathname();
  const project = docsProject(pathname);
  // Keep the full Fetches reference in its own section of the docs.
  const sidebar =
    project.id === "fetches"
      ? groups
      : groups
          .filter((group) => group.label === "Packages" || group.label === "Tools")
          .map((group) =>
            group.label === "Packages"
              ? { ...group, pages: [{ title: "Fetches", url: "/docs" }, ...group.pages] }
              : group,
          );
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const rail = nav.current?.parentElement;
    const active = nav.current?.querySelector('[aria-current="page"]');
    if (!rail || !active) return;
    const { top, bottom } = active.getBoundingClientRect();
    const box = rail.getBoundingClientRect();
    if (top < box.top + 25 || bottom > box.bottom - 25)
      rail.scrollTop += top - box.top - box.height / 2;
  }, [pathname]);
  return (
    <nav ref={nav} className="docs-groups" aria-label="Documentation">
      {sidebar.map((group) => (
        <section key={group.label}>
          <h2>{group.label}</h2>
          {group.pages.map((page) => (
            <Link
              key={page.url}
              href={page.url}
              onClick={close}
              aria-current={page.url === pathname ? "page" : undefined}
            >
              {page.title}
            </Link>
          ))}
        </section>
      ))}
      <section>
        <h2>Resources</h2>
        <a href={github + "/" + projectPath(project)}>
          GitHub <ArrowUpRight />
        </a>
        <a href="https://reactuse.org/">
          ReactUse <ArrowUpRight />
        </a>
        <Link href="/#projects" onClick={close}>
          All projects <ArrowRight />
        </Link>
      </section>
    </nav>
  );
}

function Palette({ groups, close }: { groups: Group[]; close: () => void }) {
  const router = useRouter();
  const { search, onSearchChange, isLoading, data, error } = useFetchSearch({ delayMs: 100 });
  const term = search.trim().toLowerCase();
  const allPages = groups.flatMap((g) => g.pages);
  const matches = allPages.filter((p) => p.title.toLowerCase().includes(term));
  const records =
    data?.query === search
      ? data.items.flatMap((item) => (item.type === "table" ? item.rows : [item]))
      : [];
  // Prefer a matching heading over its parent page and repeated excerpts.
  const results = records.filter((r, i) => {
    if (matches.some((page) => page.url === r.url)) return false;
    if (r.type === "page" && records.some((child) => child.url.startsWith(r.url + "#")))
      return false;
    return records.findIndex((item) => item.url === r.url) === i;
  });
  function go(url: string) {
    close();
    router.push(url);
  }
  return (
    <Command label="Search documentation" shouldFilter={false} loop>
      <div className="docs-query">
        <Search size={16} />
        <Command.Input
          autoFocus
          placeholder="Search documentation..."
          value={search}
          onValueChange={onSearchChange}
        />
        {isLoading ? (
          <LoaderCircle className="animate-spin" size={15} />
        ) : (
          <button aria-label="Close search" onClick={close}>
            Esc
          </button>
        )}
      </div>
      <Command.List>
        <Command.Empty>
          {isLoading
            ? "Searching…"
            : error
              ? "Search is unavailable. Try a page title."
              : "No results found."}
        </Command.Empty>
        {groups.map((group) => {
          const pages = group.pages.filter((p) => matches.includes(p));
          return (
            pages.length > 0 && (
              <Command.Group key={group.label} heading={group.label}>
                {pages.map((page) => (
                  <Command.Item key={page.url} value={page.url} onSelect={() => go(page.url)}>
                    {page.title.startsWith("fetches.") ? <CircleDashed /> : <ArrowRight />}
                    {page.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )
          );
        })}
        {term && results.length > 0 && (
          <Command.Group heading="Search results">
            {results.map((r) => (
              <Command.Item key={r.id} value={r.id} onSelect={() => go(r.url)}>
                <ArrowRight />
                <span>
                  {r.type !== "page" && (
                    <small>{allPages.find((p) => p.url === r.url.split("#")[0])?.title}</small>
                  )}
                  {r.content
                    .replace(/\|[- |]+\|/g, " ")
                    .replace(/[|`]/g, " ")
                    .trim()}
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
      <div className="docs-query-help">
        <span>↑ ↓ Navigate</span>
        <span>↵ Open</span>
        <span>Esc Close</span>
      </div>
    </Command>
  );
}

function PackageLink() {
  const project = docsProject(usePathname());
  return (
    <a
      className="docs-npm"
      href={`https://www.npmjs.com/package/${packageNames(project)[0]}`}
      aria-label={`${project.name} on npm`}
    >
      <Npm />
    </a>
  );
}

export function DocsHeader({ groups, stars }: { groups: Group[]; stars: number }) {
  const search = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  function openSearch() {
    menu.current?.close();
    search.current?.showModal();
    setSearchOpen(true);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.code === "KeyK") {
        e.preventDefault();
        if (search.current?.open) search.current.close();
        else if (!document.querySelector("dialog[open]:not(.docs-mobile)")) openSearch();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <header className="docs-header">
        <button className="docs-burger" onClick={() => menu.current?.showModal()}>
          <Menu size={19} /> Menu
        </button>
        <Link className="docs-brand" href="/">
          <Brand />
        </Link>
        <nav aria-label="Site">
          <Link href="/docs">Docs</Link>
          <Link href="/docs/api">Fetches API</Link>
          <Link href="/#projects">Projects</Link>
        </nav>
        <button
          className="docs-search"
          aria-label="Search documentation"
          aria-haspopup="dialog"
          onClick={openSearch}
        >
          <Search size={15} />
          <span>Search docs...</span>
          <kbd>⌘ K</kbd>
        </button>
        <a
          className="docs-github"
          href={github + "/core"}
          aria-label={`Core on GitHub, ${stars} stars`}
        >
          <GitHub />
          <Star size={13} />
          {stars}
        </a>
        <Suspense fallback={null}>
          <PackageLink />
        </Suspense>
        <button
          className="docs-theme"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Moon size={17} />
          <Sun size={18} />
        </button>
      </header>
      <dialog
        ref={menu}
        className="docs-mobile"
        aria-label="Documentation menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) menu.current?.close();
        }}
      >
        <div>
          <div className="docs-drawer-head">
            <Link href="/" onClick={() => menu.current?.close()}>
              <Brand />
            </Link>
            <button aria-label="Close menu" onClick={() => menu.current?.close()}>
              <X size={20} />
            </button>
          </div>
          <Suspense fallback={null}>
            <Sidebar groups={groups} close={() => menu.current?.close()} />
          </Suspense>
        </div>
      </dialog>
      <dialog
        ref={search}
        className="docs-palette"
        aria-label="Search documentation"
        onClose={() => setSearchOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) search.current?.close();
        }}
      >
        {searchOpen && <Palette groups={groups} close={() => search.current?.close()} />}
      </dialog>
    </>
  );
}
