import { getAdmin } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

const reply = (error: string, status: number) => Response.json({ error }, { status });
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * Admin: add or update a food library entry.
 * Body: { id?: string, item: {...foodLibrary fields}, full?: {...foodImages fields} }
 * Without `id` a new entry is created. Fields are merged, so an edit can send only what changed.
 * Returns { id }.
 */
export async function POST(request: Request) {
  if (!(await requireAdmin())) return reply("forbidden", 403);

  let b: { id?: unknown; item?: unknown; full?: unknown };
  try {
    b = await request.json();
  } catch {
    return reply("bad_request", 400);
  }
  if (!isObj(b.item) || (b.full !== undefined && !isObj(b.full))) return reply("bad_request", 400);
  if (JSON.stringify(b.item).length > 200_000 || (b.full && JSON.stringify(b.full).length > 950_000)) {
    return reply("too_large", 413);
  }

  const { db } = getAdmin();
  const id =
    typeof b.id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(b.id) ? b.id : db.collection("foodLibrary").doc().id;

  const item = { ...b.item };
  delete item.id;
  const full = b.full ? { ...(b.full as Record<string, unknown>) } : undefined;
  if (full) delete full.id;

  try {
    const batch = db.batch();
    batch.set(db.doc(`foodLibrary/${id}`), item, { merge: true });
    if (full) batch.set(db.doc(`foodImages/${id}`), full, { merge: true });
    await batch.commit();
  } catch {
    return reply("failed", 500);
  }
  return Response.json({ id });
}