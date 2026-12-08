import { getAdmin } from "@/lib/firebase-admin";
import { getSession } from "@/lib/session";

export async function GET(request: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "unauthorized" }, { status: 401 });

  // A restaurant can only ever read its own scans; only an admin may pick a uid.
  const uid = s.role === "admin" ? (new URL(request.url).searchParams.get("uid") ?? "") : s.uid;
  if (!/^[A-Za-z0-9]{1,128}$/.test(uid)) return Response.json({ error: "bad uid" }, { status: 400 });

  const snap = await getAdmin().db.collection(`restaurants/${uid}/scans`).get();
  return Response.json({ rows: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
}