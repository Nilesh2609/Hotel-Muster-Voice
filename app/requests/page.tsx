import { redirect } from "next/navigation";

// The requests board now lives on the dashboard; keep old links working.
export default function RequestsPage() {
  redirect("/");
}
