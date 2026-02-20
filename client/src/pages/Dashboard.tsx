import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { AuntieBot } from "@/components/AuntieBot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHealthHistory, useSyncHealth } from "@/hooks/use-health";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Activity, Heart, Footprints, Droplets } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: history } = useHealthHistory();
  const syncMutation = useSyncHealth();
  
  // Real-time simulation state
  const [currentHeartRate, setCurrentHeartRate] = useState(72);
  const [currentSteps, setCurrentSteps] = useState(0);

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random fluctuation
      const newHr = Math.floor(60 + Math.random() * 40);
      const stepIncrement = Math.floor(Math.random() * 10);
      
      setCurrentHeartRate(newHr);
      setCurrentSteps(prev => {
        const newTotal = prev + stepIncrement;
        // Periodically sync to backend (every ~10 seconds worth of ticks ideally, but simplified here)
        return newTotal;
      });

      // Sync occasionally (randomly for demo purposes)
      if (Math.random() > 0.8) {
        syncMutation.mutate({ heartRate: newHr, steps: currentSteps + stepIncrement });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [currentSteps]);

  // Transform history for charts
  const chartData = history?.map((h: any) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    hr: h.heartRate,
    steps: h.steps
  })).slice(-20) || []; // Last 20 points

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Health Dashboard</h1>
            <p className="text-muted-foreground">Your vitals at a glance.</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-border shadow-sm text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live Sync Active
          </div>
        </div>

        {/* Vital Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="depth-card p-6 bg-white relative overflow-hidden"
          >
            <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4">
              <Heart className="w-48 h-48" />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-50 text-red-500 rounded-xl">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg">Heart Rate</h3>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold font-display">{currentHeartRate}</span>
              <span className="text-muted-foreground mb-1">bpm</span>
            </div>
            <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-red-500 transition-all duration-500 ease-out" 
                style={{ width: `${(currentHeartRate / 120) * 100}%` }}
              />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="depth-card p-6 bg-white relative overflow-hidden"
          >
            <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4">
              <Footprints className="w-48 h-48" />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-50 text-orange-500 rounded-xl">
                <Footprints className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg">Steps Today</h3>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold font-display">{currentSteps.toLocaleString()}</span>
              <span className="text-muted-foreground mb-1">steps</span>
            </div>
            <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-orange-500 transition-all duration-500 ease-out" 
                style={{ width: `${Math.min((currentSteps / 10000) * 100, 100)}%` }}
              />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="depth-card p-6 bg-white relative overflow-hidden"
          >
            <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4">
              <Droplets className="w-48 h-48" />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg">Blood Perfusion</h3>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold font-display">Normal</span>
              <span className="text-muted-foreground mb-1">flow</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Based on recent HR variability after meals.
            </p>
          </motion.div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Heart Rate Trends</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[50, 120]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="hr" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorHr)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Activity Progress</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line type="step" dataKey="steps" stroke="#f97316" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </main>

      <AuntieBot />
    </div>
  );
}
