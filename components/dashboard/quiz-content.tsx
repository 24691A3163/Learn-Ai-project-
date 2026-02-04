"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb, 
  CheckCircle, 
  XCircle, 
  Brain,
  Zap,
  RotateCcw,
  Trophy
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

type Question = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
};

type QuizContentProps = {
  user: SupabaseUser;
};

export function QuizContent({ user }: QuizContentProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState<Array<{questionId: string, answer: string, correct: boolean}>>([]);

  useEffect(() => {
    generateQuestions();
  }, [user.id]);

  const generateQuestions = async () => {
    try {
      const supabase = createClient();
      
      // Fetch user profile and responses for personalized questions
      const [{ data: profile }, { data: responses }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("questionnaire_responses").select("*").eq("user_id", user.id).single()
      ]);

      // Generate adaptive questions based on user data
      const generatedQuestions = createAdaptiveQuestions(profile, responses);
      setQuestions(generatedQuestions);
    } catch (error) {
      console.error("Error generating questions:", error);
      // Fallback to sample questions
      setQuestions(getSampleQuestions());
    } finally {
      setLoading(false);
    }
  };

  const createAdaptiveQuestions = (profile: any, responses: any): Question[] => {
    const domain = responses?.domain_of_interest || "General Learning";
    const level = responses?.skill_level || "beginner";
    const learningStyle = responses?.learning_style || "visual";
    
    // Generate personalized questions based on user profile
    return [
      {
        id: "1",
        question: `Based on your interest in ${domain}, what is the most important concept to master first?`,
        options: [
          `Fundamental principles of ${domain}`,
          `Advanced techniques in ${domain}`,
          `Historical development of ${domain}`,
          `Current applications of ${domain}`
        ],
        correctAnswer: `Fundamental principles of ${domain}`,
        explanation: `Starting with fundamentals provides the strong foundation needed for advanced learning in ${domain}.`,
        difficulty: "easy",
        category: domain
      },
      {
        id: "2",
        question: `As a ${learningStyle} learner working toward ${responses?.learning_goal || "career development"}, which approach would work best for you?`,
        options: [
          `Interactive visual demonstrations`,
          `Detailed written explanations`,
          `Hands-on practical exercises`,
          `Group discussion and collaboration`
        ],
        correctAnswer: `Interactive visual demonstrations`,
        explanation: `Your ${learningStyle} learning style benefits most from visual and interactive approaches.`,
        difficulty: "medium",
        category: "Learning Methods"
      },
      {
        id: "3",
        question: `With ${responses?.weekly_hours || "5-10"} hours available per week, what is the optimal study schedule for ${domain}?`,
        options: [
          `60% theory, 30% practice, 10% review`,
          `40% theory, 40% practice, 20% projects`,
          `80% theory, 20% practice`,
          `50% practice, 50% review`
        ],
        correctAnswer: `60% theory, 30% practice, 10% review`,
        explanation: `This balanced approach maximizes your learning efficiency with the time you have available.`,
        difficulty: "hard",
        category: "Study Planning"
      }
    ];
  };

  const getSampleQuestions = (): Question[] => {
    return [
      {
        id: "1",
        question: "What is the primary goal of learning?",
        options: [
          "To memorize information",
          "To understand and apply concepts",
          "To complete assignments quickly",
          "To avoid challenging topics"
        ],
        correctAnswer: "To understand and apply concepts",
        explanation: "Learning is about comprehension and practical application, not just memorization.",
        difficulty: "easy",
        category: "Learning Fundamentals"
      },
      {
        id: "2",
        question: "Which learning approach is most effective?",
        options: [
          "Passive reading only",
          "Active practice with feedback",
          "Watching videos without engagement",
          "Rote memorization"
        ],
        correctAnswer: "Active practice with feedback",
        explanation: "Active learning with immediate feedback creates stronger neural pathways.",
        difficulty: "medium",
        category: "Learning Methods"
      },
      {
        id: "3",
        question: "How should you handle difficult concepts?",
        options: [
          "Skip them and move on",
          "Break them into smaller parts and practice",
          "Give up and study something else",
          "Memorize without understanding"
        ],
        correctAnswer: "Break them into smaller parts and practice",
        explanation: "Chunking complex concepts into manageable parts improves comprehension.",
        difficulty: "hard",
        category: "Problem Solving"
      }
    ];
  };

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return;
    setSelectedAnswer(answer);
  };

  const handleSubmit = () => {
    if (!selectedAnswer) return;
    
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    const newUserAnswers = [
      ...userAnswers,
      {
        questionId: currentQuestion.id,
        answer: selectedAnswer,
        correct: isCorrect
      }
    ];
    
    setUserAnswers(newUserAnswers);
    
    if (isCorrect) {
      setScore(score + 1);
    }
    
    setShowResult(true);
    
    // Save to database
    saveAnswer(currentQuestion.id, selectedAnswer, isCorrect);
  };

  const saveAnswer = async (questionId: string, answer: string, correct: boolean) => {
    const supabase = createClient();
    await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      question_id: questionId,
      answer_given: answer,
      correct: correct,
      timestamp: new Date().toISOString()
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setUserAnswers([]);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "hard": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getProgressPercentage = () => {
    return Math.round(((currentQuestionIndex + 1) / questions.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Questions Available</h2>
        <p className="text-gray-600">Questions are being generated based on your profile...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isQuizComplete = currentQuestionIndex === questions.length - 1 && showResult;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Brain className="w-12 h-12" />
            <div>
              <h1 className="text-3xl font-bold">Practice Quiz</h1>
              <p className="text-purple-100 mt-2">Test your knowledge and improve your skills</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{score}/{questions.length}</div>
            <div className="text-purple-100">Score</div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <div className="flex justify-between items-center mb-4">
          <span className="font-medium text-gray-700">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
            {currentQuestion.difficulty}
          </Badge>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-purple-600 to-pink-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
      </div>

      {!isQuizComplete ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Question Area */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Lightbulb className="w-6 h-6 text-yellow-500" />
                  Question
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {currentQuestion.question}
                  </h3>
                  
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = selectedAnswer === option;
                      const isCorrect = option === currentQuestion.correctAnswer;
                      const showCorrect = showResult && isCorrect;
                      const showIncorrect = showResult && isSelected && !isCorrect;
                      
                      return (
                        <button
                          key={index}
                          onClick={() => handleAnswerSelect(option)}
                          disabled={showResult}
                          className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                            showCorrect 
                              ? "border-green-500 bg-green-50 text-green-800" 
                              : showIncorrect
                              ? "border-red-500 bg-red-50 text-red-800"
                              : isSelected
                              ? "border-blue-500 bg-blue-50 text-blue-800"
                              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              showCorrect ? "bg-green-500" :
                              showIncorrect ? "bg-red-500" :
                              isSelected ? "bg-blue-500" : "bg-gray-200"
                            }`}>
                              {showCorrect && <CheckCircle className="w-4 h-4 text-white" />}
                              {showIncorrect && <XCircle className="w-4 h-4 text-white" />}
                              {isSelected && !showResult && (
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              )}
                            </div>
                            <span className="font-medium">{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {showResult && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">Explanation:</h4>
                      <p className="text-blue-800">{currentQuestion.explanation}</p>
                    </div>
                  )}

                  <div className="flex gap-4 pt-4">
                    {!showResult ? (
                      <Button
                        onClick={handleSubmit}
                        disabled={!selectedAnswer}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Submit Answer
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNext}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        {currentQuestionIndex < questions.length - 1 ? (
                          <>
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Next Question
                          </>
                        ) : (
                          <>
                            <Trophy className="w-4 h-4 mr-2" />
                            View Results
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  Performance Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current Score</span>
                    <span className="font-bold text-purple-600">{score}/{currentQuestionIndex + 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Accuracy</span>
                    <span className="font-bold text-green-600">
                      {currentQuestionIndex > 0 ? Math.round((score / (currentQuestionIndex + 1)) * 100) : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Questions Left</span>
                    <span className="font-bold text-blue-600">
                      {questions.length - currentQuestionIndex - 1}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800">
                  {currentQuestion.category}
                </Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Results Screen */
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-8 rounded-xl">
                  <div className="text-5xl font-bold mb-2">{score}/{questions.length}</div>
                  <div className="text-xl">
                    {Math.round((score / questions.length) * 100)}% Correct
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{score}</div>
                    <div className="text-green-800">Correct Answers</div>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{questions.length - score}</div>
                    <div className="text-red-800">Incorrect Answers</div>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button 
                    onClick={handleRestart}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}