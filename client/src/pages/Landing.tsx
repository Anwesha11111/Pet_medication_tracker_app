import { Link } from "wouter";
import { PawPrint, ShieldCheck, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-primary">
            <PawPrint className="w-8 h-8" />
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">PetMeds</span>
          </div>
          <Button asChild className="rounded-full px-6">
            <a href="/api/login">Login</a>
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="font-display text-5xl md:text-6xl font-bold leading-[1.1] text-foreground">
              Never miss a dose for your <span className="text-primary">best friend</span>.
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
              Track medications, set reminders, and keep your pets healthy with the easiest medication tracker built for pet parents.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="rounded-full text-lg h-14 px-8 shadow-xl shadow-primary/20">
                <a href="/api/login">Get Started for Free</a>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Timely Reminders</h3>
              </div>
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Health History</h3>
              </div>
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-500">
                  <Heart className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Multiple Pets</h3>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-full blur-3xl opacity-50" />
            {/* Using Unsplash image for happy dog/cat */}
            {/* Photo by Chewy on Unsplash - happy dog with pills/health context implies care */}
            <img 
              src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=2069&auto=format&fit=crop" 
              alt="Happy dogs playing" 
              className="relative rounded-[2rem] shadow-2xl border-4 border-white transform rotate-2 hover:rotate-0 transition-transform duration-500"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
