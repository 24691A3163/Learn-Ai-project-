import { redirect } from "next/navigation";

export default async function OnboardingRedirect() {
  // Redirect to first onboarding step
  redirect("/onboarding/profile");
}