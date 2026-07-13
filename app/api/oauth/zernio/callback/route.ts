import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);

  // Zernio is redirecting back with these params (from your example)
  const accountId = url.searchParams.get("accountId");
  const connected = url.searchParams.get("connected"); // e.g. "instagram"
  const profileId = url.searchParams.get("profileId");
  const username = url.searchParams.get("username");

  // connect_token may be used by your backend/Zernio SDK to finalize or verify
  const connectToken = url.searchParams.get("connect_token");

  // TODO (depending on Zernio flow):
  // - You may need to call a "finalize/confirm" endpoint with connect_token.
  // - Or Zernio already connected the account and this callback is informational.

  // Redirect user back to UI page
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectTo = new URL( appUrl);

  if (profileId) redirectTo.searchParams.set("profileId", profileId);
  if (accountId) redirectTo.searchParams.set("accountId", accountId);
  if (connected) redirectTo.searchParams.set("connected", connected);
  if (username) redirectTo.searchParams.set("username", username);

  return NextResponse.redirect(redirectTo.toString());
}