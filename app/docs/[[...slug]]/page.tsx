import Link from "next/link";
import { notFound } from "next/navigation";
import { findNeighbour } from "fumadocs-core/page-tree";
import { AnchorProvider, TOCItem } from "fumadocs-core/toc";
import { DocsBody } from "fumadocs-ui/page";
import components from "fumadocs-ui/mdx";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Braces,
  ExternalLink,
  Globe,
  Zap,
} from "lucide-react";
import { github } from "@/app/brand";
import { docsProject, packageNames, projectPath } from "@/lib/projects";
import { source } from "@/lib/source";
import { CopyPage, Install, Playground } from "../controls";

type Props = PageProps<"/docs/[[...slug]]">;

export function generateStaticParams() {
  return source.generateParams();
}

async function getPage(params: Props["params"]) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: Props) {
  const { data, url } = await getPage(params);
  const { name } = docsProject(url);
  return {
    title: data.title === name ? `${name} documentation` : `${name} — ${data.title}`,
    description: data.description,
  };
}

export default async function Page({ params }: Props) {
  const { data, url } = await getPage(params);
  const { previous, next } = findNeighbour(source.pageTree, url);
  const project = docsProject(url);
  const pkg = packageNames(project)[0];
  const dev = project.type === "Tools";
  const path = projectPath(project);
  const Content = data.body;
  const method = data.title.startsWith("fetches.") ? data.title.split(".")[1].toUpperCase() : null;
  const body = (await data.getText("processed"))
    .replaceAll(/<\/?Playground>\n*/g, "")
    .replaceAll("<Install />", "```bash\nnpm install " + (dev ? "-D " : "") + pkg + "\n```");
  const markdown = ["# " + data.title, data.description, body.trim()].join("\n\n");
  return (
    <AnchorProvider toc={data.toc} single>
      <main className="docs-article" id="nd-page">
        <div className="docs-title">
          <h1>{data.title}</h1>
          <div className="docs-actions">
            <CopyPage markdown={markdown} />
            {previous && (
              <Link aria-label={`Previous: ${previous.name}`} href={previous.url}>
                <ArrowLeft />
              </Link>
            )}
            {next && (
              <Link aria-label={`Next: ${next.name}`} href={next.url}>
                <ArrowRight />
              </Link>
            )}
          </div>
        </div>
        <p className="docs-description">{data.description}</p>
        <div className="docs-tags">
          {method ? (
            <span>
              <Globe />
              {method}
            </span>
          ) : (
            <span>
              <Box />
              {project.id}
            </span>
          )}
          <span>
            <Braces />
            {dev ? "devDependency" : "TypeScript"}
          </span>
          {(url === "/docs" || url === "/docs/api") && (
            <span>
              <Zap />
              live demo
            </span>
          )}
        </div>
        <DocsBody className="docs-content">
          <Content
            components={{
              ...components,
              Install: () => <Install name={pkg} dev={dev} />,
              Playground,
            }}
          />
        </DocsBody>
        <nav className="docs-pagination" aria-label="Adjacent pages">
          {previous && (
            <Link href={previous.url}>
              <ArrowLeft />
              {previous.url === "/docs" ? "Introduction" : previous.name}
            </Link>
          )}
          {next && (
            <Link href={next.url}>
              {next.name}
              <ArrowRight />
            </Link>
          )}
        </nav>
      </main>
      <aside className="docs-outline">
        <nav aria-label="On this page">
          <h2>On this page</h2>
          {data.toc.map((item) => (
            <TOCItem key={item.url} href={item.url}>
              {item.title}
            </TOCItem>
          ))}
          <hr />
          <a href={`${github}/${path.replace("/tree/", "/blob/")}/README.md`}>
            Readme <ExternalLink />
          </a>
          <a href={`${github}/${path}`}>
            Source <ExternalLink />
          </a>
          <a href="#docs-top">
            Back to top <ArrowUp />
          </a>
        </nav>
      </aside>
    </AnchorProvider>
  );
}
