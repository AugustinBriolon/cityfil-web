import { redirect } from "next/navigation";

/**
 * No dead ends: any path no other route matches goes home (the landing, or the globe on the app host).
 * A catch-all page rather than not-found.tsx, whose redirect Vercel serves as a 404 followed by a client hop.
 */
export default function MissingPage() {
  redirect("/");
}
