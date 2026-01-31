import Link from "next/link";
import DescriptionSection from "./description-section";

export default function BeforeStart({
    id
}: {
    id: string;
}) {
    return (
        <div className="bg-[var(--dashboard-card)] rounded-lg border-[var(--dashboard-card-border)] p-4 space-y-4">
            <h2 className="text-2xl font-semibold">Voordat u begint</h2>
            <p className="text-sm text-muted-foreground">
                Voordat u begint met het indienen van een verzoek, is het van belang dat u een beeld voor ons heeft kunnen schetsen dit kan op meerdere manieren:
            </p>
            <div className="space-y-4">
                <div className="flex items-center gap-6">
                    <div className="size-10 min-w-10 bg-primary shadow-lg shadow-primary/20 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                        1
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">Omschrijving met tekst</h3>
                        <p className="text-sm text-muted-foreground">
                            Hieronder kunt u een omschrijving met tekst invullen en aanpassen, hier kunnen ook maximaal <span className="text-white bg-destructive rounded-sm px-2">20MB</span> aan bestanden worden geüpload.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="size-10 min-w-10 bg-primary shadow-lg shadow-primary/20 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                        2
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">Website Designer</h3>
                        <p className="text-sm text-muted-foreground">
                            Gebruik onze <Link href={`/klant-portaal/project/${id}/website-designer`} className="text-primary underline">website designer</Link> om een beeld te maken van uw website.
                        </p>
                    </div>
                </div>
            </div>

            {/* Beschrijving sectie met bestandsuploads */}
            <DescriptionSection projectId={id} />
        </div>
    )
}