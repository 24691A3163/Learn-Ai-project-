"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Menu, X } from "lucide-react";
import { useState } from "react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
      <nav className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-black rounded-sm flex items-center justify-center transition-transform group-hover:scale-105">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-black tracking-tighter uppercase">LearnPath AI</span>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            <Link href="#features" className="text-[10px] font-bold text-zinc-400 hover:text-black transition-colors uppercase tracking-[0.2em]">
              Features
            </Link>
            <Link href="#how-it-works" className="text-[10px] font-bold text-zinc-400 hover:text-black transition-colors uppercase tracking-[0.2em]">
              How It Works
            </Link>
            <Link href="/auth/login" className="text-[10px] font-bold text-zinc-400 hover:text-black transition-colors uppercase tracking-[0.2em]">
              Log in
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm" className="bg-black text-white rounded-none px-6 h-10 font-bold uppercase tracking-widest text-[10px] hover:bg-zinc-800 transition-all">
                GET STARTED
              </Button>
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-4">
              <Link
                href="#features"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                How It Works
              </Link>
              <Link
                href="#coming-soon"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Coming Soon
              </Link>
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <Link href="/auth/login">
                  <Button variant="ghost" className="w-full justify-start">
                    Log in
                  </Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button className="w-full">Get Started</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
