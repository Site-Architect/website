"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { IconLoader2, IconPlus, IconTrash, IconSend } from "@tabler/icons-react";
import {
  newsletterPresets,
  type NewsletterIssueContent,
  type NewsletterPreset,
} from "@/lib/newsletter/presets";

type Article = {
  title: string;
  description: string;
  link?: string;
};

type NewsletterContent = NewsletterIssueContent & {
  cta: {
    text: string;
    link: string;
  };
};

const initialContent: NewsletterContent = {
  title: "Nieuwsbrief Update",
  articles: [
    {
      title: "Nieuwe website trends van deze maand",
      description: "Ontdek welke design- en marketingtrends je website meer conversie geven.",
      link: "https://sitearchitect.be",
    },
    {
      title: "Praktische SEO tips voor betere vindbaarheid",
      description: "Met deze snelle aanpassingen scoor je hoger in Google zonder grote verbouwing.",
      link: "https://sitearchitect.be/diensten/seo",
    },
  ],
  cta: {
    text: "Plan een gratis gesprek",
    link: "https://sitearchitect.be/contact",
  },
};

type NewsletterManagerProps = {
  subscriberCount: number;
  totalCount: number;
};

export default function NewsletterManager({ subscriberCount, totalCount }: NewsletterManagerProps) {
  const [content, setContent] = useState<NewsletterContent>(initialContent);
  const [isSending, setIsSending] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(newsletterPresets[0]?.id ?? "");

  const selectedPreset = useMemo<NewsletterPreset | null>(() => {
    return newsletterPresets.find((preset) => preset.id === selectedPresetId) ?? null;
  }, [selectedPresetId]);

  const canSend = useMemo(() => {
    if (!content.title.trim()) return false;
    if (content.articles.length === 0) return false;

    const hasInvalidArticle = content.articles.some(
      (article) => !article.title.trim() || !article.description.trim()
    );
    if (hasInvalidArticle) return false;

    if (content.cta.text.trim() && !content.cta.link.trim()) return false;
    if (content.cta.link.trim() && !content.cta.text.trim()) return false;

    return subscriberCount > 0;
  }, [content, subscriberCount]);

  const updateArticle = (index: number, field: keyof Article, value: string) => {
    setContent((prev) => {
      const nextArticles = [...prev.articles];
      nextArticles[index] = { ...nextArticles[index], [field]: value };
      return { ...prev, articles: nextArticles };
    });
  };

  const addArticle = () => {
    setContent((prev) => ({
      ...prev,
      articles: [
        ...prev.articles,
        {
          title: "",
          description: "",
          link: "",
        },
      ],
    }));
  };

  const removeArticle = (index: number) => {
    setContent((prev) => ({
      ...prev,
      articles: prev.articles.filter((_, currentIndex) => currentIndex !== index),
    }));
  };

  const handleSend = async () => {
    await sendContent(content);
  };

  const sendContent = async (value: NewsletterIssueContent) => {
    setIsSending(true);
    try {
      const payload = {
        content: {
          title: value.title.trim(),
          articles: value.articles.map((article) => ({
            title: article.title.trim(),
            description: article.description.trim(),
            link: article.link?.trim() || undefined,
          })),
          cta:
            value.cta?.text?.trim() && value.cta?.link?.trim()
              ? {
                  text: value.cta.text.trim(),
                  link: value.cta.link.trim(),
                }
              : undefined,
        },
      };

      const response = await fetch("/api/newsletter/send-issue", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        toast.error(result.error || "Fout bij verzenden nieuwsbrief");
        return;
      }

      toast.success(`Nieuwsbrief verzonden naar ${result.sent} ontvangers`);
    } catch {
      toast.error("Er is een fout opgetreden tijdens het verzenden");
    } finally {
      setIsSending(false);
    }
  };

  const handleLoadPreset = () => {
    if (!selectedPreset) {
      toast.error("Geen preset geselecteerd");
      return;
    }

    setContent({
      title: selectedPreset.content.title,
      articles: selectedPreset.content.articles.map((article) => ({
        title: article.title,
        description: article.description,
        link: article.link ?? "",
      })),
      cta: {
        text: selectedPreset.content.cta?.text ?? "",
        link: selectedPreset.content.cta?.link ?? "",
      },
    });

    toast.success(`Preset "${selectedPreset.label}" geladen in editor`);
  };

  const handleSendPreset = async () => {
    if (!selectedPreset) {
      toast.error("Geen preset geselecteerd");
      return;
    }
    await sendContent(selectedPreset.content);
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Email creator</CardTitle>
          <CardDescription>
            Bouw je nieuwsbrief en verstuur die naar alle actieve nieuwsbrief-inschrijvingen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-md border bg-muted/20 p-4 text-sm">
            <p>
              Actieve inschrijvingen: <span className="font-semibold">{subscriberCount}</span>
            </p>
            <p className="text-muted-foreground">
              Totaal in database: <span className="font-semibold">{totalCount}</span>
            </p>
          </div>

          <div className="space-y-3 rounded-md border p-4">
            <h3 className="text-sm font-semibold">Automatische presets (handmatig versturen)</h3>
            <p className="text-xs text-muted-foreground">
              Kies een vooraf gemaakte nieuwsbrief. Je kunt die direct sturen of eerst laden en aanpassen.
            </p>
            <Select value={selectedPresetId} onValueChange={setSelectedPresetId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Kies een preset" />
              </SelectTrigger>
              <SelectContent>
                {newsletterPresets.map((preset) => (
                  <SelectItem key={preset.id} value={preset.id}>
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPreset ? (
              <p className="text-xs text-muted-foreground">{selectedPreset.description}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={handleLoadPreset}>
                Laden in editor
              </Button>
              <Button type="button" variant="secondary" onClick={handleSendPreset} disabled={isSending}>
                {isSending ? (
                  <>
                    <IconLoader2 className="size-4 animate-spin" />
                    Verzenden...
                  </>
                ) : (
                  <>
                    <IconSend className="size-4" />
                    Verstuur preset direct
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newsletter-title">Onderwerp / Titel</Label>
            <Input
              id="newsletter-title"
              value={content.title}
              onChange={(event) => setContent((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Bijv. Nieuwsbrief Maart 2026"
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Artikelen</h3>
              <Button type="button" variant="outline" size="sm" onClick={addArticle}>
                <IconPlus className="size-4" />
                Artikel toevoegen
              </Button>
            </div>

            {content.articles.map((article, index) => (
              <div key={index} className="space-y-3 rounded-md border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Artikel {index + 1}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeArticle(index)}
                    disabled={content.articles.length === 1}
                  >
                    <IconTrash className="size-4" />
                    Verwijderen
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label>Titel</Label>
                  <Input
                    value={article.title}
                    onChange={(event) => updateArticle(index, "title", event.target.value)}
                    placeholder="Titel van artikel"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Omschrijving</Label>
                  <Textarea
                    value={article.description}
                    onChange={(event) => updateArticle(index, "description", event.target.value)}
                    placeholder="Korte uitleg voor in de nieuwsbrief"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link (optioneel)</Label>
                  <Input
                    value={article.link}
                    onChange={(event) => updateArticle(index, "link", event.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Call-to-action (optioneel)</h3>
            <div className="space-y-2">
              <Label>Knop tekst</Label>
              <Input
                value={content.cta.text}
                onChange={(event) =>
                  setContent((prev) => ({
                    ...prev,
                    cta: { ...prev.cta, text: event.target.value },
                  }))
                }
                placeholder="Bijv. Bekijk onze diensten"
              />
            </div>
            <div className="space-y-2">
              <Label>Knop link</Label>
              <Input
                value={content.cta.link}
                onChange={(event) =>
                  setContent((prev) => ({
                    ...prev,
                    cta: { ...prev.cta, link: event.target.value },
                  }))
                }
                placeholder="https://..."
              />
            </div>
          </div>

          <Button onClick={handleSend} disabled={!canSend || isSending} className="w-full">
            {isSending ? (
              <>
                <IconLoader2 className="size-4 animate-spin" />
                Verzenden...
              </>
            ) : (
              <>
                <IconSend className="size-4" />
                Verstuur nieuwsbrief
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Voorbeeld</CardTitle>
          <CardDescription>Zo ziet de nieuwsbrief eruit in de inbox.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mx-auto max-w-[600px] overflow-hidden rounded-lg border bg-white shadow-sm">
            <div className="bg-[#0066FF] px-6 py-8 text-center">
              <h2 className="text-2xl font-semibold text-white">Site Architect</h2>
            </div>
            <div className="space-y-5 px-6 py-8 text-[#4a5568]">
              <h3 className="text-2xl font-semibold text-[#1a1a1a]">{content.title || "Nieuwsbrief Update"}</h3>
              <p>Beste Klant,</p>
              <p>Hier zijn de laatste updates en tips voor je:</p>

              {content.articles.map((article, index) => (
                <div key={index} className="rounded-md border border-[#90CDF4] bg-[#EBF5FF] p-4">
                  <p className="text-lg font-semibold text-[#0066FF]">
                    {article.title || `Artikel ${index + 1}`}
                  </p>
                  <p className="mt-2 text-sm">{article.description || "Voeg een omschrijving toe..."}</p>
                  {article.link?.trim() ? (
                    <p className="mt-3 text-sm font-semibold text-[#0066FF]">Lees meer - {article.link}</p>
                  ) : null}
                </div>
              ))}

              {content.cta.text.trim() && content.cta.link.trim() ? (
                <div className="pt-2 text-center">
                  <div className="inline-block rounded-md bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white">
                    {content.cta.text}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{content.cta.link}</p>
                </div>
              ) : null}
            </div>
            <div className="border-t bg-[#f7fafc] px-6 py-6 text-center text-xs text-[#718096]">
              <p>© {new Date().getFullYear()} Site Architect. Alle rechten voorbehouden.</p>
              <p className="mt-1">Uitschrijven link wordt automatisch toegevoegd.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
