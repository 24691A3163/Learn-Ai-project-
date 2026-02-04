import { NextResponse } from "next/server";
import type { QuestionnaireResponse } from "@/lib/questionnaire-data";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request: Request) {
  try {
    const { responses } = (await request.json()) as {
      responses: QuestionnaireResponse;
    };

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const prompt = `Based on the following questionnaire responses about learning preferences, analyze the user's learning style and provide personalized recommendations.

Questionnaire Responses:
${JSON.stringify(responses, null, 2)}

Please provide a JSON response with the following structure:
{
  "learning_style": {
    "primary": "The primary learning style (visual/auditory/reading/kinesthetic)",
    "secondary": "The secondary learning style",
    "description": "A 2-3 sentence description of their learning profile"
  },
  "study_recommendations": [
    "Specific recommendation 1",
    "Specific recommendation 2",
    "Specific recommendation 3",
    "Specific recommendation 4",
    "Specific recommendation 5"
  ],
  "resource_suggestions": [
    {
      "type": "Resource type (e.g., Video Course, Book, App)",
      "name": "Specific resource name",
      "reason": "Why this matches their style"
    }
  ],
  "career_paths": [
    {
      "title": "Career title",
      "match_reason": "Why this suits their learning style",
      "skills_to_develop": ["skill1", "skill2"]
    }
  ],
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "summary": "A concise summary of their learning profile and potential",
  "skill_map": {
    "technical": 75,
    "analytical": 60,
    "creative": 45,
    "communication": 80,
    "leadership": 55
  },
  "roadmap": [
    {
      "phase": "Foundation (0-3 months)",
      "focus": "Master core concepts",
      "resources": ["Resource 1", "Resource 2"],
      "milestones": ["Milestone 1", "Milestone 2"]
    },
    {
      "phase": "Application (3-6 months)",
      "focus": "Apply knowledge to real projects",
      "resources": ["Resource 3", "Resource 4"],
      "milestones": ["Milestone 3", "Milestone 4"]
    }
  ],
  "analysis": {
    "pattern": "Identified learning pattern from responses",
    "confidence": "High/Medium/Low",
    "reasoning": "Why this analysis was made"
  }
}

Provide exactly 5 study recommendations, 4 resource suggestions, 3 career paths, 3 strengths, and 2 weaknesses. Be specific and actionable. Include realistic skill percentages (0-100) and a 2-phase roadmap.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("Gemini API error:", error);
      
      // Return fallback data when API fails
      return NextResponse.json({
        learning_style: {
          primary: responses.q1 || "visual",
          secondary: "reading",
          description: `Based on your preference for ${responses.q1 || "visual"} learning and goal of ${responses.q8 || "career development"}.`
        },
        study_recommendations: [
          "Start with structured video courses",
          "Practice with hands-on projects",
          "Join study groups for discussion",
          "Review concepts regularly",
          "Apply learning to real-world scenarios"
        ],
        resource_suggestions: [
          { type: "Video Course", name: "Fundamentals in your domain", reason: "Matches your learning preference" },
          { type: "Practice Platform", name: "Interactive exercises", reason: "Reinforces understanding" }
        ],
        career_paths: [
          { title: "Specialist Role", match_reason: "Aligns with your focused approach", skills_to_develop: ["Technical Skills", "Problem Solving"] }
        ],
        strengths: ["Self-motivated", "Goal-oriented"],
        weaknesses: ["May need more practice", "Time management"],
        summary: `You prefer ${responses.q1 || "visual"} learning and are working toward ${responses.q8 || "career growth"}. Focus on structured learning and practical application.`,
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
            focus: "Master core concepts in your domain",
            resources: ["Basic courses", "Documentation"],
            milestones: ["Complete basics", "Build first project"]
          },
          {
            phase: "Application (3-6 months)",
            focus: "Apply knowledge to real projects",
            resources: ["Advanced courses", "Portfolio projects"],
            milestones: ["Deploy project", "Get feedback"]
          }
        ],
        analysis: {
          pattern: "Structured learner focused on career goals",
          confidence: "Medium",
          reasoning: "Based on questionnaire responses about learning preferences and objectives"
        }
      });
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      return NextResponse.json(
        { error: "No content generated" },
        { status: 500 }
      );
    }

    // Extract JSON from the response (handle markdown code blocks)
    let jsonStr = textContent;
    const jsonMatch = textContent.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const insights = JSON.parse(jsonStr.trim());

    // Format the response to match the database schema and component expectations
    const formattedInsights = {
      learning_style: insights.learning_style || {
        primary: "visual",
        secondary: "reading",
        description: insights.summary || ""
      },
      study_recommendations: insights.study_recommendations || insights.recommendations || [],
      resource_suggestions: insights.resource_suggestions || [],
      career_paths: insights.career_paths || [],
      strengths: insights.strengths || [],
      weaknesses: insights.weaknesses || [],
      summary: insights.summary || (insights.learning_style ? insights.learning_style.description : ""),
      recommendations: insights.study_recommendations || insights.recommendations || [],
      skill_map: insights.skill_map || {
        technical: 50,
        analytical: 50,
        creative: 50,
        communication: 50,
        leadership: 50
      },
      roadmap: insights.roadmap || [],
      analysis: insights.analysis || {
        pattern: "Not enough data",
        confidence: "Low",
        reasoning: "Insufficient responses to determine pattern"
      }
    };

    return NextResponse.json(formattedInsights);
  } catch (error) {
    console.error("Error generating insights:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
