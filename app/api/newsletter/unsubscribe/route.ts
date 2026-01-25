import { NextRequest, NextResponse } from "next/server";
import { unsubscribeNewsletter } from "@/app/actions/newsletter";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const email = searchParams.get("email");
  const token = searchParams.get("token");

  if (!email || !token) {
    return NextResponse.redirect(
      new URL("/?error=invalid_unsubscribe", request.url)
    );
  }

  const result = await unsubscribeNewsletter(email, token);

  if (result.success) {
    return NextResponse.redirect(
      new URL("/?unsubscribed=true", request.url)
    );
  }

  return NextResponse.redirect(
    new URL("/?error=unsubscribe_failed", request.url)
  );
}

