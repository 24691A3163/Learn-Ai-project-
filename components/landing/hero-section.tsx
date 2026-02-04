import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-black text-black text-xs font-bold uppercase tracking-widest mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Learning</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-black leading-tight text-balance uppercase tracking-tighter">
            Discover Your
            <br />
            Learning Style
          </h1>

          <p className="mt-6 text-lg text-zinc-500 max-w-2xl mx-auto text-pretty font-medium uppercase tracking-tight">
            Take our intelligent questionnaire and get personalized recommendations tailored to how you learn best.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/sign-up">
              <Button size="lg" className="gap-2 px-8 bg-black text-white hover:bg-zinc-800 rounded-none h-14 font-bold uppercase tracking-widest text-xs">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="outline" size="lg" className="px-8 border-black text-black hover:bg-black hover:text-white rounded-none h-14 font-bold uppercase tracking-widest text-xs transition-all">
                Learn More
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>Free to use</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>No credit card</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>5 min setup</span>
            </div>
          </div>
        </div>

        <div className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none h-20 bottom-0 top-auto" />
          <div className="bg-card border border-border rounded-2xl shadow-2xl shadow-accent/5 overflow-hidden">
            <div className="bg-secondary/50 px-4 py-3 border-b border-border flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="p-6 sm:p-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-secondary/30 rounded-xl p-6 border border-border">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                    <span className="text-accent font-bold">1</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Take Assessment</h3>
                  <p className="text-sm text-muted-foreground">Answer questions about your learning preferences and habits</p>
                </div>
                <div className="bg-secondary/30 rounded-xl p-6 border border-border">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                    <span className="text-accent font-bold">2</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">AI Analysis</h3>
                  <p className="text-sm text-muted-foreground">Our AI processes your responses to identify patterns</p>
                </div>
                <div className="bg-secondary/30 rounded-xl p-6 border border-border">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                    <span className="text-accent font-bold">3</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Get Insights</h3>
                  <p className="text-sm text-muted-foreground">Receive personalized recommendations instantly</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
