import { useRef, useState, useCallback } from "react";
import { Navigation } from "@/components/Navigation";
import { AuntieBot } from "@/components/AuntieBot";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, RefreshCw, CheckCircle, AlertCircle, Utensils } from "lucide-react";
import { useAnalyzeFood, useLogFood } from "@/hooks/use-food";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function FoodAnalysis() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const analyzeMutation = useAnalyzeFood();
  const logMutation = useLogFood();

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive"
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        // Set canvas dimensions to match video
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        const imageData = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        stopCamera();
        
        // Auto analyze
        analyzeMutation.mutate(imageData);
      }
    }
  };

  const reset = () => {
    setCapturedImage(null);
    analyzeMutation.reset();
  };

  const handleLogFood = () => {
    if (!analyzeMutation.data) return;
    
    logMutation.mutate({
      foodName: analyzeMutation.data.foodName,
      protein: analyzeMutation.data.protein,
      calories: analyzeMutation.data.calories,
      carbs: analyzeMutation.data.carbs,
      fats: analyzeMutation.data.fats,
      userId: "temp", // Backend handles user ID from session
    });
    
    toast({
      title: "Logged!",
      description: "Food added to your daily log.",
    });
    reset();
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-display font-bold">Food Analysis</h1>
          <p className="text-muted-foreground">Show Auntie what you're eating!</p>
        </div>

        <div className="grid gap-8">
          {/* Camera / Image Section */}
          <div className="relative rounded-3xl overflow-hidden bg-black aspect-video shadow-2xl mx-auto w-full max-w-2xl">
            {!capturedImage && !stream && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                <Button onClick={startCamera} size="lg" className="rounded-full h-16 px-8 text-lg">
                  <Camera className="mr-2 h-6 w-6" /> Start Camera
                </Button>
              </div>
            )}
            
            {!capturedImage && (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className={`w-full h-full object-cover ${!stream ? 'hidden' : ''}`}
              />
            )}
            
            {capturedImage && (
              <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
            )}
            
            <canvas ref={canvasRef} className="hidden" />

            {/* Controls Overlay */}
            {stream && (
              <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                <Button onClick={captureImage} size="lg" className="rounded-full h-16 w-16 p-0 border-4 border-white/20 bg-white hover:bg-white/90 text-primary shadow-lg">
                  <div className="w-12 h-12 rounded-full border-2 border-primary" />
                </Button>
              </div>
            )}
          </div>

          {/* Results Section */}
          <AnimatePresence>
            {analyzeMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-r-transparent mb-4" />
                <p className="text-lg font-medium">Auntie is judging your food choices...</p>
              </motion.div>
            )}

            {analyzeMutation.data && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-border/50 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-secondary p-1" />
                  <CardContent className="p-6 md:p-8">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-2 text-primary font-bold tracking-wide text-sm uppercase">
                          <CheckCircle className="w-4 h-4" /> Analysis Complete
                        </div>
                        <h2 className="text-3xl font-display font-bold text-foreground">
                          {analyzeMutation.data.foodName}
                        </h2>
                        
                        {/* Auntie's Comment */}
                        <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl relative mt-4">
                          <div className="absolute -top-3 -left-2 bg-white px-2 py-0.5 rounded-md border border-orange-100 shadow-sm text-xs font-bold text-orange-600">
                            Auntie Says:
                          </div>
                          <p className="text-orange-900 italic">"{analyzeMutation.data.analysis}"</p>
                        </div>

                        <div className="flex gap-4 pt-4">
                          <Button onClick={handleLogFood} disabled={logMutation.isPending} className="flex-1">
                            {logMutation.isPending ? "Logging..." : "Log Meal"}
                          </Button>
                          <Button variant="outline" onClick={reset} className="flex-1">
                            <RefreshCw className="mr-2 h-4 w-4" /> Scan Another
                          </Button>
                        </div>
                      </div>

                      {/* Nutrition Grid */}
                      <div className="grid grid-cols-2 gap-4 w-full md:w-auto min-w-[300px]">
                        {[
                          { label: "Calories", value: analyzeMutation.data.calories, unit: "kcal", color: "bg-blue-50 text-blue-700" },
                          { label: "Protein", value: analyzeMutation.data.protein, unit: "g", color: "bg-green-50 text-green-700" },
                          { label: "Carbs", value: analyzeMutation.data.carbs, unit: "g", color: "bg-yellow-50 text-yellow-700" },
                          { label: "Fats", value: analyzeMutation.data.fats, unit: "g", color: "bg-red-50 text-red-700" },
                        ].map((stat, i) => (
                          <div key={i} className={`${stat.color} p-4 rounded-2xl flex flex-col items-center justify-center text-center`}>
                            <span className="text-sm font-semibold opacity-80">{stat.label}</span>
                            <span className="text-2xl font-bold font-display">{stat.value}<span className="text-sm font-normal opacity-60 ml-1">{stat.unit}</span></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <AuntieBot />
    </div>
  );
}
