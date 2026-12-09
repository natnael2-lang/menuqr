import "server-only";
import { getAdmin } from "@/lib/firebase-admin";
import { getSession, type Session } from "@/lib/session";

/** The signed-in restaurant owner, but only if an admin has approved the restaurant. */
export async function approvedOwner(): Promise<Session | null> {
  const s = await getSession();
  if (!s || s.role !== "restaurant") return null;
  const snap = await getAdmin().db.doc(`restaurants/${s.uid}`).get();
  return snap.exists && snap.data()!.status === "approved" ? s : null;
}

/**
 * The same checks the old Firestore rules made on a dish.
 * `d` is the dish as it will be stored; `prevImage` is the photo it has now ("" for a new dish).
 * Returns an error code, or null when the dish is fine.
 */
export function checkDish(d: Record<string, unknown>, prevImage: string): string | null {
  if (typeof d.name !== "string" || d.name.length === 0 || d.name.length > 120) return "bad_name";
  if (typeof d.price !== "number" || !Number.isFinite(d.price) || d.price < 0) return "bad_price";

  const image = d.image === undefined ? "" : typeof d.image === "string" ? d.image : null;
  if (image === null) return "bad_image";
  if (image.length >= 400_000) return "image_too_large";

  // Dish photos must come from the admin library (libraryId is set). A dish may also keep
  // the photo it already has, or have it removed.
  const libraryId = typeof d.libraryId === "string" ? d.libraryId : "";
  if (image !== "" && image !== prevImage && libraryId === "") return "image_not_from_library";

  return null;
}
