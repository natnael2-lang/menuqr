import { getAdmin } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

/** Admin: delete a food library entry and its full-size image. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;

  try {
    const { db } = getAdmin();
    const batch = db.batch();
    batch.delete(db.doc(`foodLibrary/${id}`));
    batch.delete(db.doc(`foodImages/${id}`));
    await batch.commit();
  } catch {
    return Response.json({ error: "failed" }, { status: 500 });
  }
  return Response.json({ ok: true });
}