import { getAdmin } from "@/lib/firebase-admin";
import { approvedOwner, checkDish } from "@/lib/menu-api";

const reply = (error: string, status: number) => Response.json({ error }, { status });

/** Restaurant owner: add a dish to their own menu. Body is the dish; returns { id }. */
export async function POST(request: Request) {
  const session = await approvedOwner();
  if (!session) return reply("forbidden", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return reply("bad_request", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return reply("bad_request", 400);

  // The restaurant always comes from the session, never from the request.
  const { id: _id, uid: _uid, ...rest } = body;
  const dish = { ...rest, createdAt: typeof rest.createdAt === "number" ? rest.createdAt : Date.now() };

  const problem = checkDish(dish, "");
  if (problem) return reply(problem, 400);

  try {
    const ref = await getAdmin().db.collection(`restaurants/${session.uid}/menu`).add(dish);
    return Response.json({ id: ref.id });
  } catch {
    return reply("failed", 500);
  }
}