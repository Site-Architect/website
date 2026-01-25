import Title from "@/components/dashboard/title";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getProjectRequests } from "@/app/actions/project-requests";
import ProjectRequestsList from "@/components/dashboard/admin/project-requests-list";

export default async function ProjectAanvragenPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/inloggen");
  }

  if (session.user.role !== "admin") {
    redirect("/klant-portaal");
  }

  const result = await getProjectRequests();
  const requests = result.success ? result.requests || [] : [];

  return (
    <div className="space-y-4">
      <Title
        title="Project Aanvragen"
        description="Bekijk en beheer alle project aanvragen van klanten."
      />
      {!result.success && result.error && (
        <div className="rounded-md border border-destructive bg-destructive/10 p-4 text-destructive">
          <p>{result.error}</p>
        </div>
      )}
      <ProjectRequestsList initialRequests={requests} />
    </div>
  );
}

