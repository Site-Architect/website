import Link from "next/link";
import { Package, CalendarClock, LifeBuoy, ChartLine } from "lucide-react";
import Title from "../../title";
import ProjectPageHeaderRequest from "./request";
import { Button } from "@/components/ui/button";

export default function ProjectPageHeader({
    id,
    submitted,
    active,
}: {
    id: string;
    submitted: boolean;
    active: boolean;
}) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <Title badge={{
                icon: <Package />,
                text: id
            }} title="Project" description="Hier kunt u uw project beheren." />
            <div className="flex flex-wrap items-center gap-2 justify-end">
                <Button asChild variant="outline" size="sm">
                    <Link href={`/klant-portaal/project/${id}/status`}>
                        <ChartLine className="size-4" />
                        Status
                    </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                    <Link href={`/klant-portaal/project/${id}/support`}>
                        <LifeBuoy className="size-4" />
                        Support
                    </Link>
                </Button>
                <Button asChild variant="secondary" size="sm">
                    <Link href="/contact">
                        <CalendarClock className="size-4" />
                        Plan een vrijblijvend gesprek
                    </Link>
                </Button>
                <ProjectPageHeaderRequest projectId={id} submitted={submitted} active={active} />
            </div>
        </div>
    )
}