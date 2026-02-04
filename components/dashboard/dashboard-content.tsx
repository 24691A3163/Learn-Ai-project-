"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RoadmapContent } from "./roadmap-content";
import { QuizContent } from "./quiz-content";
import { AnalyticsContent } from "./analytics-content";
import { SettingsContent } from "./settings-content";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Brain,
  Target,
  User,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Zap,
  Sparkles,
  RotateCcw,
  MessageCircle,
  Send,
  Bot,
  User as UserIcon,
  Settings,
  BarChart3,
  Lightbulb,
  TrendingUp,
  GraduationCap
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

type Profile = {
  id: string;
  full_name: string | null;
  onboarding_completed: boolean | null;
};

type QuestionnaireResponse = {
  education_level: string;
  domain_of_interest: string;
  learning_goal: string;
  skill_level: string;
  learning_style: string;
  weekly_hours: string;
  challenges: string;
};

type Insights = {
  id: string;
  learning_style: {
    primary: string;
    secondary: string;
    description: string;
  };
  study_recommendations: string[];
  resource_suggestions: Array<{ type: string; name: string; reason: string }>;
  career_paths: Array<{ title: string; match_reason: string; skills_to_develop: string[] }>;
  strengths: string[];
  weaknesses: string[];
  summary: string;
  recommendations: string[];
  skill_map: {
    technical: number;
    analytical: number;
    creative: number;
    communication: number;
    leadership: number;
  };
  roadmap: Array<{
    phase: string;
    focus: string;
    resources: string[];
    milestones: string[];
  }>;
  analysis: {
    pattern: string;
    confidence: string;
    reasoning: string;
  };
  created_at: string;
};

type DashboardContentProps = {
  user: SupabaseUser;
  profile: Profile | null;
  insights: Insights | null;
  responses: QuestionnaireResponse | null;
};

// AI Mentor Chat Component
function AIPanel({ user, profile, responses, insights }: {
  user: SupabaseUser;
  profile: Profile | null;
  responses: QuestionnaireResponse | null;
  insights: any;
}) {
  const [messages, setMessages] = useState<Array<{role: string; content: string; timestamp: Date}>>([
    {
      role: "assistant",
      content: `Hello ${profile?.full_name || "learner"}! I'm your AI learning mentor. Based on your profile, you're a ${responses?.learning_style || "visual"} learner working toward ${responses?.learning_goal || "career development"}. How can I help you today?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = async (userMessage: string) => {
    try {
      const userData = {
        name: profile?.full_name || "Learner",
        learningStyle: responses?.learning_style || "visual",
        domain: responses?.domain_of_interest || "general studies",
        goal: responses?.learning_goal || "career development",
        skillLevel: responses?.skill_level || "beginner",
        weeklyHours: responses?.weekly_hours || "5-10 hours",
        strengths: insights.strengths || ["self-motivated", "goal-oriented"],
        weaknesses: insights.weaknesses || ["time management", "consistency"],
        subject: responses?.domain_of_interest || "foundational concepts"
      };

      const response = await fetch("/api/ai-mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          userData
        }),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error("AI Mentor error:", error);
      // Fallback to intelligent predefined responses
      return getFallbackResponse(userMessage);
    }
  };

  const getFallbackResponse = (userMessage: string) => {
    const learningStyle = responses?.learning_style || "visual";
    const domain = responses?.domain_of_interest || "general studies";
    const goal = responses?.learning_goal || "career development";
    const skillLevel = responses?.skill_level || "beginner";
    
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes("study technique") || lowerMessage.includes("learning method")) {
      return `Based on your ${learningStyle} learning style, I recommend: 1) Use visual aids like diagrams and charts, 2) Create mind maps for complex topics, 3) Practice active recall through flashcards. What specific subject are you studying?`;
    }
    
    if (lowerMessage.includes("weak") || lowerMessage.includes("improve")) {
      const weaknesses = insights.weaknesses?.join(", ") || "time management and consistency";
      return `I see you're working on ${weaknesses}. Here are targeted strategies: 1) Break large tasks into 25-minute focused sessions, 2) Use spaced repetition for better retention, 3) Set specific daily goals. Would you like me to focus on any particular area?`;
    }
    
    if (lowerMessage.includes("resource") || lowerMessage.includes("material")) {
      return `For ${domain} and your ${learningStyle} approach, I suggest: 1) Interactive video courses on your domain, 2) Hands-on project platforms, 3) Community forums for peer learning. What type of resource format do you prefer?`;
    }
    
    if (lowerMessage.includes("schedule") || lowerMessage.includes("time")) {
      const hours = responses?.weekly_hours || "5-10 hours";
      return `With ${hours} per week, here's an optimal schedule: 60% learning new concepts, 30% practice/projects, 10% review. Focus on your ${domain} goals while maintaining consistency. Shall I help you create a weekly plan?`;
    }
    
    if (lowerMessage.includes("career") || lowerMessage.includes("job")) {
      return `For ${goal} in ${domain}, focus on: 1) Building a portfolio of projects, 2) Networking in your field, 3) Developing both technical and soft skills. Your ${skillLevel} level is perfect for starting with foundational projects. What's your timeline?`;
    }
    
    // Default response
    return `I understand you're asking about "${userMessage}". Based on your ${learningStyle} learning style and ${domain} focus, I can help with study techniques, resource recommendations, skill development, or career guidance. What would you like to explore?`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput("");
    
    // Add user message
    setMessages(prev => [...prev, {
      role: "user",
      content: userMessage,
      timestamp: new Date()
    }]);
    
    setIsLoading(true);
    
    try {
      // Get AI response
      const aiResponse = await generateResponse(userMessage);
      
      // Add AI response
      setMessages(prev => [...prev, {
        role: "assistant",
        content: aiResponse,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      // Add error message
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I'm having trouble responding right now. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-2">AI MENTOR</h2>
        <h3 className="text-2xl font-bold text-black uppercase tracking-tighter">PERSONAL LEARNING ASSISTANT</h3>
        <p className="text-zinc-500 mt-2">Powered by your learning profile and real-time data</p>
      </div>

      <div className="border border-zinc-100 rounded-2xl bg-white flex flex-col h-[600px]">
        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((message, index) => (
            <div 
              key={index} 
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === "user" 
                    ? "bg-black text-white" 
                    : "bg-zinc-100 text-zinc-600"
                }`}>
                  {message.role === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`rounded-2xl px-4 py-3 ${
                  message.role === "user" 
                    ? "bg-black text-white rounded-br-md" 
                    : "bg-zinc-100 text-zinc-800 rounded-bl-md"
                }`}>
                  <p className="text-sm">{message.content}</p>
                  <p className={`text-[10px] mt-1 ${
                    message.role === "user" ? "text-zinc-300" : "text-zinc-500"
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-zinc-600" />
                </div>
                <div className="bg-zinc-100 text-zinc-800 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{animationDelay: "0.1s"}}></div>
                    <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{animationDelay: "0.2s"}}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input Area */}
        <div className="p-4 border-t border-zinc-100">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about study techniques, resources, or career advice..."
              className="flex-1 px-4 py-3 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="bg-black text-white rounded-lg h-12 w-12 p-0 hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              "What study techniques work best for me?",
              "How can I improve my weak areas?",
              "What resources should I focus on?",
              "Help me create a study schedule"
            ].map((suggestion, i) => (
              <button
                key={i}
                onClick={() => setInput(suggestion)}
                className="text-[10px] bg-zinc-100 hover:bg-zinc-200 text-zinc-600 px-3 py-1.5 rounded-full font-medium transition-colors"
                disabled={isLoading}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardContent({ user, profile, insights, responses }: DashboardContentProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  async function handleResetOnboarding() {
    if (confirm("Are you sure you want to reset your learning profile?")) {
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ onboarding_completed: false })
        .eq("id", user.id);

      const { error: responseError } = await supabase
        .from("questionnaire_responses")
        .delete()
        .eq("user_id", user.id);

      const { error: insightsError } = await supabase
        .from("ai_insights")
        .delete()
        .eq("user_id", user.id);

      if (!profileError && !responseError && !insightsError) {
        router.push("/onboarding");
      }
    }
  }

  const userName = profile?.full_name || user.user_metadata?.full_name || "Learner";

  // Fallback data when AI insights are not available
  const insightsData = insights || {
    learning_style: {
      primary: responses?.learning_style || "visual",
      secondary: "reading",
      description: `Based on your preference for ${responses?.learning_style || "visual"} learning and goal of ${responses?.learning_goal || "career development"}.`
    },
    study_recommendations: [
      "Start with structured video courses",
      "Practice with hands-on projects",
      "Review concepts regularly"
    ],
    resource_suggestions: [
      { type: "Video Course", name: "Fundamentals", reason: "Matches your learning preference" }
    ],
    career_paths: [
      { title: "Specialist Role", match_reason: "Aligns with your approach", skills_to_develop: ["Core Skills"] }
    ],
    strengths: ["Self-motivated", "Goal-oriented"],
    weaknesses: ["Building consistency", "Time management"],
    summary: `You prefer ${responses?.learning_style || "visual"} learning and are working toward ${responses?.learning_goal || "career growth"}.`,
    recommendations: [
      "Begin with foundational courses",
      "Set weekly learning goals",
      "Track your progress"
    ],
    skill_map: {
      technical: 65,
      analytical: 70,
      creative: 55,
      communication: 60,
      leadership: 50
    },
    roadmap: [
      {
        phase: "Foundation (0-3 months)",
        focus: "Master core concepts",
        resources: ["Basic courses", "Documentation"],
        milestones: ["Complete basics", "Build first project"]
      }
    ],
    analysis: {
      pattern: "Structured learner focused on goals",
      confidence: "Medium",
      reasoning: "Based on questionnaire responses"
    },
    created_at: new Date().toISOString()
  };

  const sidebarItems = [
    { id: "overview", label: "OVERVIEW", icon: LayoutDashboard },
    { id: "profile", label: "PROFILE", icon: User },
    { id: "roadmap", label: "LEARNING PATH", icon: Target },
    { id: "quiz", label: "PRACTICE", icon: Brain }, 
    { id: "analytics", label: "PROGRESS", icon: BarChart3 },
    { id: "ai", label: "AI MENTOR", icon: Zap },
    { id: "settings", label: "SETTINGS", icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-12">
            <div>
              <h2 className="text-sm font-bold text-muted uppercase tracking-[0.3em] mb-2">SYSTEM OVERVIEW</h2>
              <h1 className="text-4xl font-bold text-title uppercase tracking-tighter">WELCOME BACK, {userName.toUpperCase()}.</h1>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-subheading font-semibold">Learning Goal</h3>
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-heading font-bold text-lg">{responses?.learning_goal || "Not Set"}</p>
                <p className="text-muted text-sm mt-2">Your primary objective</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-subheading font-semibold">Skill Level</h3>
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-heading font-bold text-lg">{responses?.skill_level || "Beginner"}</p>
                <p className="text-muted text-sm mt-2">Current confidence level</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-subheading font-semibold">Learning Style</h3>
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-heading font-bold text-lg">{responses?.learning_style || "Visual"}</p>
                <p className="text-muted text-sm mt-2">Preferred learning method</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-subheading font-semibold">Domain Focus</h3>
                  <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-heading font-bold text-lg">{responses?.domain_of_interest || "General"}</p>
                <p className="text-muted text-sm mt-2">Area of interest</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {sidebarItems.slice(1).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className="p-4 border border-zinc-100 bg-white rounded-lg text-center hover:bg-zinc-50 transition-colors group"
                >
                  <item.icon className="w-6 h-6 text-black mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold uppercase tracking-widest text-black">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case "profile":
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-title mb-2">LEARNER PROFILE</h1>
              <p className="text-content">Your personalized learning profile and insights.</p>
            </div>
                  
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6 text-center hover:shadow-lg transition-all">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-subheading font-semibold mb-2">Education Level</h3>
                <p className="text-heading text-xl font-bold">{responses?.education_level || "Not Set"}</p>
              </div>
                    
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6 text-center hover:shadow-lg transition-all">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-subheading font-semibold mb-2">Domain Focus</h3>
                <p className="text-heading text-xl font-bold">{responses?.domain_of_interest || "General"}</p>
              </div>
                    
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 text-center hover:shadow-lg transition-all">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-subheading font-semibold mb-2">Learning Style</h3>
                <p className="text-heading text-xl font-bold uppercase">{responses?.learning_style || "Visual"}</p>
              </div>
            </div>
                  
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-6">
                <h3 className="text-heading font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-indigo-500" />
                  Your Strengths
                </h3>
                <div className="flex flex-wrap gap-2">
                  {insightsData.strengths.map((s, i) => (
                    <span key={i} className="px-4 py-2 bg-white border border-indigo-100 text-subheading text-sm font-medium rounded-full hover:shadow-sm transition-all">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
                    
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-6">
                <h3 className="text-heading font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-orange-500" />
                  Areas for Growth
                </h3>
                <div className="flex flex-wrap gap-2">
                  {insightsData.weaknesses.map((w, i) => (
                    <span key={i} className="px-4 py-2 bg-white border border-orange-100 text-subheading text-sm font-medium rounded-full opacity-90 hover:shadow-sm transition-all">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
                  
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 rounded-xl p-6">
              <h3 className="text-heading font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-500" />
                AI Profile Summary
              </h3>
              <div className="bg-white rounded-lg p-6 border border-pink-100">
                <p className="text-content leading-relaxed italic">
                  "{insightsData.summary}"
                </p>
              </div>
            </div>
          </div>
        );

      case "subjects":
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-2">SUBJECTS</h2>
              <h3 className="text-2xl font-bold text-black uppercase tracking-tighter">YOUR CURRENT FOCUS</h3>
            </div>

            <Card className="border-zinc-100 shadow-none hover-glow transition-all">
              <CardHeader className="pb-4">
                <Badge variant="outline" className="w-fit border-zinc-200 text-zinc-500 uppercase text-[10px]">ACTIVE</Badge>
                <CardTitle className="text-2xl pt-2">{responses?.domain_of_interest || "GENERAL STUDIES"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-500 mb-6">Focused on achieving your goal of: {responses?.learning_goal}</p>
                
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">SKILL MAP</h4>
                  <div className="space-y-3">
                    {Object.entries(insightsData.skill_map).map(([skill, value]) => (
                      <div key={skill} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                          <span>{skill}</span>
                          <span>{value}%</span>
                        </div>
                        <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-black rounded-full transition-all duration-1000"
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "learning-style":
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-2">LEARNING STYLE</h2>
              <h3 className="text-2xl font-bold text-black uppercase tracking-tighter">YOUR PREFERRED APPROACH</h3>
            </div>

            <div className="p-12 bg-white border border-zinc-100 rounded-2xl space-y-8">
              <div className="text-center">
                <h3 className="text-xl font-bold mb-2">PRIMARY: {insightsData.learning_style.primary?.toUpperCase() || "ANALYZING..."}</h3>
                <p className="text-zinc-600 italic">"{insightsData.learning_style.description}"</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-zinc-100">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">RECOMMENDED TECHNIQUES</h4>
                  <ul className="space-y-3">
                    {insightsData.study_recommendations.slice(0, 3).map((r, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-zinc-600">
                        <div className="w-1.5 h-1.5 bg-black rounded-full mt-2 flex-shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">BEST RESOURCES</h4>
                  <ul className="space-y-3">
                    {insightsData.resource_suggestions.slice(0, 3).map((r, i) => (
                      <li key={i} className="text-sm text-zinc-600">
                        <span className="font-bold">{r.type}:</span> {r.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case "recommendations":
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-2">RECOMMENDATIONS</h2>
              <h3 className="text-2xl font-bold text-black uppercase tracking-tighter">YOUR NEXT STEPS</h3>
            </div>

            <div className="space-y-6">
              <div className="p-8 border-2 border-black rounded-lg bg-white">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-4">IMMEDIATE FOCUS</h3>
                <p className="text-xl font-bold uppercase tracking-tight">
                  {insightsData.recommendations[0] || "CONTINUE EXPLORING BASICS"}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 border border-zinc-100 rounded-lg space-y-4 hover-glow bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">LEARNING GAPS</h3>
                  <ul className="space-y-3">
                    {insightsData.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                        <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full" />
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-8 border border-zinc-100 rounded-lg space-y-4 hover-glow bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">ACTION ITEMS</h3>
                  <ul className="space-y-3">
                    {insightsData.recommendations.slice(1, 4).map((r, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                        <div className="w-1.5 h-1.5 bg-black rounded-full" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case "analysis":
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-2">ANALYSIS</h2>
              <h3 className="text-2xl font-bold text-black uppercase tracking-tighter">DEEP INSIGHTS</h3>
            </div>

            <div className="space-y-8">
              <div className="p-8 border border-zinc-100 rounded-lg bg-white">
                <h3 className="text-xs font-bold uppercase tracking-widest text-black mb-4">PROFILE SUMMARY</h3>
                <p className="text-zinc-600 leading-relaxed italic">
                  "{insightsData.summary}"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 border border-zinc-100 rounded-lg bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-black mb-4">ANALYSIS PATTERN</h3>
                  <p className="text-sm text-zinc-600 mb-2"><span className="font-bold">Pattern:</span> {insightsData.analysis.pattern || "—"}</p>
                  <p className="text-sm text-zinc-600 mb-2"><span className="font-bold">Confidence:</span> {insightsData.analysis.confidence || "—"}</p>
                  <p className="text-sm text-zinc-600"><span className="font-bold">Reasoning:</span> {insightsData.analysis.reasoning || "—"}</p>
                </div>
                <div className="p-8 border border-zinc-100 rounded-lg bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-black mb-4">ROADMAP PREVIEW</h3>
                  <div className="space-y-4">
                    {insightsData.roadmap.slice(0, 2).map((phase, i) => (
                      <div key={i} className="border-l-2 border-black pl-4">
                        <h4 className="font-bold uppercase tracking-widest text-xs mb-1">{phase.phase}</h4>
                        <p className="text-sm text-zinc-600 mb-2">{phase.focus}</p>
                        <div className="flex flex-wrap gap-1">
                          {phase.milestones.slice(0, 2).map((m, j) => (
                            <span key={j} className="text-[8px] bg-zinc-100 px-2 py-1 rounded uppercase font-bold">
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "roadmap":
        return (
          <div className="p-8">
            <RoadmapContent user={user} />
          </div>
        );
      
      case "quiz":
        return (
          <div className="p-8">
            <QuizContent user={user} />
          </div>
        );
      
      case "analytics":
        return (
          <div className="p-8">
            <AnalyticsContent user={user} />
          </div>
        );
      
      case "settings":
        return (
          <div className="p-8">
            <SettingsContent user={user} />
          </div>
        );
      
      case "ai":
        return (
          <AIPanel 
            user={user} 
            profile={profile} 
            responses={responses} 
            insights={insightsData} 
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex fixed left-0 top-0 h-full w-64 border-r border-blue-100 bg-white z-40">
        <div className="flex flex-col w-full p-6">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-sm flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl text-title tracking-tighter uppercase">LearnPath AI</span>
            </div>
            <p className="text-xs text-muted uppercase tracking-widest font-medium">SYSTEM DASHBOARD</p>
          </div>

          <nav className="flex-1 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded transition-all ${
                  activeTab === item.id
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                    : "text-content hover:bg-blue-50"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-zinc-100">
            <Button 
              variant="outline" 
              onClick={handleResetOnboarding}
              className="w-full mb-3 border-zinc-200 text-zinc-500 hover:text-black hover:border-black rounded-none h-10 px-4 uppercase tracking-widest text-[10px] font-bold transition-all"
            >
              <RotateCcw className="w-3 h-3 mr-2" />
              RESET DATA
            </Button>
            <Button 
              variant="outline" 
              onClick={handleSignOut}
              className="w-full border-zinc-200 text-zinc-500 hover:text-black hover:border-black rounded-none h-10 px-4 uppercase tracking-widest text-[10px] font-bold transition-all"
            >
              <LogOut className="w-3 h-3 mr-2" />
              EXIT SYSTEM
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-zinc-100 z-50">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-black tracking-tighter uppercase">LearnPath AI</span>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-white border-b border-zinc-100">
            <div className="p-4 space-y-2">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors ${
                    activeTab === item.id
                      ? "bg-black text-white"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-black"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-widest">{item.label}</span>
                </button>
              ))}
              
              <div className="pt-4 border-t border-zinc-100 space-y-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    handleResetOnboarding();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full border-zinc-200 text-zinc-500 hover:text-black hover:border-black rounded-none h-10 px-4 uppercase tracking-widest text-[10px] font-bold transition-all"
                >
                  <RotateCcw className="w-3 h-3 mr-2" />
                  RESET DATA
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    handleSignOut();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full border-zinc-200 text-zinc-500 hover:text-black hover:border-black rounded-none h-10 px-4 uppercase tracking-widest text-[10px] font-bold transition-all"
                >
                  <LogOut className="w-3 h-3 mr-2" />
                  EXIT SYSTEM
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 fade-in">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}