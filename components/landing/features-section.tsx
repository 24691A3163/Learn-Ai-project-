import { Brain, Target, BookMarked, TrendingUp, Users, Zap } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Learning Style Analysis",
    description: "Discover whether you're a visual, auditory, reading/writing, or kinesthetic learner through our comprehensive assessment.",
  },
  {
    icon: Target,
    title: "Personalized Recommendations",
    description: "Get tailored study techniques and strategies that align with your unique learning profile.",
  },
  {
    icon: BookMarked,
    title: "Curated Resources",
    description: "Access a library of learning resources specifically matched to your preferences and goals.",
  },
  {
    icon: TrendingUp,
    title: "Career Path Guidance",
    description: "Explore career options that complement your learning style and natural strengths.",
  },
  {
    icon: Users,
    title: "Study Group Matching",
    description: "Connect with learners who have complementary learning styles for effective collaboration.",
  },
  {
    icon: Zap,
    title: "AI-Powered Insights",
    description: "Leverage advanced AI to continuously refine and improve your learning recommendations.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-y border-zinc-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.3em] mb-4">CAPABILITIES</h2>
          <h3 className="text-3xl sm:text-5xl font-bold text-black uppercase tracking-tighter">
            INTELLIGENCE IN EVERY STEP.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-100 border border-zinc-100 overflow-hidden">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-white p-10 hover:bg-zinc-50 transition-colors group"
            >
              <div className="w-12 h-12 rounded-sm bg-black flex items-center justify-center mb-8 transition-transform group-hover:scale-110">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-bold text-black uppercase tracking-widest mb-4">{feature.title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed font-medium uppercase tracking-tight">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
