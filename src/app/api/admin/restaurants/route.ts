import { getAdmin } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

/** Admin: list every restaurant (any status). */
export async function GET() {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  try {
    const snap = await getAdmin().db.collection("restaurants").get();
    const restaurants = snap.docs.map((d) => ({ ...d.data(), uid: d.id }));
    return Response.json({ restaurants }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "failed" }, { status: 500 });
  }
}