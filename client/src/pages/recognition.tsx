import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import CameraPreview from "@/components/camera-preview";
import { Card, CardContent } from "@/components/ui/card";
import { LogIn, LogOut, Edit } from "lucide-react";

interface RecognitionResult {
  success: boolean;
  employee?: {
    id: string;
    name: string;
    role: string;
  };
  confidence?: number;
  message?: string;
}

export default function Recognition() {
  const [recognitionResult, setRecognitionResult] = useState<RecognitionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedConfidence, setDetectedConfidence] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const recognizeFaceMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/recognition/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) throw new Error("Erro no reconhecimento");
      return response.json();
    },
    onSuccess: (data: RecognitionResult) => {
      setRecognitionResult(data);
      setIsAnalyzing(false);
    },
    onError: (error) => {
      setIsAnalyzing(false);
      toast({
        variant: "destructive",
        title: "Erro no reconhecimento",
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });

  const recordTimeMutation = useMutation({
    mutationFn: async (type: "check-in" | "check-out") => {
      if (!recognitionResult?.employee) throw new Error("Nenhum funcionário identificado");
      
      const response = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: recognitionResult.employee.id,
          type,
          confidence: recognitionResult.confidence?.toString(),
          location: "Escritório Principal",
          device: "Camera Web",
          isManual: false,
        }),
      });
      
      if (!response.ok) throw new Error("Erro ao registrar ponto");
      return response.json();
    },
    onSuccess: (_, type) => {
      queryClient.invalidateQueries({ queryKey: ["/api/records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/activity"] });
      
      toast({
        title: "Ponto registrado",
        description: `${type === "check-in" ? "Check-in" : "Check-out"} realizado com sucesso!`,
      });
      
      // Reset after successful record
      setTimeout(() => {
        setRecognitionResult(null);
        setDetectedConfidence(null);
      }, 3000);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Erro ao registrar ponto",
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });

  const handleFaceDetected = (confidence: number) => {
    setDetectedConfidence(confidence);
    
    // Auto-trigger recognition when high confidence is detected
    if (confidence >= 85 && !isAnalyzing && !recognitionResult) {
      handleStartRecognition();
    }
  };

  const handleStartRecognition = () => {
    setIsAnalyzing(true);
    setRecognitionResult(null);
    recognizeFaceMutation.mutate();
  };

  const handleCheckIn = () => {
    recordTimeMutation.mutate("check-in");
  };

  const handleCheckOut = () => {
    recordTimeMutation.mutate("check-out");
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Reconhecimento Facial</h1>
        <p className="text-slate-400">Registre ponto usando reconhecimento facial</p>
      </div>
      
      <div className="max-w-4xl mx-auto space-y-8">
        <CameraPreview 
          onFaceDetected={handleFaceDetected}
          isActive={true}
        />

        {/* Recognition Results */}
        {(isAnalyzing || recognitionResult) && (
          <Card className="glass border-slate-600">
            <CardContent className="p-6">
              {isAnalyzing ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-warning bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-warning border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">Analisando...</h3>
                  <p className="text-slate-400">Comparando com base de dados de funcionários</p>
                </div>
              ) : recognitionResult ? (
                <div className="text-center">
                  {recognitionResult.success && recognitionResult.employee ? (
                    <div className="py-6">
                      <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">
                        {recognitionResult.employee.name.charAt(0).toUpperCase()}
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2" data-testid="recognized-employee-name">
                        {recognitionResult.employee.name}
                      </h3>
                      <p className="text-slate-400 mb-2">{recognitionResult.employee.role}</p>
                      <div className="flex items-center justify-center space-x-2 mb-6">
                        <div className="w-3 h-3 bg-accent rounded-full"></div>
                        <span className="text-accent font-medium" data-testid="recognition-confidence">
                          {recognitionResult.confidence}% de confiança
                        </span>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex justify-center space-x-4">
                        <Button
                          onClick={handleCheckIn}
                          disabled={recordTimeMutation.isPending}
                          className="gradient-secondary text-white px-8 py-3 font-semibold hover-glow transition-all duration-200"
                          data-testid="button-check-in"
                        >
                          <LogIn className="w-5 h-5 mr-2" />
                          Check-in
                        </Button>
                        
                        <Button
                          onClick={handleCheckOut}
                          disabled={recordTimeMutation.isPending}
                          className="bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 text-red-400 px-8 py-3 font-semibold hover:bg-red-500 hover:bg-opacity-30 transition-all duration-200"
                          data-testid="button-check-out"
                        >
                          <LogOut className="w-5 h-5 mr-2" />
                          Check-out
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-6">
                      <div className="w-16 h-16 bg-red-500 bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <Edit className="w-8 h-8 text-red-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2">Funcionário não identificado</h3>
                      <p className="text-slate-400 mb-6">{recognitionResult.message}</p>
                      
                      <Button
                        onClick={() => setRecognitionResult(null)}
                        className="gradient-primary text-white px-6 py-2 font-medium"
                        data-testid="button-try-again"
                      >
                        Tentar Novamente
                      </Button>
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}

        {/* Manual Recognition Trigger */}
        {!isAnalyzing && !recognitionResult && (
          <div className="text-center">
            <Button
              onClick={handleStartRecognition}
              className="gradient-primary text-white px-8 py-3 font-semibold hover-glow transition-all duration-200"
              data-testid="button-start-recognition"
            >
              Iniciar Reconhecimento Manual
            </Button>
            <p className="text-slate-400 text-sm mt-2">
              {detectedConfidence 
                ? `Face detectada com ${detectedConfidence}% de qualidade`
                : "Posicione-se na frente da câmera"
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
