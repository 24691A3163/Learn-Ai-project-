import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Check if onboarding is completed
  if (!profile?.onboarding_completed) {
    redirect("/onboarding");
  }

  // Fetch AI insights
  const { data: insights } = await supabase
    .from("ai_insights")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  // Fetch questionnaire responses
  const { data: responses } = await supabase
    .from("questionnaire_responses")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return (
    <DashboardContent
      user={user}
      profile={profile}
      insights={insights}
      responses={responses}
    />
  );
}
