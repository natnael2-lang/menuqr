import { getAdmin } from "@/lib/firebase-admin";
import { approvedOwner, checkDish } from "@/lib/menu-api";

const reply = (error: string, status: number) => Response.json({ error }, { status });

type Ctx = { params: Promise<{ id: string }> };

/** Restaurant owner: change fields of one of their dishes (only send what changed). */
export async function PATCH(request: Request, { params }: Ctx) {
  const session = await approvedOwner();
  if (!session) return reply("forbidden", 403);
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return reply("bad_request", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return reply("bad_request", 400);

  const { id: _id, uid: _uid, ...changes } = body;

  const ref = getAdmin().db.doc(`restaurants/${session.uid}/menu/${id}`);
  const snap = await ref.get();
  if (!snap.exists) return reply("not_found", 404);
  const current = snap.data()!;

  const merged = { ...current, ...changes };
  const prevImage = typeof current.image === "string" ? current.image : "";
  const problem = checkDish(merged, prevImage);
  if (problem) return reply(problem, 400);

  try {
    await ref.update(changes);
  } catch {
    return reply("failed", 500);
  }
  return Response.json({ ok: true });
}

/** Restaurant owner: delete one of their dishes. */
export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await approvedOwner();
  if (!session) return reply("forbidden", 403);
  const { id } = await params;

  try {
    await getAdmin().db.doc(`restaurants/${session.uid}/menu/${id}`).delete();
  } catch {
    return reply("failed", 500);
  }
  return Response.json({ ok: true });
}