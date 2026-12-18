import { NextResponse } from "next/server";
import {
  clearRefreshTokenCookie,
  decodeJwtExpiryMs,
  forwardBackendAuthRequest,
  readRefreshTokenCookie,
  setRefreshTokenCookie,
  withNoStoreHeaders,
  type BackendAuthPayload,
  type BffSessionResponseData,
} from "@/lib/server/admin-bff-auth";
import type { AuthUser } from "@/types/admin";

export async function GET() {
  const refreshToken = await readRefreshTokenCookie();
  if (!refreshToken) {
    return withNoStoreHeaders(
      NextResponse.json<{ success: true; data: BffSessionResponseData }>({
        success: true,
        data: { authenticated: false },
      }),
    );
  }

  const refreshed = await forwardBackendAuthRequest<BackendAuthPayload>(
    "/auth/refresh",
    {
      method: "POST",
      body: { refreshToken },
    },
  );

  if (!refreshed.ok || !refreshed.data?.accessToken) {
    const res = NextResponse.json<{
      success: true;
      data: BffSessionResponseData;
    }>({
      success: true,
      data: {
        authenticated: false,
        expired: refreshed.status !== 503,
      },
    });
    if (refreshed.status !== 503) {
      clearRefreshTokenCookie(res);
    }
    return res;
  }

  const meResult = await forwardBackendAuthRequest<AuthUser>("/auth/me", {
    method: "GET",
    accessToken: refreshed.data.accessToken,
  });

  if (!meResult.ok || !meResult.data?.id) {
    const res = NextResponse.json<{
      success: true;
      data: BffSessionResponseData;
    }>({
      success: true,
      data: {
        authenticated: false,
        expired: meResult.status !== 503,
      },
    });
    if (meResult.status !== 503) {
      clearRefreshTokenCookie(res);
    }
    return res;
  }

  const response = NextResponse.json<{
    success: true;
    data: BffSessionResponseData;
  }>({
    success: true,
    data: {
      authenticated: true,
      user: meResult.data,
      accessToken: refreshed.data.accessToken,
      expiresAt: decodeJwtExpiryMs(refreshed.data.accessToken),
    },
  });

  if (refreshed.data.refreshToken) {
    setRefreshTokenCookie(response, refreshed.data.refreshToken);
  }

  return withNoStoreHeaders(response);
}
