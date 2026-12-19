"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import fetches from "@siberiacancode/fetches";
import { Check, ChevronDown, Copy, FileText, Send, SquareTerminal, X } from "lucide-react";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      aria-label={status || label || "Copy command"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus("Copied");
        } catch {
          setStatus("Copy failed");
        }
      }}
    >
      {status === "Copied" ? <Check /> : <Copy />}
      {label && <span>{status || label}</span>}
      {!label && status === "Copy failed" && <span>{status}</span>}
    </button>
  );
}

export function CopyPage({ markdown }: { markdown: string }) {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <div className="docs-copy">
        <CopyButton text={markdown} label="Copy Page" />
        <button
          title="View as Markdown"
          aria-label="View as Markdown"
          onClick={() => modal.current?.showModal()}
        >
          <FileText />
        </button>
      </div>
      <dialog
        className="docs-raw"
        ref={modal}
        aria-label="Page as Markdown"
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <div>
          <div className="docs-raw-actions">
            Markdown <CopyButton label="Copy Page" text={markdown} />
            <button aria-label="Close Markdown" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <pre>{markdown}</pre>
        </div>
      </dialog>
    </>
  );
}

const installCommands = {
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
  bun: "bun add",
};

export function Install({ name, dev }: { name: string; dev: boolean }) {
  const [manager, setManager] = useState<keyof typeof installCommands>("npm");
  const prefix = installCommands[manager] + (dev ? " -D" : "");
  const command = prefix + " " + name;
  return (
    <div className="docs-install not-prose">
      <div role="group" aria-label="Package manager">
        <SquareTerminal size={16} />
        {Object.keys(installCommands).map((key) => (
          <button
            key={key}
            aria-pressed={key === manager}
            onClick={() => setManager(key as keyof typeof installCommands)}
          >
            {key}
          </button>
        ))}
        <CopyButton text={command} />
      </div>
      <code>
        <span>{prefix}</span> {name}
      </code>
    </div>
  );
}

type Result = { data: Record<string, string>; status: number; elapsed: number };

export function Playground({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [project, setProject] = useState("fetches");
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState(false);
  const [request, setRequest] = useState(0);
  const path = "/api/projects/" + project;
  useEffect(() => {
    const controller = new AbortController();
    const start = performance.now();
    fetches
      .get<Record<string, string>>(path, { signal: controller.signal })
      .then(({ data, status }) => {
        if (!controller.signal.aborted)
          setResult({ data, status, elapsed: Math.round(performance.now() - start) });
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [path, request]);

  function send(id: string) {
    setError(false);
    setResult(undefined);
    setProject(id);
    setRequest((n) => n + 1);
  }
  return (
    <div className="playground not-prose" data-expanded={expanded}>
      <div className="playground-preview">
        <div className="request-box">
          <div className="request-line">
            <span>GET</span>
            <label>
              <select
                aria-label="Project endpoint"
                value={project}
                onChange={(e) => send(e.target.value)}
              >
                {["fetches", "reactuse", "apicraft", "webcam"].map((id) => (
                  <option key={id} value={id}>
                    /api/projects/{id}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <button onClick={() => send(project)} aria-label="Send request">
              <Send size={14} />
              <span>Send</span>
            </button>
          </div>
          <div className="request-result" aria-live="polite">
            {result ? (
              <div key={request} className="result-content">
                <div className="result-info">
                  <span>{result.status} OK</span> {result.elapsed} ms
                </div>
                <pre>
                  {"{\n"}
                  {Object.entries(result.data).map(([key, value], i, items) => (
                    <span key={key}>
                      {"  "}&quot;{key}&quot;: <b>&quot;{value}&quot;</b>
                      {i < items.length - 1 ? "," : ""}
                      {"\n"}
                    </span>
                  ))}
                  {"}"}
                </pre>
              </div>
            ) : (
              <span>{error ? "Request failed. Press Send to retry." : "Fetching project…"}</span>
            )}
          </div>
        </div>
      </div>
      <div className="playground-code" inert={!expanded}>
        {children}
      </div>
      <button
        className="playground-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Collapse" : "Expand"}
      </button>
    </div>
  );
}
