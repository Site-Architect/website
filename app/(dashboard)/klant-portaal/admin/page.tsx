import Title from "@/components/dashboard/title";
import ClientManage from "@/components/dashboard/client-manage";

export default function AdminPage() {
    return (
        <div className="space-y-4">
            <Title title="Klant Beheren" description="Hier kunt u uw klanten beheren." />
            <ClientManage />
        </div>
    );
}