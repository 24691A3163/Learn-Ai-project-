export const questions = [
  {
    id: "q1",
    category: "learning_style",
    question: "When learning something new, I prefer to:",
    options: [
      { value: "visual", label: "Watch videos or look at diagrams and charts" },
      { value: "auditory", label: "Listen to explanations or discuss with others" },
      { value: "reading", label: "Read books, articles, or written instructions" },
      { value: "kinesthetic", label: "Try it hands-on and learn by doing" },
    ],
  },
  {
    id: "q2",
    category: "learning_style",
    question: "When giving directions, I usually:",
    options: [
      { value: "visual", label: "Draw a map or show pictures" },
      { value: "auditory", label: "Give verbal instructions" },
      { value: "reading", label: "Write down step-by-step directions" },
      { value: "kinesthetic", label: "Walk with the person or demonstrate" },
    ],
  },
  {
    id: "q3",
    category: "study_habits",
    question: "My ideal study environment is:",
    options: [
      { value: "quiet", label: "A completely quiet space" },
      { value: "background", label: "With some background music or noise" },
      { value: "social", label: "In a group or study café" },
      { value: "varied", label: "Different places depending on my mood" },
    ],
  },
  {
    id: "q4",
    category: "study_habits",
    question: "When I study, I typically:",
    options: [
      { value: "long", label: "Study for long sessions with few breaks" },
      { value: "pomodoro", label: "Use short focused sessions with regular breaks" },
      { value: "variable", label: "Study until I feel tired, then take a break" },
      { value: "intensive", label: "Cram everything in one intense session" },
    ],
  },
  {
    id: "q5",
    category: "motivation",
    question: "I am most motivated to learn when:",
    options: [
      { value: "curiosity", label: "The topic genuinely interests me" },
      { value: "goal", label: "I have a clear goal or deadline" },
      { value: "social", label: "I am learning with others" },
      { value: "reward", label: "There is a reward or recognition" },
    ],
  },
  {
    id: "q6",
    category: "motivation",
    question: "When facing a difficult topic, I:",
    options: [
      { value: "persist", label: "Push through until I understand" },
      { value: "break", label: "Take a break and come back later" },
      { value: "help", label: "Seek help from others immediately" },
      { value: "alternative", label: "Find alternative resources or approaches" },
    ],
  },
  {
    id: "q7",
    category: "interests",
    question: "What area interests you most for learning?",
    options: [
      { value: "tech", label: "Technology and Programming" },
      { value: "business", label: "Business and Entrepreneurship" },
      { value: "creative", label: "Creative Arts and Design" },
      { value: "science", label: "Science and Research" },
      { value: "humanities", label: "Humanities and Social Sciences" },
    ],
  },
  {
    id: "q8",
    category: "goals",
    question: "What is your primary learning goal?",
    options: [
      { value: "career", label: "Advance my career or find a new one" },
      { value: "skill", label: "Develop a specific skill" },
      { value: "academic", label: "Achieve academic success" },
      { value: "personal", label: "Personal growth and curiosity" },
    ],
  },
  {
    id: "q9",
    category: "time",
    question: "How much time can you dedicate to learning weekly?",
    options: [
      { value: "minimal", label: "Less than 5 hours" },
      { value: "moderate", label: "5-10 hours" },
      { value: "substantial", label: "10-20 hours" },
      { value: "intensive", label: "More than 20 hours" },
    ],
  },
  {
    id: "q10",
    category: "preferences",
    question: "I prefer to learn through:",
    options: [
      { value: "structured", label: "Structured courses with clear paths" },
      { value: "self-paced", label: "Self-paced exploration" },
      { value: "project", label: "Building real projects" },
      { value: "mentorship", label: "One-on-one mentorship" },
    ],
  },
];

export type QuestionnaireResponse = {
  [questionId: string]: string;
};
