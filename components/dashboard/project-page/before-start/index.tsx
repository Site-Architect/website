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
                Geef ons een zo compleet mogelijk beeld van wat u wilt. Dat kan op meerdere manieren—hoe duidelijker, hoe sneller wij u een sterk voorstel kunnen doen.
            </p>
            <div className="rounded-lg border border-[var(--dashboard-card-border)] bg-muted/20 p-3 text-sm">
                <p className="font-medium">Wat gebeurt er na indienen?</p>
                <p className="text-muted-foreground">
                    Na uw indiening nemen we contact met u op met vervolgvraagstukken en een concreet voorstel (planning + indicatie). Indienen is vrijblijvend—u zit nergens aan vast.
                </p>
                <p className="text-muted-foreground mt-2">
                    Tip: hoe completer uw input, hoe sneller we kunnen schakelen (vaak dezelfde of volgende werkdag).
                </p>
            </div>
            <div className="rounded-lg border border-[var(--dashboard-card-border)] p-3">
                <p className="text-sm font-medium">Snelle checklist (1 minuut)</p>
                <ul className="mt-2 text-sm text-muted-foreground list-disc pl-5 space-y-1">
                    <li>Wat is het doel van de website (leads, verkoop, info, reservaties, …)?</li>
                    <li>Wie is uw doelgroep (B2B/B2C, regio, branche)?</li>
                    <li>3 voorbeelden van websites die u mooi vindt (links + wat u aanspreekt).</li>
                    <li>Must-haves (bv. contactformulier, CMS, meertalig, SEO, agenda/boekingen).</li>
                    <li>Deadline en (optioneel) budgetrange.</li>
                </ul>
            </div>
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