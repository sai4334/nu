import { Button } from "@/components/ui/button";
import { ArrowRight, Activity, ShieldCheck, Smile, Camera } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />

      {/* Nav */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center relative z-10">
        <div className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-green-600 flex items-center justify-center text-white">
            <Activity className="w-5 h-5" />
          </div>
          Nutri Vitals
        </div>
        <Button onClick={() => window.location.href = '/api/login'} className="rounded-full px-6 font-semibold">
          Login / Sign Up
        </Button>
      </nav>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24 lg:pt-32 flex flex-col lg:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-secondary/10 text-secondary font-medium text-sm mb-6">
              ✨ AI-Powered Health Companion
            </span>
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-[1.1] mb-6 tracking-tight text-foreground">
              Health is not a <span className="text-gradient">Luxury.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Your personal health assistant that cares like family. Get personalized diet plans, instant food analysis, and sassy advice from Auntie.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="rounded-full h-14 px-8 text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all" onClick={() => window.location.href = '/api/login'}>
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg border-2">
                View Demo
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div 
          className="flex-1 relative"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          {/* Hero Image / Illustration Placeholder */}
          <div className="relative z-10 bg-white p-6 rounded-[2.5rem] shadow-2xl border border-border/50 rotate-2 hover:rotate-0 transition-transform duration-500">
            {/* Mock Dashboard UI */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Today's Activity</div>
                  <div className="text-3xl font-bold font-display">8,432 Steps</div>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-primary">
                  <Activity />
                </div>
              </div>
              <div className="h-32 bg-slate-50 rounded-xl w-full relative overflow-hidden">
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-primary/20 to-transparent" />
                <svg className="absolute bottom-0 left-0 right-0 h-24 w-full text-primary" viewBox="0 0 100 20" preserveAspectRatio="none">
                  <path d="M0 20 L0 10 Q25 5 50 15 T100 10 L100 20 Z" fill="currentColor" fillOpacity="0.2" />
                  <path d="M0 20 L0 12 Q25 8 50 16 T100 12 L100 20 Z" fill="currentColor" fillOpacity="0.4" />
                </svg>
              </div>
              <div className="flex gap-4">
                <div className="flex-1 bg-orange-50 p-4 rounded-xl border border-orange-100">
                  <div className="text-secondary font-semibold mb-1">Calories</div>
                  <div className="text-2xl font-bold">1,240</div>
                </div>
                <div className="flex-1 bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <div className="text-blue-500 font-semibold mb-1">Water</div>
                  <div className="text-2xl font-bold">1.5L</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Floating badge */}
          <div className="absolute -bottom-6 -left-6 z-20 bg-white p-4 rounded-2xl shadow-xl border border-border flex items-center gap-3 animate-bounce duration-[3000ms]">
            <div className="bg-green-100 p-2 rounded-full text-green-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-foreground">AI Verified</div>
              <div className="text-xs text-muted-foreground">99% Accuracy</div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section className="py-24 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Smart Analysis", desc: "Snap a photo of your food for instant nutritional breakdown.", icon: Camera, color: "bg-blue-50 text-blue-600" },
              { title: "Personalized Plans", desc: "Diet and workout plans tailored to your region and taste.", icon: Activity, color: "bg-orange-50 text-orange-600" },
              { title: "Auntie AI", desc: "A chat assistant that cares enough to scold you for skipping meals.", icon: Smile, color: "bg-green-50 text-green-600" },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-white border border-border shadow-sm hover:shadow-xl transition-all duration-300 group"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${feature.color} group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
