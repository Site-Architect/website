export default function Title({ title, description }: { title: string, description?: string }) {
    return (
        <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
    );
}