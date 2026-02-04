import { ClipboardList, Cpu, Lightbulb, Rocket } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    step: "01",
    title: "Complete the Questionnaire",
    description: "Answer a series of thoughtfully designed questions about your learning habits, preferences, and goals. Takes only 5-10 minutes.",
  },
  {
    icon: Cpu,
    step: "02",
    title: "AI Processes Your Profile",
    description: "Our advanced AI analyzes your responses using learning science principles to identify your unique learning style and patterns.",
  },
  {
    icon: Lightbulb,
    step: "03",
    title: "Receive Personalized Insights",
    description: "Get a detailed breakdown of your learning style along with specific, actionable recommendations tailored just for you.",
  },
  {
    icon: Rocket,
    step: "04",
    title: "Start Learning Smarter",
    description: "Apply your personalized strategies and watch your learning efficiency improve. Track progress and refine your approach over time.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-balance">
            How it works
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Get started in minutes and unlock your learning potential with our simple four-step process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.step} className="relative">
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-px bg-border -translate-x-1/2" />
              )}
              <div className="text-center">
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-secondary border border-border flex items-center justify-center">
                    <step.icon className="w-10 h-10 text-accent" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
