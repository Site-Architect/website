import { redirect } from "next/navigation";

export default async function AbonnementenPage() {
  // Redirect to the combined facturen page
  redirect("/klant-portaal/facturen");
}
