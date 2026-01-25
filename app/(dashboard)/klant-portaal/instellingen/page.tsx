import Title from "@/components/dashboard/title";
import Settings from "@/components/dashboard/settings";

export default function Instellingen() {
    return (
        <div className="space-y-4">
            <Title title="Instellingen" description="Hier kunt u uw instellingen beheren." />
            <Settings />
        </div>
    );
}