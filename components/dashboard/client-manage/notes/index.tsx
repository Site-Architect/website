import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Save } from "lucide-react";

export default function Notes() {
    return (
        <div className="p-4 rounded-lg border col-span-2">
            <h4 className="font-semibold mb-3">Notities</h4>
            <div className="space-y-3">
                <Textarea 
                    placeholder="Maak uw eerste notities van deze gebruiker..." 
                    className="min-h-[200px] resize-none"
                />
                <Button variant="default" className="w-full cursor-pointer">
                    <Save className="size-4 mr-2" />
                    Notities Opslaan
                </Button>
            </div>
        </div>
    );
}