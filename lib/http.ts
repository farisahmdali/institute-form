import { NextResponse } from "next/server";

export function jsonError(
  message: string,
  status = 400,
  details?: Record<string, string>,
) {
  return NextResponse.json({ error: message, details }, { status });
}

export function redirectWithParams(
  url: string,
  params: Record<string, string | undefined>,
) {
  const target = new URL(url);

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      target.searchParams.set(key, value);
    }
  }

  return NextResponse.redirect(target);
}
