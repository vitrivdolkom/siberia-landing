import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GitCommitHorizontal, Plus, Users } from "lucide-react";
import type { getContributors } from "@/lib/metrics";
import { github, GitHub } from "./brand";

type CommunityProps = { contributors: Awaited<ReturnType<typeof getContributors>> };

export function Community({ contributors }: CommunityProps) {
  const commits = contributors.reduce((sum, user) => sum + user.commits, 0);
  return (
    <section id="about" className="wrap about" aria-labelledby="community-title">
      <div>
        <h2 id="community-title">
          Better <em>together.</em>
        </h2>
        <p>
          Thanks to everyone who builds Siberia Can Code on GitHub. Want to join in? Report a bug,
          improve an example or open a pull request for a package you use.
        </p>
        <a
          className="cta primary"
          href="https://github.com/search?q=org%3Asiberiacancode+is%3Aopen+is%3Aissue&type=issues"
        >
          <GitHub /> Browse open issues <ArrowUpRight size={16} />
        </a>
      </div>
      <div>
        <div className="community-stats">
          <span>
            <Users size={18} /> <strong>{contributors.length}</strong> contributors
          </span>
          <span>
            <GitCommitHorizontal size={20} /> <strong>{commits.toLocaleString("en-US")}</strong>{" "}
            commits
          </span>
        </div>
        <a className="sr-only focus:not-sr-only" href="#benefits">
          Skip contributor profiles
        </a>
        <ul className="contributors">
          {contributors.map(({ id, login, commits }) => {
            const label = `@${login} · ${commits.toLocaleString("en-US")} ${commits === 1 ? "commit" : "commits"}`;
            return (
              <li key={id}>
                <a href={`https://github.com/${login}`} aria-label={label}>
                  <Image
                    src={`https://avatars.githubusercontent.com/u/${id}?s=112`}
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                  />
                  <span aria-hidden="true">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const benefits = [
  {
    title: "Keep up with API changes",
    text: "Generate typed requests from OpenAPI with Apicraft. When the schema changes, regenerate the client and keep your Fetches authentication settings.",
    href: "/docs/apicraft",
    link: "Generate a client",
  },
  {
    title: "Catch broken selectors",
    text: "Use the same generated test IDs in your components and Playwright tests. Rename a selector and TypeScript shows you where to update it.",
    href: "/docs/testids",
    link: "Set up test IDs",
  },
  {
    title: "Reuse your team’s setup",
    text: "Share TypeScript, ESLint and Prettier settings across repositories. Each project can override the defaults it needs to change.",
    href: "/docs/tsconfig",
    link: "Explore presets",
  },
];

function Illustration({ index }: { index: number }) {
  return (
    <svg
      className="benefit-art"
      viewBox="0 0 160 104"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 17 }, (_, i) => {
        if (index === 0) {
          return (
            <path
              key={i}
              d={`M5 ${44 + i * 3} C62 ${46 + i * 3}, 91 ${-44 + i * 5}, 155 ${50 + i * 2}`}
            />
          );
        }
        if (index === 1) {
          return (
            <ellipse
              key={i}
              cx={43 + i * 4.6}
              cy="52"
              rx="24"
              ry="45"
              transform={`rotate(${i * 7.5 - 60} ${43 + i * 4.6} 52)`}
            />
          );
        }
        return <path key={i} d="M80 4 151 32 80 60 9 32Z" transform={`translate(0 ${i * 2.5})`} />;
      })}
    </svg>
  );
}

export function Benefits() {
  return (
    <section className="wrap benefits" id="benefits" aria-labelledby="benefits-title">
      <h2 id="benefits-title">
        Why <em>Siberia?</em>
      </h2>
      <div className="benefit-list">
        {benefits.map(({ title, text, href, link }, index) => (
          <article key={href}>
            <Illustration index={index} />
            <h3>{title}</h3>
            <p>{text}</p>
            <Link href={href}>
              {link} <ArrowUpRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

const questions = [
  {
    question: "Can I use just one package?",
    answer: (
      <>
        Yes. Each project has its own install command. Pick a package in the{" "}
        <a href="#projects">project catalog</a> and copy its npm command.
      </>
    ),
  },
  {
    question: "Do I need React?",
    answer: (
      <>
        Only for React-specific packages like ReactUse. Fetches and Apicraft work independently of
        your UI framework. Webcam and Google reCAPTCHA also offer core packages for plain
        JavaScript.
      </>
    ),
  },
  {
    question: "Can I use Fetches without an OpenAPI spec?",
    answer: (
      <>
        Yes. Follow the <Link href="/docs/installation">installation guide</Link> to make your first
        request with a URL. If you add a schema later, Apicraft can generate the requests for you.
      </>
    ),
  },
  {
    question: "Can I keep my existing TypeScript configuration?",
    answer: (
      <>
        Yes. Extend the <Link href="/docs/tsconfig">preset</Link> for React, Node.js or your bundler
        in your existing tsconfig.json. Your local compiler options take precedence.
      </>
    ),
  },
  {
    question: "Where should I report a bug?",
    answer: (
      <>
        Open the GitHub repository linked from the project card and check its issues first. If the
        bug is new, include the package version, a minimal reproduction and what you expected to
        happen. For shared tools, use <a href={`${github}/core/issues`}>core issues</a>.
      </>
    ),
  },
];

export function FAQ() {
  return (
    <section id="faq" className="wrap faq" aria-labelledby="faq-title">
      <h2 id="faq-title">FAQ</h2>
      <div>
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>
              {question}
              <Plus size={22} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
