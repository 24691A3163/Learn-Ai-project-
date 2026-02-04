"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  CheckCircle, 
  Lock, 
  Play, 
  Trophy,
  ChevronRight,
  Target
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

type RoadmapItem = {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimated_time: string;
  completed: boolean;
  locked: boolean;
  tasks: string[];
};

type RoadmapContentProps = {
  user: SupabaseUser;
};

export function RoadmapContent({ user }: RoadmapContentProps) {
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentItem, setCurrentItem] = useState<RoadmapItem | null>(null);

  useEffect(() => {
    fetchRoadmap();
  }, [user.id]);

  const fetchRoadmap = async () => {
    try {
      const supabase = createClient();
      
      // Fetch user profile and responses for personalized roadmap
      const [{ data: profile }, { data: responses }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("questionnaire_responses").select("*").eq("user_id", user.id).single()
      ]);

      // Generate personalized roadmap based on user data
      const generatedRoadmap = generateRoadmap(profile, responses);
      setRoadmapItems(generatedRoadmap);
      setCurrentItem(generatedRoadmap[0]);
    } catch (error) {
      console.error("Error fetching roadmap:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateRoadmap = (profile: any, responses: any): RoadmapItem[] => {
    const domain = responses?.domain_of_interest || "General Learning";
    const level = responses?.skill_level || "beginner";
    const hours = responses?.weekly_hours || "5-10";
    const learningStyle = responses?.learning_style || "visual";
    const goal = responses?.learning_goal || "career development";
    
    // Generate personalized roadmap based on user profile
    const roadmapData = [
      {
        id: "1",
        title: `Foundation: Core Concepts of ${domain}`,
        description: `Master the essential principles that form the building blocks of ${domain}`,
        difficulty: "beginner" as const,
        estimated_time: "3-4 hours",
        completed: false,
        locked: false,
        tasks: [
          `Study fundamental ${domain} concepts (${Math.round(parseInt(hours) * 0.6)} hours)`,
          `Create visual mind maps for key principles (30 min)`,
          `Complete basic practice exercises (${Math.round(parseInt(hours) * 0.3)} hours)`
        ]
      },
      {
        id: "2",
        title: `Intermediate: ${domain} Applications`,
        description: `Apply your knowledge to real-world scenarios and practical problems`,
        difficulty: "intermediate" as const,
        estimated_time: "4-6 hours",
        completed: false,
        locked: true,
        tasks: [
          `Work on ${learningStyle}-based case studies (${Math.round(parseInt(hours) * 0.5)} hours)`,
          `Build hands-on projects (${Math.round(parseInt(hours) * 0.4)} hours)`,
          `Get peer feedback and iterate (30 min)`
        ]
      },
      {
        id: "3",
        title: `Advanced: ${domain} Mastery`,
        description: `Achieve proficiency and prepare for ${goal} in ${domain}`,
        difficulty: "advanced" as const,
        estimated_time: "6-8 hours",
        completed: false,
        locked: true,
        tasks: [
          `Complete comprehensive ${domain} projects (${Math.round(parseInt(hours) * 0.6)} hours)`,
          `Teach concepts to others (${Math.round(parseInt(hours) * 0.2)} hours)`,
          `Final assessment and certification (${Math.round(parseInt(hours) * 0.2)} hours)`
        ]
      },
      {
        id: "4",
        title: `Expert: ${domain} Innovation`,
        description: `Contribute to the field and stay current with latest developments`,
        difficulty: "advanced" as const,
        estimated_time: "8-10 hours",
        completed: false,
        locked: true,
        tasks: [
          `Research cutting-edge ${domain} topics (${Math.round(parseInt(hours) * 0.5)} hours)`,
          `Create original content or solutions (${Math.round(parseInt(hours) * 0.3)} hours)`,
          `Network with ${domain} professionals (${Math.round(parseInt(hours) * 0.2)} hours)`
        ]
      }
    ];

    return roadmapData;
  };

  const completeItem = async (itemId: string) => {
    setRoadmapItems(prev => 
      prev.map(item => 
        item.id === itemId 
          ? { ...item, completed: true }
          : item.id === getNextLockedItem(itemId) 
            ? { ...item, locked: false }
            : item
      )
    );

    // Update in database
    const supabase = createClient();
    await supabase.from("learning_progress").upsert({
      user_id: user.id,
      item_id: itemId,
      completed: true,
      completed_at: new Date().toISOString()
    });
  };

  const getNextLockedItem = (currentId: string) => {
    const currentIndex = roadmapItems.findIndex(item => item.id === currentId);
    const nextItem = roadmapItems[currentIndex + 1];
    return nextItem?.id;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "bg-green-100 text-green-800";
      case "intermediate": return "bg-yellow-100 text-yellow-800";
      case "advanced": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 rounded-2xl">
        <div className="flex items-center gap-4">
          <Target className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">Learning Roadmap</h1>
            <p className="text-blue-100 mt-2">Your personalized path to mastery</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Roadmap List */}
        <div className="lg:col-span-2 space-y-6">
          {roadmapItems.map((item) => (
            <Card 
              key={item.id} 
              className={`border-2 transition-all duration-300 hover:shadow-lg ${
                item.completed ? "border-green-500 bg-green-50" :
                item.locked ? "border-gray-200 bg-gray-50 opacity-60" :
                "border-blue-500 bg-blue-50"
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {item.completed ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : item.locked ? (
                      <Lock className="w-6 h-6 text-gray-400" />
                    ) : (
                      <Play className="w-6 h-6 text-blue-500" />
                    )}
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getDifficultyColor(item.difficulty)}>
                      {item.difficulty}
                    </Badge>
                    <span className="text-sm text-gray-500">{item.estimated_time}</span>
                  </div>
                </div>
                <p className="text-gray-600">{item.description}</p>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-800">Tasks:</h4>
                  <ul className="space-y-2">
                    {item.tasks.map((task, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          item.completed ? "bg-green-500" : "bg-gray-300"
                        }`}></div>
                        <span className={item.completed ? "text-green-700 line-through" : "text-gray-700"}>
                          {task}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  {!item.locked && !item.completed && (
                    <Button 
                      onClick={() => completeItem(item.id)}
                      className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Complete
                    </Button>
                  )}
                  
                  {item.completed && (
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                      <Trophy className="w-5 h-5" />
                      Completed!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Progress Sidebar */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Your Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Overall Progress</span>
                    <span className="text-sm font-medium">
                      {Math.round((roadmapItems.filter(i => i.completed).length / roadmapItems.length) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(roadmapItems.filter(i => i.completed).length / roadmapItems.length) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {roadmapItems.filter(i => i.completed).length}
                    </div>
                    <div className="text-sm text-gray-600">Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {roadmapItems.length}
                    </div>
                    <div className="text-sm text-gray-600">Total Steps</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {roadmapItems
                  .filter(item => !item.completed && !item.locked)
                  .slice(0, 2)
                  .map(item => (
                    <div key={item.id} className="p-3 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900">{item.title}</h4>
                      <p className="text-sm text-blue-700 mt-1">{item.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {item.estimated_time}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}