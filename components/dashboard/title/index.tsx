import { Badge } from "@/components/ui/badge";

export default function Title({ title, description, badge }: { title: string, description?: string, badge?: { icon: React.ReactNode, text: string } }) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4">
                <h1 className="text-4xl font-semibold">{title}</h1>  
                {badge 
                ? <Badge variant="outline">Project ID: {badge.text.slice(0, 8)}...</Badge>
                : null}    
            </div>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
    );
}