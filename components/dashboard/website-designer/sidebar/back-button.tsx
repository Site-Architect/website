import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function BackButton({ url }: { url: string }) {
    return (
        <Button asChild className="w-full bg-primary-foreground/20 hover:bg-primary-foreground/30">
            <Link href={url}>
                <ArrowLeft />
                Terug
            </Link>
        </Button>
    )
}