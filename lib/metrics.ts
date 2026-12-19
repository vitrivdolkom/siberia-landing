import { cacheLife } from "next/cache";
import snapshot from "./metrics.json";
import contributorSnapshot from "./contributors.json";
import { projects, packageNames, repository } from "./projects";

const repos = Array.from(new Set(projects.map(repository)));

type Counts = Record<string, number>;
export type Metrics = {
  github: { date: string; stars: Counts };
  npm: { start: string; end: string; downloads: Counts };
};

async function json(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

function checkCount(count: number) {
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid metric");
  return count;
}

async function github() {
  const entries = await Promise.all(
    repos.map(async (repo) => {
      const data = await json(`https://api.github.com/repos/siberiacancode/${repo}`);
      return [repo, checkCount(data.stargazers_count)] as const;
    }),
  );
  return { date: new Date().toISOString().slice(0, 10), stars: Object.fromEntries(entries) };
}

type Contributor = (typeof contributorSnapshot)[number];

async function repositoryContributors(repo: string) {
  const users: Contributor[] = [];
  for (let page = 1; ; page++) {
    const data = await json(
      `https://api.github.com/repos/siberiacancode/${repo}/contributors?per_page=100&page=${page}`,
    );
    for (const { type, id, login, contributions } of data) {
      if (type === "User") users.push({ id, login, commits: checkCount(contributions) });
    }
    if (data.length < 100) return users;
  }
}

export async function getContributors(): Promise<Contributor[]> {
  "use cache";
  cacheLife("days");
  const lists = await Promise.all(repos.map(repositoryContributors)).catch(() => null);
  if (!lists) return contributorSnapshot;

  // A single GitHub account can contribute to several projects.
  const people = new Map<number, Contributor>();
  for (const user of lists.flat()) {
    const previous = people.get(user.id);
    people.set(user.id, { ...user, commits: (previous?.commits ?? 0) + user.commits });
  }
  return Array.from(people.values()).sort((a, b) => b.commits - a.commits);
}

async function npm() {
  const names = new Set(projects.flatMap(packageNames));
  const results = await Promise.all(
    Array.from(names, async (name) => {
      const data = await json(`https://api.npmjs.org/downloads/point/last-week/${name}`);
      if (data.package !== name) throw new Error("Unexpected npm package");
      return { name, start: data.start, end: data.end, count: checkCount(data.downloads) };
    }),
  );
  const { start, end } = results[0];
  if (!start || !end || results.some((r) => start !== r.start || end !== r.end))
    throw new Error("Inconsistent npm reporting periods");
  return { start, end, downloads: Object.fromEntries(results.map((r) => [r.name, r.count])) };
}

// Keep each source's dated snapshot intact if throttled or offline.
export async function getMetrics(): Promise<Metrics> {
  "use cache";
  cacheLife("hours");
  const [repos, packages] = await Promise.all([
    github().catch(() => snapshot.github),
    npm().catch(() => snapshot.npm),
  ]);
  return { github: repos, npm: packages };
}
