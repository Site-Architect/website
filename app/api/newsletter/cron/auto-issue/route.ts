import { NextRequest, NextResponse } from "next/server";
import { sendNewsletterIssue } from "@/app/actions/newsletter";
import { getPresetForDate } from "@/lib/newsletter/presets";

/**
 * Starter endpoint for future cron job integration.
 * Example cron call:
 * POST /api/newsletter/cron/auto-issue
 * Authorization: Bearer <CRON_SECRET>
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Ongeautoriseerd" }, { status: 401 });
    }

    const preset = getPresetForDate(new Date());
    const result = await sendNewsletterIssue(preset.content);

    return NextResponse.json({
      ...result,
      preset: {
        id: preset.id,
        label: preset.label,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Fout bij automatisch versturen nieuwsbrief" },
      { status: 500 }
    );
  }
}
