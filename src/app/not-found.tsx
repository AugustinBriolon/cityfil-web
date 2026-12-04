import { redirect } from "next/navigation";
import { connection } from "next/server";

/** No dead ends: a missing page sends the visitor home (the landing, or the globe on the app host). */
export default async function NotFound() {
  // Rendered per request, so the redirect is a real HTTP 307 rather than a client-side hop after a 404.
  await connection();
  redirect("/");
}
