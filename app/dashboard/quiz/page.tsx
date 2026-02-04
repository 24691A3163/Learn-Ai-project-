import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { QuizContent } from "@/components/dashboard/quiz-content";

export default async function QuizPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect("/auth/login");
  }
  
  return <QuizContent user={user} />;
}