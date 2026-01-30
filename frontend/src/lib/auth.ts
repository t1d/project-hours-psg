import { cookies } from "next/headers";

const SESSION_COOKIE = "psg_session";

export interface SessionUser {
  id: number;
  name: string;
  category: string;
}

export function encodeSession(user: SessionUser): string {
  const payload = {
    ...user,
    expires: new Date().setHours(23, 59, 59, 999), // end of today
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

export function decodeSession(token: string): SessionUser | null {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    if (payload.expires < Date.now()) {
      return null; // expired
    }
    return { id: payload.id, name: payload.name, category: payload.category };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decodeSession(token);
}

export async function setSession(user: SessionUser): Promise<string> {
  const token = encodeSession(user);
  const cookieStore = await cookies();
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    path: "/",
    expires: endOfDay,
    sameSite: "lax",
  });
  return token;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
