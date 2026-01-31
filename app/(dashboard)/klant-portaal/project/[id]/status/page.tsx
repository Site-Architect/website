import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  projects,
  projectCollaborators,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getProjectPhasesForProjectPage } from "@/app/actions/project-phases";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/ui/rich-text";
import Title from "@/components/dashboard/title";
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
} from "lucide-react";
import type { Role } from "@/lib/db/schema";

export default async function ProjectStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.email) {
    redirect("/inloggen");
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) {
    return (
      <div className="space-y-6 max-w-5xl">
        <Title title="Project Status" description="Volg de voortgang van uw project door de verschillende fases" />
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5 shrink-0" />
              <p>Project niet gevonden</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwner = project.ownerId === session.user.id;
  const role = session.user.role as Role | undefined;
  const isAdminOrDeveloper = role === "admin" || role === "developer";

  if (!isOwner && !isAdminOrDeveloper) {
    const [collab] = await db
      .select()
      .from(projectCollaborators)
      .where(
        and(
          eq(projectCollaborators.projectId, id),
          eq(projectCollaborators.userEmail, session.user.email)
        )
      )
      .limit(1);

    if (!collab) {
      return (
        <div className="space-y-6 max-w-5xl">
          <Title title="Project Status" description="Volg de voortgang van uw project door de verschillende fases" />
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="size-5 shrink-0" />
                <p>Geen toegang</p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  const result = await getProjectPhasesForProjectPage(id);

  if (!result.success) {
    return (
      <div className="space-y-6 max-w-5xl">
        <Title title="Project Status" description="Volg de voortgang van uw project door de verschillende fases" />
        {!project.active && (
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="size-5 text-amber-600 dark:text-amber-500" />
                <CardTitle>Project nog niet geactiveerd</CardTitle>
              </div>
              <CardDescription>
                Dit project is nog niet geactiveerd door een beheerder. Zodra het project is geactiveerd, kunt u hier de voortgang van de verschillende fases volgen.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5 shrink-0" />
              <p>{result.error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const phases = result.phases ?? [];
  const activePhases = phases.filter((p) => p.status === "active");
  const completedPhases = [...phases]
    .filter((p) => p.status === "completed")
    .sort(
      (a, b) =>
        new Date(b.completedAt ?? b.updatedAt).getTime() -
        new Date(a.completedAt ?? a.updatedAt).getTime()
    );

  const activePhasesSorted = [...activePhases].sort((a, b) => a.order - b.order);
  const maxProgress = activePhasesSorted.length
    ? Math.max(...activePhasesSorted.map((p) => p.progress))
    : 0;
  const currentPhase = activePhasesSorted.find((p) => p.progress === maxProgress);
  const upcomingPhases = currentPhase
    ? activePhasesSorted.filter((p) => p.order > currentPhase.order)
    : activePhasesSorted;

  return (
    <div className="space-y-6 max-w-5xl">
      <Title
        title="Project Status"
        description="Volg de voortgang van uw project door de verschillende fases"
      />

      {!project.active && (
        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5 text-amber-600 dark:text-amber-500" />
              <CardTitle>Project nog niet geactiveerd</CardTitle>
            </div>
            <CardDescription>
              Dit project is nog niet geactiveerd door een beheerder. Zodra het project is geactiveerd, kunt u hier de voortgang van de verschillende fases volgen.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {project.active && (
        <>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Actieve Fases</h2>
            {activePhases.length === 0 ? (
              <Card>
                <CardContent>
                  <p className="text-muted-foreground">Er zijn momenteel geen actieve fases</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {currentPhase && (
                  <Card className="border-primary/50 ring-1 ring-primary/20">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="gap-1">
                          <Clock className="size-3" />
                          Huidige fase
                        </Badge>
                      </div>
                      <CardTitle>{currentPhase.name}</CardTitle>
                      {currentPhase.description && (
                        <RichText
                          html={currentPhase.description}
                          className="text-sm text-muted-foreground [&_a]:text-primary [&_a]:underline"
                        />
                      )}
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Progress value={currentPhase.progress} />
                      <p className="text-sm text-muted-foreground">{currentPhase.progress}%</p>
                    </CardContent>
                  </Card>
                )}
                {upcomingPhases.length > 0 && (
                  <>
                    <h3 className="text-lg font-medium">Komende fases</h3>
                    <div className="space-y-4">
                      {upcomingPhases.map((phase) => (
                        <Card key={phase.id}>
                          <CardHeader>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="gap-1">
                                <Circle className="size-3" />
                                Gepland
                              </Badge>
                            </div>
                            <CardTitle>{phase.name}</CardTitle>
                            {phase.description && (
                              <RichText
                                html={phase.description}
                                className="text-sm text-muted-foreground [&_a]:text-primary [&_a]:underline"
                              />
                            )}
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <Progress value={phase.progress} />
                            <p className="text-sm text-muted-foreground">{phase.progress}%</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Voltooide Fases</h2>
            {completedPhases.length === 0 ? (
              <Card>
                <CardContent>
                  <p className="text-muted-foreground">Nog geen voltooide fases</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {completedPhases.map((phase) => {
                  const completedDate = phase.completedAt ?? phase.updatedAt;
                  const d = completedDate ? new Date(completedDate) : null;
                  const completedDateLabel = d
                    ? `${d.toLocaleDateString("nl-NL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })} om ${d.toLocaleTimeString("nl-NL", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : null;
                  return (
                    <Card
                      key={phase.id}
                      className="opacity-90 bg-muted/30 border-green-200 dark:border-green-900/50"
                    >
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="gap-1 bg-green-500/10 text-green-700 border-green-300 dark:text-green-400 dark:border-green-700"
                          >
                            <CheckCircle2 className="size-3" />
                            Voltooid
                          </Badge>
                          {completedDateLabel && (
                            <span className="text-muted-foreground text-sm">
                              Voltooid op {completedDateLabel}
                            </span>
                          )}
                        </div>
                        <CardTitle>{phase.name}</CardTitle>
                        {phase.description && (
                          <RichText
                            html={phase.description}
                            className="text-sm text-muted-foreground [&_a]:text-primary [&_a]:underline"
                          />
                        )}
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <Progress value={100} />
                        <p className="text-sm text-muted-foreground">100%</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
