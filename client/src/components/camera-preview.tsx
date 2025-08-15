import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, CameraOff, AlertCircle } from "lucide-react";

interface CameraPreviewProps {
  onFaceDetected?: (confidence: number) => void;
  isActive?: boolean;
}

export default function CameraPreview({ onFaceDetected, isActive = true }: CameraPreviewProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isActive) {
      initializeCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isActive]);

  const initializeCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      
      setStream(mediaStream);
      setHasPermission(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Simulate face detection
      startFaceDetection();
    } catch (error) {
      setHasPermission(false);
      console.error("Erro ao acessar câmera:", error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsDetecting(false);
    setFaceDetected(false);
  };

  const startFaceDetection = () => {
    setIsDetecting(true);
    
    // Simulate face detection with random results
    const detectionInterval = setInterval(() => {
      const detected = Math.random() > 0.3; // 70% chance of detection
      setFaceDetected(detected);
      
      if (detected && onFaceDetected) {
        const confidence = Math.floor(Math.random() * 20) + 80; // 80-99%
        onFaceDetected(confidence);
      }
    }, 1000);

    return () => clearInterval(detectionInterval);
  };

  if (hasPermission === false) {
    return (
      <Card className="glass border-slate-600">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-red-500 bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Permissão de Câmera Negada</h3>
          <p className="text-slate-400 mb-6">
            Para usar o reconhecimento facial, você precisa permitir o acesso à câmera.
          </p>
          <Button
            onClick={initializeCamera}
            className="gradient-primary text-white font-semibold hover-glow transition-all duration-200"
            data-testid="button-request-camera"
          >
            <Camera className="w-4 h-4 mr-2" />
            Solicitar Permissão
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-slate-600">
      <CardContent className="p-6">
        {/* Camera Status */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full animate-pulse-subtle ${stream ? 'bg-accent' : 'bg-slate-500'}`}></div>
            <span className="text-white font-medium">
              {stream ? "Câmera Ativa" : "Inicializando..."}
            </span>
          </div>
          <div className="text-sm text-slate-400">
            {new Date().toLocaleTimeString("pt-BR")}
          </div>
        </div>
        
        {/* Camera Preview */}
        <div className="camera-preview bg-slate-800 rounded-xl mb-6 relative overflow-hidden" style={{ height: "400px" }}>
          {stream ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              data-testid="camera-video"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <CameraOff className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                <p className="text-slate-400">Inicializando câmera...</p>
              </div>
            </div>
          )}
          
          {/* Face Detection Overlay */}
          {stream && (
            <div className="face-detection-overlay">
              <div className={`absolute inset-2 border-2 rounded-lg transition-colors ${
                faceDetected ? 'border-accent animate-pulse-subtle' : 'border-dashed border-slate-500'
              }`}></div>
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                <Badge variant={faceDetected ? "default" : "secondary"} className={faceDetected ? "bg-accent" : ""}>
                  {faceDetected ? "Face Detectada" : "Posicione seu rosto"}
                </Badge>
              </div>
            </div>
          )}
          
          {/* Instructions */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="glass-dark rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-6 h-6 text-accent flex-shrink-0" />
                <p className="text-white text-sm">
                  Posicione seu rosto no centro da tela e mantenha-se imóvel
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Detection Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="glass-dark rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                faceDetected ? 'bg-accent bg-opacity-20' : 'bg-slate-600'
              }`}>
                <Camera className={`w-4 h-4 ${faceDetected ? 'text-accent' : 'text-slate-400'}`} />
              </div>
              <div>
                <p className="text-white font-medium">
                  {faceDetected ? "Face Detectada" : "Buscando Face"}
                </p>
                <p className={`text-sm ${faceDetected ? 'text-accent' : 'text-slate-400'}`}>
                  {faceDetected ? "Qualidade: Excelente" : "Aguardando..."}
                </p>
              </div>
            </div>
          </div>
          
          <div className="glass-dark rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-warning bg-opacity-20 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-warning" />
              </div>
              <div>
                <p className="text-white font-medium">
                  {isDetecting ? "Analisando..." : "Parado"}
                </p>
                <p className="text-warning text-sm">
                  {isDetecting ? "Processando" : "Inativo"}
                </p>
              </div>
            </div>
          </div>
          
          <div className="glass-dark rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 bg-opacity-20 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
              </div>
              <div>
                <p className="text-white font-medium">Localização</p>
                <p className="text-blue-400 text-sm">Escritório Principal</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
