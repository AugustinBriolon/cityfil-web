import { redirect } from "next/navigation";

/** No dead ends: a missing page sends the visitor home (the landing, or the globe on the app host). */
export default function NotFound() {
  redirect("/");
}
