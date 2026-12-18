import { NextResponse } from "next/server";
import {
  clearRefreshTokenCookie,
  forwardBackendAuthRequest,
  verifySameOriginRequest,
  withNoStoreHeaders,
} from "@/lib/server/admin-bff-auth";

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const authHeader = request.headers.get("authorization");
  const accessToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

  if (accessToken) {
    await forwardBackendAuthRequest("/auth/logout", {
      method: "POST",
      accessToken,
    }).catch(() => {});
  }

  const response = NextResponse.json({
    success: true,
    data: { loggedOut: true },
  });
  clearRefreshTokenCookie(response);
  return withNoStoreHeaders(response);
}
