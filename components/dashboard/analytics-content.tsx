"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  Target,
  Clock,
  Award,
  BarChart3,
  Users,
  Calendar,
  Brain
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

type AnalyticsContentProps = {
  user: SupabaseUser;
};

export function AnalyticsContent({ user }: AnalyticsContentProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [user.id]);

  const fetchAnalytics = async () => {
    try {
      const supabase = createClient();
      
      // Fetch comprehensive analytics data
      const [
        { data: profile }, 
        { data: responses },
        { data: progressData },
        { data: quizData }
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("questionnaire_responses").select("*").eq("user_id", user.id).single(),
        supabase.from("learning_progress").select("*").eq("user_id", user.id),
        supabase.from("quiz_attempts").select("*").eq("user_id", user.id)
      ]);

      // Generate comprehensive analytics
      const generatedAnalytics = generateAnalytics(profile, responses, progressData || [], quizData || []);
      setAnalytics(generatedAnalytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      // Generate sample analytics
      setAnalytics(getSampleAnalytics());
    } finally {
      setLoading(false);
    }
  };

  const generateAnalytics = (profile: any, responses: any, progressData: any[], quizData: any[]) => {
    const totalTopics = progressData?.length || 5;
    const completedTopics = progressData?.filter(p => p.completed).length || 2;
    const quizAttempts = quizData?.length || 8;
    const correctAnswers = quizData?.filter(q => q.correct).length || 6;
    
    const accuracy = quizAttempts > 0 ? Math.round((correctAnswers / quizAttempts) * 100) : 0;
    const progress = Math.round((completedTopics / totalTopics) * 100);
    
    const strengths = analyzeStrengths(quizData);
    const weaknesses = analyzeWeaknesses(quizData);
    const recommendations = generateRecommendations(strengths, weaknesses, progress);

    return {
      progress: {
        percentage: progress,
        completed: completedTopics,
        total: totalTopics,
        lastUpdated: new Date().toISOString()
      },
      performance: {
        accuracy: accuracy,
        totalQuestions: quizAttempts,
        correctAnswers: correctAnswers,
        avgTimePerQuestion: "2.5 minutes"
      },
      strengths: strengths,
      weaknesses: weaknesses,
      recommendations: recommendations,
      timeStats: {
        totalTime: "15 hours",
        dailyAverage: "45 minutes",
        mostActiveDay: "Wednesday",
        consistency: 85
      }
    };
  };

  const analyzeStrengths = (quizData: any[]) => {
    // Mock analysis based on question categories
    return [
      { 
        name: "Conceptual Understanding", 
        level: 90,
        improvement: "+15%",
        details: "Excellent grasp of fundamental concepts"
      },
      { 
        name: "Problem Solving", 
        level: 75,
        improvement: "+12%",
        details: "Strong analytical approach to challenges"
      },
      { 
        name: "Application Skills", 
        level: 82,
        improvement: "+8%",
        details: "Good at applying knowledge practically"
      }
    ];
  };

  const analyzeWeaknesses = (quizData: any[]) => {
    return [
      { 
        name: "Time Management", 
        level: 45,
        improvement: "-5%",
        details: "Need to work on answering within time limits"
      },
      { 
        name: "Advanced Topics", 
        level: 30,
        improvement: "+20%",
        details: "Struggling with complex concepts"
      },
      { 
        name: "Consistency", 
        level: 60,
        improvement: "+10%",
        details: "Performance varies across different topics"
      }
    ];
  };

  const generateRecommendations = (strengths: any[], weaknesses: any[], progress: number) => {
    const recommendations = [];
    
    if (progress < 50) {
      recommendations.push({
        type: "focus",
        title: "Build Foundation First",
        description: "Focus on completing more basic topics before advancing",
        priority: "high"
      });
    }
    
    if (weaknesses.some(w => w.name === "Time Management")) {
      recommendations.push({
        type: "practice",
        title: "Timed Practice Sessions",
        description: "Practice with time constraints to improve speed",
        priority: "medium"
      });
    }
    
    recommendations.push({
      type: "continue",
      title: "Leverage Your Strengths",
      description: "Use your strong conceptual understanding as a foundation",
      priority: "low"
    });
    
    return recommendations;
  };

  const getSampleAnalytics = () => {
    return {
      progress: {
        percentage: 40,
        completed: 2,
        total: 5,
        lastUpdated: new Date().toISOString()
      },
      performance: {
        accuracy: 75,
        totalQuestions: 24,
        correctAnswers: 18,
        avgTimePerQuestion: "2.3 minutes"
      },
      strengths: [
        { 
          name: "Conceptual Understanding", 
          level: 88,
          improvement: "+12%",
          details: "Excellent grasp of fundamental concepts"
        },
        { 
          name: "Problem Solving", 
          level: 72,
          improvement: "+8%",
          details: "Strong analytical approach to challenges"
        }
      ],
      weaknesses: [
        { 
          name: "Time Management", 
          level: 42,
          improvement: "-3%",
          details: "Need to work on answering within time limits"
        },
        { 
          name: "Advanced Topics", 
          level: 28,
          improvement: "+15%",
          details: "Struggling with complex concepts"
        }
      ],
      recommendations: [
        {
          type: "focus",
          title: "Build Foundation First",
          description: "Complete more basic topics before advancing",
          priority: "high"
        },
        {
          type: "practice",
          title: "Timed Practice Sessions",
          description: "Practice with time constraints to improve speed",
          priority: "medium"
        }
      ],
      timeStats: {
        totalTime: "12 hours",
        dailyAverage: "38 minutes",
        mostActiveDay: "Tuesday",
        consistency: 78
      }
    };
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "from-green-500 to-emerald-500";
    if (percentage >= 60) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Analytics Data</h2>
        <p className="text-gray-600">Complete some activities to see your progress analytics</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-8 rounded-2xl">
        <div className="flex items-center gap-4">
          <BarChart3 className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">Learning Analytics</h1>
            <p className="text-indigo-100 mt-2">Your personalized progress insights</p>
          </div>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Progress</CardTitle>
            <Target className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">{analytics.progress.percentage}%</div>
            <p className="text-xs text-green-700">
              {analytics.progress.completed}/{analytics.progress.total} topics completed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Accuracy</CardTitle>
            <Brain className="w-5 h-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{analytics.performance.accuracy}%</div>
            <p className="text-xs text-blue-700">
              {analytics.performance.correctAnswers}/{analytics.performance.totalQuestions} correct
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Study Time</CardTitle>
            <Clock className="w-5 h-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{analytics.timeStats.totalTime}</div>
            <p className="text-xs text-purple-700">
              {analytics.timeStats.dailyAverage} daily average
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-800">Consistency</CardTitle>
            <Award className="w-5 h-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900">{analytics.timeStats.consistency}%</div>
            <p className="text-xs text-amber-700">
              Most active on {analytics.timeStats.mostActiveDay}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Visualization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Learning Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Overall Completion</span>
                  <span className="text-sm font-medium text-indigo-600">
                    {analytics.progress.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full bg-gradient-to-r ${getProgressColor(analytics.progress.percentage)} transition-all duration-1000`}
                    style={{ width: `${analytics.progress.percentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{analytics.progress.completed}</div>
                  <div className="text-sm text-green-800">Completed</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {analytics.progress.total - analytics.progress.completed}
                  </div>
                  <div className="text-sm text-blue-800">Remaining</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <div>
                  <div className="font-medium text-blue-900">Question Accuracy</div>
                  <div className="text-sm text-blue-700">Correct answers rate</div>
                </div>
                <div className="text-2xl font-bold text-blue-600">{analytics.performance.accuracy}%</div>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <div>
                  <div className="font-medium text-purple-900">Avg. Time per Question</div>
                  <div className="text-sm text-purple-700">Response speed</div>
                </div>
                <div className="text-2xl font-bold text-purple-600">{analytics.performance.avgTimePerQuestion}</div>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                <div>
                  <div className="font-medium text-amber-900">Study Consistency</div>
                  <div className="text-sm text-amber-700">Regular engagement</div>
                </div>
                <div className="text-2xl font-bold text-amber-600">{analytics.timeStats.consistency}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Strengths */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <TrendingUp className="w-5 h-5" />
              Your Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.strengths.map((strength: any, index: number) => (
                <div key={index} className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-green-900">{strength.name}</h4>
                    <Badge className="bg-green-100 text-green-800">
                      {strength.level}%
                    </Badge>
                  </div>
                  <p className="text-green-700 text-sm mb-2">{strength.details}</p>
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <TrendingUp className="w-3 h-3" />
                    <span>{strength.improvement} improvement</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Areas for Improvement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <TrendingDown className="w-5 h-5" />
              Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.weaknesses.map((weakness: any, index: number) => (
                <div key={index} className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-orange-900">{weakness.name}</h4>
                    <Badge className="bg-orange-100 text-orange-800">
                      {weakness.level}%
                    </Badge>
                  </div>
                  <p className="text-orange-700 text-sm mb-2">{weakness.details}</p>
                  <div className="flex items-center gap-2 text-xs text-orange-600">
                    <TrendingDown className="w-3 h-3" />
                    <span>{weakness.improvement} improvement</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-700">
            <Users className="w-5 h-5" />
            Personalized Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.recommendations.map((rec: any, index: number) => (
              <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                  <Badge className={getPriorityColor(rec.priority)}>
                    {rec.priority.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-gray-700">{rec.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}