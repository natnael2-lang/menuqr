import { FieldValue } from "firebase-admin/firestore";
import { getAdmin } from "@/lib/firebase-admin";
import { RESERVED_USERNAMES, USERNAME_RE } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

const reply = (error: string, status: number) => Response.json({ error }, { status });
const STATUSES = ["pending", "approved", "suspended"];

type Ctx = { params: Promise<{ uid: string }> };

/** Admin: change a restaurant's status and/or username. */
export async function PATCH(request: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return reply("forbidden", 403);
  const { uid } = await params;

  let b: { status?: unknown; username?: unknown };
  try {
    b = await request.json();
  } catch {
    return reply("bad_request", 400);
  }

  const { db } = getAdmin();
  const ref = db.doc(`restaurants/${uid}`);
  const snap = await ref.get();
  if (!snap.exists) return reply("not_found", 404);

  if (b.status !== undefined) {
    if (typeof b.status !== "string" || !STATUSES.includes(b.status)) return reply("bad_request", 400);
    await ref.update({ status: b.status });
  }

  if (b.username !== undefined) {
    const next = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
    if (!USERNAME_RE.test(next) || RESERVED_USERNAMES.has(next)) return reply("bad_username", 400);
    const old = snap.data()!.username as string;
    if (next !== old) {
      try {
        await db.runTransaction(async (tx) => {
          const nameRef = db.doc(`usernames/${next}`);
          if ((await tx.get(nameRef)).exists) throw new Error("taken");
          tx.create(nameRef, { uid });
          tx.delete(db.doc(`usernames/${old}`));
          tx.update(ref, { username: next });
          tx.update(db.doc(`accounts/${uid}`), { username: next });
        });
      } catch (err) {
        return reply((err as Error).message === "taken" ? "username_taken" : "failed", 409);
      }
    }
  }

  return Response.json({ ok: true });
}

/** Admin: delete a restaurant, its menu and its login. */
export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return reply("forbidden", 403);
  const { uid } = await params;

  const { db } = getAdmin();
  const ref = db.doc(`restaurants/${uid}`);
  const snap = await ref.get();
  if (!snap.exists) return reply("not_found", 404);

  try {
    const username = snap.data()!.username as string | undefined;
    await db.recursiveDelete(ref); // also removes menu, qrcodes and scans
    if (username) await db.doc(`usernames/${username}`).delete();
    await db.doc(`accounts/${uid}`).delete();
  } catch {
    return reply("failed", 500);
  }
  return Response.json({ ok: true });
}