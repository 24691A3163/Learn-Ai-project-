import { Smartphone, MessageSquare, BarChart3, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const upcomingFeatures = [
  {
    icon: Smartphone,
    title: "Mobile App",
    description: "Learn on the go with our native iOS and Android applications.",
    status: "In Development",
  },
  {
    icon: MessageSquare,
    title: "AI Tutor Chat",
    description: "Get instant answers and guidance from our AI-powered tutor assistant.",
    status: "Coming Q2",
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description: "Track your learning journey with detailed analytics and insights.",
    status: "Coming Q2",
  },
  {
    icon: Globe,
    title: "Multi-language Support",
    description: "Access the platform in your preferred language with full localization.",
    status: "Coming Q3",
  },
];

export function ComingSoonSection() {
  return (
    <section id="coming-soon" className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-4">Roadmap</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-balance">
            Coming Soon
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            We are constantly working to improve your learning experience. Here is what is coming next.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingFeatures.map((feature) => (
            <div
              key={feature.title}
              className="bg-card border border-border rounded-xl p-6 flex gap-4 items-start opacity-80 hover:opacity-100 transition-opacity"
            >
              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <feature.icon className="w-6 h-6 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <Badge variant="outline" className="text-xs">{feature.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
