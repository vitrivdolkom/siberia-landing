import Image from "next/image";
import { Check, FileCode2, MoreHorizontal } from "lucide-react";
import type { Project } from "@/lib/projects";

// Three miniature interfaces, each showing a different part of a project's workflow.
const files: Record<string, [string, string, string, string]> = {
  apicraft: ["api.yaml", "types.ts", "client.ts", "getUsers"],
  testids: ["schema.yaml", "ids.ts", "button.tsx", "TESTIDS"],
  tsconfig: ["base.json", "node.json", "react.json", "compilerOptions"],
  prettier: ["source.ts", "prettier", "formatted.ts", "format"],
  oxfmt: ["input.ts", "oxfmt", "output.ts", "format"],
};
const checks: Record<string, string[][]> = {
  fetches: [["GET", "/users", "200 OK"], ["POST", "/projects", "201 Created"], ["GET", "/projects/1", "200 OK"]],
  autotest: [["01", "Open login page", "Done"], ["02", "Enter email", "Done"], ["03", "Sign in", "Passed"]],
  eslint: [["TS", "index.ts", "Fixed"], ["TS", "utils.ts", "Passed"], ["TSX", "app.tsx", "Passed"]],
  stylelint: [["CSS", "base.css", "Sorted"], ["SCSS", "theme.scss", "Fixed"], ["CSS", "styles.css", "Passed"]],
  vitest: [["01", "api.test.ts", "12 ms"], ["02", "app.test.ts", "8 ms"], ["03", "ui.test.ts", "3 ms"]],
  lefthook: [["01", "pre-commit", "Passed"], ["02", "commit-msg", "Passed"], ["03", "pre-push", "Ready"]],
  playwright: [["01", "Chromium", "Passed"], ["02", "Firefox", "Passed"], ["03", "WebKit", "Passed"]],
};

function Sheets({ id }: { id: string }) {
  const [source, intermediate, output, symbol] = files[id];
  return <div className="art-sheets">
    {[source, intermediate, output].map((file) => (
      <div className="art-sheet" key={file}>
        <div><FileCode2 />{file}<MoreHorizontal /></div>
        <code>
          {id === "tsconfig" ? <>&#123;<br/> &nbsp; <b>&quot;{symbol}&quot;</b>: &#123;</> :
            id === "testids" ? <>&lt;<b>button</b><br/> &nbsp; data-testid=&#123;{symbol}</> :
            <><b>export const</b> {symbol} =<br /> &nbsp; {id === "apicraft" ? <>() =&gt; fetches.<b>get</b>(</> : <>(input) =&gt; &#123;</>}</>}
        </code>
        <i/><i/><i/>
      </div>
    ))}
  </div>;
}

function Rows({ id }: {id: string}) {
  return <div className="art-rows">
    {checks[id].map(([tag, name, value]) => (
      <div className="art-row" key={name}>
        <b>{tag}</b><span>{name}</span><small><Check />{value}</small>
      </div>
    ))}
  </div>;
}

function Plates({ id }: {id: string}) {
  return <div className="art-plates">
    <i/>
    <div><Image src={`/projects/${id}.webp`} alt="" width={76} height={76} unoptimized /></div>
    <i/>
  </div>;
}

export function ProjectArt({project}: {project:Project}) {
  const {id} = project;
  return <div className="project-art" aria-hidden="true">
    {files[id] ? <Sheets id={id} /> : checks[id] ? <Rows id={id} /> : <Plates id={id} />}
  </div>;
}
