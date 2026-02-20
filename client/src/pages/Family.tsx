import { Navigation } from "@/components/Navigation";
import { AuntieBot } from "@/components/AuntieBot";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, HeartPulse, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Family() {
  const familyMembers = [
    { name: "Dad", relation: "Father", status: "Attention Needed", statusColor: "text-red-500", vitals: { hr: 82, bp: "135/85" } },
    { name: "Mom", relation: "Mother", status: "Healthy", statusColor: "text-green-500", vitals: { hr: 70, bp: "120/80" } },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Family Circle</h1>
            <p className="text-muted-foreground">Monitor your loved ones' health.</p>
          </div>
          <Button className="rounded-full">
            <Plus className="mr-2 h-4 w-4" /> Add Member
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {familyMembers.map((member, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="depth-card overflow-hidden group hover:border-primary/50">
                <CardHeader className="flex flex-row items-center gap-4 pb-2">
                  <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                      {member.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{member.name}</CardTitle>
                    <CardDescription>{member.relation}</CardDescription>
                  </div>
                  <div className={`ml-auto text-xs font-bold px-2 py-1 rounded-full bg-white border shadow-sm ${member.statusColor}`}>
                    {member.status}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <HeartPulse className="w-3 h-3" /> Heart Rate
                      </div>
                      <div className="font-bold text-lg">{member.vitals.hr} <span className="text-xs font-normal text-muted-foreground">bpm</span></div>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <ActivityIcon className="w-3 h-3" /> BP
                      </div>
                      <div className="font-bold text-lg">{member.vitals.bp}</div>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-6 group-hover:bg-primary group-hover:text-white transition-colors">
                    View Full Report
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Add New Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="border-2 border-dashed border-border rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-white/50 transition-colors cursor-pointer min-h-[250px]"
          >
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
              <Plus className="w-8 h-8" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Invite Family</h3>
            <p className="text-sm text-muted-foreground max-w-[200px]">Share the care. Add parents or children to track their vitals.</p>
          </motion.div>
        </div>
      </main>
      <AuntieBot />
    </div>
  );
}

function ActivityIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  )
}
