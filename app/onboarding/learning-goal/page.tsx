"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  Trophy,
  Briefcase,
  Wrench,
  BookOpen,
  Heart,
  ChevronRight,
  Target
} from "lucide-react";

type LearningGoal = {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
};

export default function LearningGoalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<string>("");
  const [customGoal, setCustomGoal] = useState("");
  
  const learningGoals: LearningGoal[] = [
    {
      id: "college",
      name: "College/University Exams",
      icon: <GraduationCap className="w-6 h-6" />,
      description: "Preparing for entrance exams, semester exams, or academic assessments",
      color: "from-blue-500 to-cyan-600"
    },
    {
      id: "competitive",
      name: "Competitive Exams",
      icon: <Trophy className="w-6 h-6" />,
      description: "GATE, GRE, CAT, JEE, NEET, or other competitive examinations",
      color: "from-purple-500 to-indigo-600"
    },
    {
      id: "placements",
      name: "Placements/Job Interviews",
      icon: <Briefcase className="w-6 h-6" />,
      description: "Preparing for campus placements, job interviews, or career opportunities",
      color: "from-green-500 to-emerald-600"
    },
    {
      id: "skill",
      name: "Skill Building",
      icon: <Wrench className="w-6 h-6" />,
      description: "Learning new skills like ML, Web Development, DSA, or programming",
      color: "from-orange-500 to-red-600"
    },
    {
      id: "career",
      name: "Career Switch",
      icon: <Target className="w-6 h-6" />,
      description: "Transitioning to a new career field or domain",
      color: "from-pink-500 to-rose-600"
    },
    {
      id: "higher",
      name: "Higher Studies",
      icon: <BookOpen className="w-6 h-6" />,
      description: "Preparing for master's, PhD, or advanced academic programs",
      color: "from-indigo-500 to-purple-600"
    },
    {
      id: "interest",
      name: "Personal Interest",
      icon: <Heart className="w-6 h-6" />,
      description: "Learning for personal growth, hobby, or curiosity",
      color: "from-teal-500 to-cyan-600"
    }
  ];

  const handleSubmit = async () => {
    if (!selectedGoal) return;
    
    setLoading(true);
    
    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      // Update learning goal in questionnaire_responses
      const { error: responseError } = await supabase
        .from("questionnaire_responses")
        .update({
          learning_goal: selectedGoal,
          custom_goal: customGoal.trim() || null,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user.id);
      
      if (responseError) throw responseError;
      
      // Navigate to dashboard
      router.push("/dashboard");
      
    } catch (error) {
      console.error("Error saving learning goal:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 p-4">
      <div className="max-w-5xl mx-auto pt-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-600 rounded-full mb-4">
            <Target className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Learning Goal</h1>
          <p className="text-gray-600">What are you preparing for? Let us personalize your learning path</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Step 4 of 4</span>
            <span>Learning Goal</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-600 h-2 rounded-full transition-all duration-500"
              style={{ width: "100%" }}
            ></div>
          </div>
        </div>

        {/* Learning Goal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {learningGoals.map((goal) => (
            <Card
              key={goal.id}
              className={`cursor-pointer transition-all duration-300 border-2 hover:scale-105 ${
                selectedGoal === goal.id
                  ? `border-transparent bg-gradient-to-br ${goal.color} text-white shadow-xl`
                  : "border-gray-200 bg-white/80 backdrop-blur-sm hover:border-gray-300 hover:shadow-lg"
              }`}
              onClick={() => setSelectedGoal(goal.id)}
            >
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  selectedGoal === goal.id
                    ? "bg-white/20"
                    : `bg-gradient-to-br ${goal.color} text-white`
                }`}>
                  {goal.icon}
                </div>
                <CardTitle className={`text-center text-lg ${
                  selectedGoal === goal.id ? "text-white" : "text-gray-800"
                }`}>
                  {goal.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-center text-sm ${
                  selectedGoal === goal.id ? "text-white/90" : "text-gray-600"
                }`}>
                  {goal.description}
                </p>
                
                {selectedGoal === goal.id && (
                  <div className="mt-3 p-2 bg-white/20 rounded-lg text-center">
                    <p className="text-xs font-medium">Selected</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Custom Goal Description */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <BookOpen className="w-5 h-5 text-orange-500" />
              Describe Your Goal (Optional)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Tell us more about your specific learning objectives in your own words:
            </p>
            <Textarea
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              placeholder="e.g., I want to master Data Structures and Algorithms for tech interviews at FAANG companies..."
              className="min-h-24 border-gray-300 focus:border-orange-500"
            />
          </CardContent>
        </Card>

        {/* Continue Button */}
        <div className="text-center">
          <Button 
            onClick={handleSubmit}
            disabled={loading || !selectedGoal}
            className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white py-4 px-8 text-lg rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Creating Your Learning Path...
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span>Complete Onboarding & Go to Dashboard</span>
                <ChevronRight className="w-6 h-6" />
              </div>
            )}
          </Button>
          
          {!selectedGoal && (
            <p className="text-gray-500 mt-4">Please select a learning goal to continue</p>
          )}
        </div>
      </div>
    </div>
  );
}