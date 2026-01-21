import { getAllSubmittedProjects, getAllSubmissionLogs } from "@/app/actions/admin/submissions";
import CurrentSubmissionsTable from "./current-submissions-table";
import SubmissionLogsTable from "./submission-logs-table";

export default async function SubmissionsManage() {
    // Fetch both datasets
    const [submittedResult, logsResult] = await Promise.all([
        getAllSubmittedProjects(),
        getAllSubmissionLogs("all"),
    ]);

    const submittedProjects = submittedResult.success ? submittedResult.projects ?? [] : [];
    const allLogs = logsResult.success ? logsResult.logs ?? [] : [];

    return (
        <div className="space-y-8">
            {/* Section 1: Huidige Indieningen */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Huidige Indieningen</h2>
                        <p className="text-sm text-muted-foreground">
                            Projecten die momenteel ingediend zijn ({submittedProjects.length})
                        </p>
                    </div>
                </div>
                <CurrentSubmissionsTable projects={submittedProjects} />
            </section>

            {/* Section 2: Submission Logs */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Submission Logs</h2>
                        <p className="text-sm text-muted-foreground">
                            Alle indieningen en intrekkingen ({allLogs.length})
                        </p>
                    </div>
                </div>
                <SubmissionLogsTable logs={allLogs} />
            </section>
        </div>
    );
}
