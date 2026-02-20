import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { AuntieBot } from "@/components/AuntieBot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLatestPlans, useGeneratePlan } from "@/hooks/use-plans";
import { Loader2, Utensils, Dumbbell, Calendar, Globe } from "lucide-react";
import { motion } from "framer-motion";

export default function Plans() {
  const { data: latest, isLoading: isLoadingLatest } = useLatestPlans();
  const generateMutation = useGeneratePlan();
  
  const [region, setRegion] = useState("South Indian");
  const [preferences, setPreferences] = useState("");

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    generateMutation.mutate({ region, preferences });
  };

  const hasPlans = latest?.dietPlan || latest?.workoutPlan;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h1 className="text-3xl font-display font-bold">Personalized Plans</h1>
          <p className="text-muted-foreground">Tailored to your region, taste, and Auntie's high standards.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generator Form */}
          <Card className="lg:col-span-1 h-fit shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" /> Generate New Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Region / Cuisine</Label>
                  <Select value={region} onValueChange={setRegion}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="South Indian">South Indian</SelectItem>
                      <SelectItem value="North Indian">North Indian</SelectItem>
                      <SelectItem value="Mediterranean">Mediterranean</SelectItem>
                      <SelectItem value="Continental">Continental</SelectItem>
                      <SelectItem value="Keto">Keto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Dietary Preferences / Allergies</Label>
                  <Input 
                    placeholder="e.g. Vegetarian, No Dairy..." 
                    value={preferences}
                    onChange={(e) => setPreferences(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={generateMutation.isPending}>
                  {generateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {generateMutation.isPending ? "Generating..." : "Create Plan"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Results Display */}
          <div className="lg:col-span-2">
            {!hasPlans && !generateMutation.isPending && (
              <div className="h-64 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-2xl bg-white/50">
                <Calendar className="w-12 h-12 mb-4 opacity-20" />
                <p>No plans generated yet. Use the form to start!</p>
              </div>
            )}

            {generateMutation.isPending && (
              <div className="h-64 flex flex-col items-center justify-center text-primary">
                <Loader2 className="w-12 h-12 mb-4 animate-spin" />
                <p>Curating the perfect routine...</p>
              </div>
            )}

            {hasPlans && !generateMutation.isPending && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Tabs defaultValue="diet" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="diet">
                      <Utensils className="w-4 h-4 mr-2" /> Diet Plan
                    </TabsTrigger>
                    <TabsTrigger value="workout">
                      <Dumbbell className="w-4 h-4 mr-2" /> Workout Routine
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="diet">
                    <Card className="border-border/50 shadow-md overflow-hidden">
                      <CardContent className="p-0">
                        {/* Mock rendering of JSON plan data */}
                        {latest?.dietPlan?.planData ? (
                          <div className="divide-y divide-border">
                            {Object.entries(latest.dietPlan.planData as object).map(([meal, items]: [string, any], i) => (
                              <div key={i} className="p-6 hover:bg-slate-50 transition-colors">
                                <h3 className="font-bold text-lg capitalize mb-3 text-primary">{meal}</h3>
                                <ul className="space-y-2">
                                  {Array.isArray(items) ? items.map((item: string, j: number) => (
                                    <li key={j} className="flex items-start gap-2 text-sm text-foreground/80">
                                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-secondary flex-shrink-0" />
                                      {item}
                                    </li>
                                  )) : <p className="text-sm text-muted-foreground">No specific items.</p>}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-8 text-center text-muted-foreground">No diet plan data available.</div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="workout">
                    <Card className="border-border/50 shadow-md overflow-hidden">
                      <CardContent className="p-0">
                         {latest?.workoutPlan?.planData ? (
                          <div className="divide-y divide-border">
                            {Object.entries(latest.workoutPlan.planData as object).map(([day, exercises]: [string, any], i) => (
                              <div key={i} className="p-6 hover:bg-slate-50 transition-colors">
                                <h3 className="font-bold text-lg capitalize mb-3 text-secondary">{day.replace(/([A-Z])/g, ' $1').trim()}</h3>
                                <div className="grid sm:grid-cols-2 gap-4">
                                  {Array.isArray(exercises) ? exercises.map((ex: any, j: number) => (
                                    <div key={j} className="bg-white border border-border p-3 rounded-lg text-sm shadow-sm">
                                      <div className="font-semibold">{ex.name || ex}</div>
                                      {ex.sets && <div className="text-xs text-muted-foreground mt-1">{ex.sets} sets x {ex.reps} reps</div>}
                                    </div>
                                  )) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-8 text-center text-muted-foreground">No workout plan data available.</div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </div>
        </div>
      </main>
      <AuntieBot />
    </div>
  );
}
