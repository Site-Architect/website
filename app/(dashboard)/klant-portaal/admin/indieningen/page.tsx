import Title from "@/components/dashboard/title";
import SubmissionsManage from "@/components/dashboard/submissions-manage";

export const dynamic = 'force-dynamic';

export default function IndienenBeherenPage() {
    return (
        <div className="space-y-4">
            <Title title="Indieningen Beheren" description="Bekijk alle ingediende projecten en submission logs." />
            <SubmissionsManage />
        </div>
    );
}
