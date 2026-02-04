import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { RoadmapContent } from "@/components/dashboard/roadmap-content";

export default async function RoadmapPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect("/auth/login");
  }
  
  return <RoadmapContent user={user} />;
}