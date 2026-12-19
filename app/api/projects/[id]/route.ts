import { projects, packageNames, repository } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export async function GET(_request: Request, { params }: RouteContext<"/api/projects/[id]">) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  if (!project) return Response.json({ error: "Unknown project" }, { status: 404 });
  return Response.json({
    name: project.name,
    package: packageNames(project)[0],
    repository: repository(project),
  });
}
