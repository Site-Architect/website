import ProfileCard from "@/components/dashboard/profile-card";
import Title from "@/components/dashboard/title";

export default function Profiel() {
    return (
        <div className="space-y-4">
            <Title title="Profiel" description="Hier kunt u uw profiel beheren." />
            <ProfileCard />
            
        </div>
    );
}