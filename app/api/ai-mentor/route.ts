import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { message, userData } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Create the prompt with user's actual data
    const prompt = `You are an AI learning mentor helping a student with their personalized education journey. 

Student Profile:
- Name: ${userData.name || "Learner"}
- Learning Style: ${userData.learningStyle || "visual"}
- Domain of Interest: ${userData.domain || "general studies"}
- Learning Goal: ${userData.goal || "career development"}
- Skill Level: ${userData.skillLevel || "beginner"}
- Weekly Hours Available: ${userData.weeklyHours || "5-10 hours"}
- Strengths: ${userData.strengths?.join(", ") || "self-motivated, goal-oriented"}
- Weaknesses: ${userData.weaknesses?.join(", ") || "time management, consistency"}
- Current Subject: ${userData.subject || "foundational concepts"}

Student's Question: "${message}"

Provide a helpful, personalized response that:
1. References their specific learning style and domain
2. Offers actionable advice based on their profile
3. Suggests concrete next steps
4. Maintains an encouraging, supportive tone
5. Is concise but thorough (2-3 paragraphs max)

Response:`;

    // Call Google Gemini API directly via REST
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`,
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
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error:", errorText);
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!aiResponse) {
      throw new Error("No response generated");
    }

    return NextResponse.json({ response: aiResponse });
  } catch (error: any) {
    console.error("AI Mentor API Error:", error);
    
    // Fallback response when API fails
    return NextResponse.json({
      response: "I'm currently experiencing technical difficulties, but I'm here to help! Based on your learning profile, I'd recommend starting with structured approaches that match your preferred learning style. What specific area would you like guidance on?"
    });
  }
}