"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Eye,
  Ear,
  FileText,
  Activity,
  ChevronRight,
  Lightbulb
} from "lucide-react";

type LearningStyle = {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
};

export default function LearningStylePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string>("");
  
  const learningStyles: LearningStyle[] = [
    {
      id: "visual",
      name: "Visual Learner",
      icon: <Eye className="w-8 h-8" />,
      description: "Learns best using diagrams, charts, videos, and visual aids",
      color: "from-purple-500 to-indigo-600"
    },
    {
      id: "auditory",
      name: "Auditory Learner",
      icon: <Ear className="w-8 h-8" />,
      description: "Learns through listening, discussions, and verbal explanations",
      color: "from-pink-500 to-rose-600"
    },
    {
      id: "reading",
      name: "Reading/Writing Learner",
      icon: <FileText className="w-8 h-8" />,
      description: "Prefers notes, articles, documentation, and written materials",
      color: "from-blue-500 to-cyan-600"
    },
    {
      id: "kinesthetic",
      name: "Kinesthetic Learner",
      icon: <Activity className="w-8 h-8" />,
      description: "Learns by doing, practicing, and hands-on experience",
      color: "from-green-500 to-emerald-600"
    }
  ];

  const handleSubmit = async () => {
    if (!selectedStyle) return;
    
    setLoading(true);
    
    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      // Update learning style in questionnaire_responses
      const { error: responseError } = await supabase
        .from("questionnaire_responses")
        .update({
          learning_style: selectedStyle,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user.id);
      
      if (responseError) throw responseError;
      
      // Navigate to learning goal page
      router.push("/onboarding/learning-goal");
      
    } catch (error) {
      console.error("Error saving learning style:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-5xl mx-auto pt-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mb-4">
            <Lightbulb className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Learning Style</h1>
          <p className="text-gray-600">How do you learn best? Select your preferred learning approach</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Step 3 of 4</span>
            <span>Learning Style</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: "75%" }}
            ></div>
          </div>
        </div>

        {/* Learning Style Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {learningStyles.map((style) => (
            <Card
              key={style.id}
              className={`cursor-pointer transition-all duration-300 border-2 hover:scale-105 ${
                selectedStyle === style.id
                  ? `border-transparent bg-gradient-to-br ${style.color} text-white shadow-xl`
                  : "border-gray-200 bg-white/80 backdrop-blur-sm hover:border-gray-300 hover:shadow-lg"
              }`}
              onClick={() => setSelectedStyle(style.id)}
            >
              <CardHeader>
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  selectedStyle === style.id
                    ? "bg-white/20"
                    : `bg-gradient-to-br ${style.color} text-white`
                }`}>
                  {style.icon}
                </div>
                <CardTitle className={`text-center text-xl ${
                  selectedStyle === style.id ? "text-white" : "text-gray-800"
                }`}>
                  {style.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-center ${
                  selectedStyle === style.id ? "text-white/90" : "text-gray-600"
                }`}>
                  {style.description}
                </p>
                
                {selectedStyle === style.id && (
                  <div className="mt-4 p-3 bg-white/20 rounded-lg text-center">
                    <p className="text-sm font-medium">Selected</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <Button 
            onClick={handleSubmit}
            disabled={loading || !selectedStyle}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white py-4 px-8 text-lg rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Saving Your Learning Style...
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span>Continue to Learning Goal</span>
                <ChevronRight className="w-6 h-6" />
              </div>
            )}
          </Button>
          
          {!selectedStyle && (
            <p className="text-gray-500 mt-4">Please select a learning style to continue</p>
          )}
        </div>
      </div>
    </div>
  );
}