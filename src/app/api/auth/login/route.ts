import bcrypt from "bcryptjs";
import { getAdmin } from "@/lib/firebase-admin";
import { USERNAME_RE } from "@/lib/format";
import { createSession, type Role } from "@/lib/session";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// Compared against when the username doesn't exist, so timing doesn't reveal which usernames are real.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export async function POST(request: Request) {
  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("errGeneric", 400);
  }

  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!USERNAME_RE.test(username) || !password || password.length > 128) return fail("errLogin", 401);

  try {
    const { db } = getAdmin();
    const nameSnap = await db.doc(`usernames/${username}`).get();
    const uid = nameSnap.exists ? (nameSnap.data()!.uid as string) : null;
    const accSnap = uid ? await db.doc(`accounts/${uid}`).get() : null;
    const acc = accSnap?.exists ? accSnap.data()! : null;

    const ok = await bcrypt.compare(password, (acc?.passwordHash as string | undefined) ?? DUMMY_HASH);
    if (!acc || !uid || !ok) return fail("errLogin", 401);

    await createSession({
      uid,
      username: acc.username as string,
      role: acc.role as Role,
      tokenVersion: (acc.tokenVersion as number) ?? 0,
    });
    return Response.json({ ok: true });
  } catch {
    return fail("errGeneric", 500);
  }
}