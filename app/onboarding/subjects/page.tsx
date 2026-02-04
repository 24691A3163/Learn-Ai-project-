"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronRight,
  AlertCircle,
  Target
} from "lucide-react";

type Subject = {
  id: string;
  name: string;
  marks: number;
};

export default function SubjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: "1", name: "Mathematics", marks: 70 },
    { id: "2", name: "Physics", marks: 65 }
  ]);
  
  const [newSubject, setNewSubject] = useState("");
  const [newMarks, setNewMarks] = useState(50);

  const predefinedSubjects = [
    "Mathematics",
    "Physics", 
    "Chemistry",
    "Computer Science",
    "English",
    "Data Structures",
    "Machine Learning",
    "Biology",
    "History",
    "Geography"
  ];

  const addSubject = () => {
    if (!newSubject.trim()) return;
    
    const subject: Subject = {
      id: Date.now().toString(),
      name: newSubject.trim(),
      marks: newMarks
    };
    
    setSubjects([...subjects, subject]);
    setNewSubject("");
    setNewMarks(50);
  };

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(subject => subject.id !== id));
  };

  const updateMarks = (id: string, marks: number) => {
    setSubjects(subjects.map(subject => 
      subject.id === id ? {...subject, marks} : subject
    ));
  };

  const handleSubmit = async () => {
    if (subjects.length === 0) {
      setError("Please add at least one subject");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      // Save subjects data
      const { error: responseError } = await supabase
        .from("questionnaire_responses")
        .upsert({
          user_id: user.id,
          subjects: subjects.map(s => ({ subject: s.name, marks: s.marks })),
          updated_at: new Date().toISOString()
        });
      
      if (responseError) throw responseError;
      
      // Navigate to learning style page
      router.push("/onboarding/learning-style");
      
    } catch (error) {
      console.error("Error saving subjects:", error);
      setError("Failed to save subjects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto pt-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Subject Knowledge</h1>
          <p className="text-gray-600">Tell us about your current subject proficiency levels</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Step 2 of 4</span>
            <span>Subject Knowledge</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-500 to-teal-600 h-2 rounded-full transition-all duration-500"
              style={{ width: "50%" }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Subjects Section */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Plus className="w-5 h-5 text-green-500" />
                Add Subjects
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Predefined Subjects */}
              <div>
                <Label className="text-gray-700 mb-2 block">Quick Add:</Label>
                <div className="grid grid-cols-2 gap-2">
                  {predefinedSubjects.map((subject) => (
                    <Button
                      key={subject}
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (!subjects.find(s => s.name === subject)) {
                          setSubjects([...subjects, {
                            id: Date.now().toString() + subject,
                            name: subject,
                            marks: 50
                          }]);
                        }
                      }}
                      className="text-sm h-10 border-green-200 hover:bg-green-50"
                    >
                      {subject}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom Subject */}
              <div className="pt-4 border-t">
                <Label className="text-gray-700 mb-2 block">Add Custom Subject:</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="Enter subject name"
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={newMarks}
                    onChange={(e) => setNewMarks(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                    placeholder="Marks"
                    className="w-20"
                    min="0"
                    max="100"
                  />
                  <Button 
                    type="button" 
                    onClick={addSubject}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subjects List */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Target className="w-5 h-5 text-teal-500" />
                Your Subjects ({subjects.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              )}

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {subjects.map((subject) => (
                  <div 
                    key={subject.id} 
                    className="p-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg border border-green-100"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold text-gray-800">{subject.name}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSubject(subject.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Proficiency Level</span>
                        <Badge 
                          className={`${
                            subject.marks >= 80 ? "bg-green-100 text-green-800" :
                            subject.marks >= 60 ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }`}
                        >
                          {subject.marks}/100
                        </Badge>
                      </div>
                      
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={subject.marks}
                        onChange={(e) => updateMarks(subject.id, parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Beginner</span>
                        <span>Expert</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {subjects.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No subjects added yet</p>
                  <p className="text-sm">Add subjects using the form on the left</p>
                </div>
              )}

              <Button 
                onClick={handleSubmit}
                disabled={loading || subjects.length === 0}
                className="w-full mt-6 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white py-3 text-lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    Continue to Learning Style
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}