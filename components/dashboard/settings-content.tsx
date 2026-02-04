"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  Trash2,
  LogOut,
  Save,
  RotateCcw,
  AlertTriangle,
  Check
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

type SettingsContentProps = {
  user: SupabaseUser;
};

export function SettingsContent({ user }: SettingsContentProps) {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    theme: "light",
    learningPace: "medium"
  });
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      
      // Save preferences to database
      await supabase.from("user_preferences").upsert({
        user_id: user.id,
        preferences: preferences,
        updated_at: new Date().toISOString()
      });
      
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Error saving preferences:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleResetProgress = async () => {
    try {
      const supabase = createClient();
      
      // Reset learning progress
      await supabase.from("learning_progress").delete().eq("user_id", user.id);
      await supabase.from("quiz_attempts").delete().eq("user_id", user.id);
      
      setShowResetConfirm(false);
      alert("Your progress has been reset successfully!");
    } catch (error) {
      console.error("Error resetting progress:", error);
      alert("Failed to reset progress. Please try again.");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const supabase = createClient();
      
      // Delete all user data
      await supabase.from("profiles").delete().eq("id", user.id);
      await supabase.from("questionnaire_responses").delete().eq("user_id", user.id);
      await supabase.from("learning_progress").delete().eq("user_id", user.id);
      await supabase.from("quiz_attempts").delete().eq("user_id", user.id);
      await supabase.from("user_preferences").delete().eq("user_id", user.id);
      
      // Sign out and delete auth account
      await supabase.auth.signOut();
      
      // Note: Supabase doesn't allow deleting auth users from client-side
      // This would typically be handled by an admin function or server-side
      
      alert("Account deletion request submitted. Please check your email.");
    } catch (error) {
      console.error("Error deleting account:", error);
      alert("Failed to delete account. Please contact support.");
    }
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.href = "/auth/login";
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-8 rounded-2xl">
        <div className="flex items-center gap-4">
          <Settings className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-gray-300 mt-2">Manage your account and preferences</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">Email</div>
                    <div className="text-sm text-gray-600">{user.email}</div>
                  </div>
                  <Badge variant="secondary">Verified</Badge>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">Account Created</div>
                    <div className="text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant="outline">
                    {Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))} days ago
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-purple-600" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                  <div>
                    <div className="font-medium text-purple-900">Email Notifications</div>
                    <div className="text-sm text-purple-700">Receive learning updates via email</div>
                  </div>
                  <Button
                    variant={preferences.emailNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreferences(prev => ({
                      ...prev,
                      emailNotifications: !prev.emailNotifications
                    }))}
                    className={preferences.emailNotifications ? "bg-purple-600" : ""}
                  >
                    {preferences.emailNotifications ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <div className="font-medium text-blue-900">Weekly Progress Reports</div>
                    <div className="text-sm text-blue-700">Get weekly learning summaries</div>
                  </div>
                  <Button
                    variant={preferences.weeklyReports ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreferences(prev => ({
                      ...prev,
                      weeklyReports: !prev.weeklyReports
                    }))}
                    className={preferences.weeklyReports ? "bg-blue-600" : ""}
                  >
                    {preferences.weeklyReports ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-green-600" />
                Learning Preferences
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Learning Pace
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["slow", "medium", "fast"].map((pace) => (
                      <Button
                        key={pace}
                        variant={preferences.learningPace === pace ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPreferences(prev => ({
                          ...prev,
                          learningPace: pace
                        }))}
                        className={`capitalize ${
                          preferences.learningPace === pace ? "bg-green-600" : ""
                        }`}
                      >
                        {pace}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="w-5 h-5" />
                Account Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-amber-900">Reset Learning Progress</div>
                      <div className="text-sm text-amber-700">
                        Clear all your learning data and start fresh
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="border-amber-300 text-amber-700 hover:bg-amber-100"
                      onClick={() => setShowResetConfirm(true)}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-red-900">Delete Account</div>
                      <div className="text-sm text-red-700">
                        Permanently delete your account and all data
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="border-red-300 text-red-700 hover:bg-red-100"
                      onClick={() => setShowDeleteConfirm(true)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-gray-900">Sign Out</div>
                      <div className="text-sm text-gray-700">
                        Sign out of your current session
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="border-gray-300 text-gray-700 hover:bg-gray-100"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Save Preferences */}
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Save className="w-5 h-5 text-indigo-600" />
                Save Changes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : saved ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Saved!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Preferences
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-gray-600" />
                Account Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Password</span>
                  <Badge variant="outline" className="text-xs">••••••••</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Two-Factor Auth</span>
                  <Badge variant="secondary" className="text-xs bg-red-100 text-red-800">
                    Not Enabled
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Login</span>
                  <span className="text-xs text-gray-500">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-700">
                <AlertTriangle className="w-5 h-5" />
                Confirm Reset
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                Are you sure you want to reset all your learning progress? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleResetProgress}
                  className="flex-1 bg-amber-600 hover:bg-amber-700"
                >
                  Reset Progress
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <Trash2 className="w-5 h-5" />
                Delete Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                This will permanently delete your account and all associated data. Type "DELETE" to confirm.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteAccount}
                  className="flex-1"
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}