import { NextResponse } from "next/server";
import {
  decodeJwtExpiryMs,
  forwardBackendAuthRequest,
  setRefreshTokenCookie,
  verifySameOriginRequest,
  withNoStoreHeaders,
  type BackendAuthPayload,
} from "@/lib/server/admin-bff-auth";

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;
  let body: { email?: string; password?: string } | null = null;
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json(
      { success: false, message: "Geçersiz giriş isteği." },
      { status: 400 },
    );
  }

  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { success: false, message: "E-posta ve şifre zorunludur." },
      { status: 400 },
    );
  }

  const result = await forwardBackendAuthRequest<BackendAuthPayload>(
    "/auth/login",
    {
      method: "POST",
      body: { email, password },
    },
  );

  if (!result.ok || !result.data?.accessToken || !result.data?.user?.id) {
    return NextResponse.json(
      {
        success: false,
        message: result.message ?? "Giriş işlemi başarısız oldu.",
      },
      { status: result.status || 401 },
    );
  }

  const response = NextResponse.json({
    success: true,
    data: {
      user: result.data.user,
      accessToken: result.data.accessToken,
      expiresAt: decodeJwtExpiryMs(result.data.accessToken),
    },
  });

  if (result.data.refreshToken) {
    setRefreshTokenCookie(response, result.data.refreshToken);
  }

  return withNoStoreHeaders(response);
}
