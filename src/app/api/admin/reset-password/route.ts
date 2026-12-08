
import bcrypt from "bcryptjs";
import { getAdmin } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

const reply = (error: string, status: number) =>
  Response.json({ error }, { status });

/** Allows an administrator to reset a restaurant account password. */
export async function POST(request: Request) {
  // Verify the administrator's JWT session.
  const admin = await requireAdmin();

  if (!admin) {
    return reply("unauthorized", 401);
  }

  let body: { uid?: unknown; password?: unknown };

  try {
    body = await request.json();
  } catch {
    return reply("bad_request", 400);
  }

  const { uid, password } = body;

  if (
    typeof uid !== "string" ||
    !uid ||
    typeof password !== "string"
  ) {
    return reply("bad_request", 400);
  }

  if (password.length < 8 || password.length > 128) {
    return reply("weak_password", 400);
  }

  try {
    const db = getAdmin().db;

    // Find the restaurant account.
    const accRef = db.doc(`accounts/${uid}`);
    const accSnap = await accRef.get();

    if (!accSnap.exists) {
      return reply("not_found", 404);
    }

    const acc = accSnap.data()!;

    // Never reset another administrator's password.
    if (acc.role !== "restaurant") {
      return reply("forbidden", 403);
    }

    // Confirm the restaurant profile exists.
    const restaurantSnap = await db.doc(`restaurants/${uid}`).get();

    if (!restaurantSnap.exists) {
      return reply("not_found", 404);
    }

    // Hash the new password.
    const passwordHash = await bcrypt.hash(password, 10);

    // Update password and invalidate existing sessions.
    await accRef.update({
      passwordHash,
      tokenVersion: (acc.tokenVersion ?? 0) + 1,
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Password reset failed:", error);
    return reply("failed", 500);
  }
}
