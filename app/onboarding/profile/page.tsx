"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  User,
  Mail,
  Calendar,
  School,
  MapPin,
  Globe,
  ChevronRight,
  AlertCircle
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    age: "",
    educationLevel: "",
    institutionName: "",
    currentYear: "",
    country: "",
    preferredLanguage: "English"
  });

  const educationLevels = [
    "School",
    "Diploma", 
    "Undergraduate",
    "Postgraduate"
  ];

  const languages = [
    "English",
    "Spanish",
    "French",
    "German",
    "Chinese",
    "Hindi",
    "Arabic"
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    if (!formData.age || parseInt(formData.age) < 5 || parseInt(formData.age) > 100) {
      newErrors.age = "Valid age is required (5-100)";
    }
    
    if (!formData.educationLevel) {
      newErrors.educationLevel = "Education level is required";
    }
    
    if (!formData.institutionName.trim()) {
      newErrors.institutionName = "Institution name is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      // Save profile data
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          full_name: formData.fullName,
          age: parseInt(formData.age),
          education_level: formData.educationLevel,
          institution_name: formData.institutionName,
          current_year: formData.currentYear,
          country: formData.country,
          preferred_language: formData.preferredLanguage,
          updated_at: new Date().toISOString()
        });
      
      if (profileError) throw profileError;
      
      // Navigate to subjects page
      router.push("/onboarding/subjects");
      
    } catch (error) {
      console.error("Error saving profile:", error);
      setErrors({ submit: "Failed to save profile. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Profile Details</h1>
          <p className="text-gray-600">Tell us about yourself to personalize your learning experience</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Step 1 of 4</span>
            <span>Profile Details</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: "25%" }}
            ></div>
          </div>
        </div>

        {/* Form */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <User className="w-5 h-5 text-blue-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {errors.submit && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-red-700 text-sm">{errors.submit}</span>
                </div>
              )}

              {/* Full Name */}
              <div>
                <Label htmlFor="fullName" className="flex items-center gap-2 text-gray-700">
                  <User className="w-4 h-4" />
                  Full Name *
                </Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className={`mt-1 ${errors.fullName ? "border-red-500" : "border-gray-300"}`}
                  placeholder="Enter your full name"
                />
                {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="flex items-center gap-2 text-gray-700">
                  <Mail className="w-4 h-4" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  readOnly
                  className="mt-1 bg-gray-50 border-gray-200"
                  placeholder="Your email from login"
                />
                <p className="text-gray-500 text-sm mt-1">This is read-only from your login</p>
              </div>

              {/* Age */}
              <div>
                <Label htmlFor="age" className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-4 h-4" />
                  Age *
                </Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({...formData, age: e.target.value})}
                  className={`mt-1 ${errors.age ? "border-red-500" : "border-gray-300"}`}
                  placeholder="Enter your age"
                  min="5"
                  max="100"
                />
                {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
              </div>

              {/* Education Level */}
              <div>
                <Label className="flex items-center gap-2 text-gray-700 mb-2">
                  <School className="w-4 h-4" />
                  Education Level *
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  {educationLevels.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData({...formData, educationLevel: level})}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        formData.educationLevel === level
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                {errors.educationLevel && <p className="text-red-500 text-sm mt-1">{errors.educationLevel}</p>}
              </div>

              {/* Institution Name */}
              <div>
                <Label htmlFor="institutionName" className="flex items-center gap-2 text-gray-700">
                  <School className="w-4 h-4" />
                  School/College Name *
                </Label>
                <Input
                  id="institutionName"
                  value={formData.institutionName}
                  onChange={(e) => setFormData({...formData, institutionName: e.target.value})}
                  className={`mt-1 ${errors.institutionName ? "border-red-500" : "border-gray-300"}`}
                  placeholder="Enter your institution name"
                />
                {errors.institutionName && <p className="text-red-500 text-sm mt-1">{errors.institutionName}</p>}
              </div>

              {/* Current Year */}
              <div>
                <Label htmlFor="currentYear" className="text-gray-700">Current Year / Grade</Label>
                <Input
                  id="currentYear"
                  value={formData.currentYear}
                  onChange={(e) => setFormData({...formData, currentYear: e.target.value})}
                  className="mt-1 border-gray-300"
                  placeholder="e.g., 2nd Year, 12th Grade, etc."
                />
              </div>

              {/* Country */}
              <div>
                <Label htmlFor="country" className="flex items-center gap-2 text-gray-700">
                  <MapPin className="w-4 h-4" />
                  Country
                </Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  className="mt-1 border-gray-300"
                  placeholder="Auto-detected or enter manually"
                />
              </div>

              {/* Preferred Language */}
              <div>
                <Label className="flex items-center gap-2 text-gray-700 mb-2">
                  <Globe className="w-4 h-4" />
                  Preferred Language
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setFormData({...formData, preferredLanguage: lang})}
                      className={`p-2 rounded-lg border transition-all text-sm ${
                        formData.preferredLanguage === lang
                          ? "border-purple-500 bg-purple-50 text-purple-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 text-lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    Continue
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}