import { redirect } from "next/navigation";

export default function NewSitePage() {
  redirect("/quotes/new?newSite=true");
}
