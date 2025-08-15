import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Employee } from "@shared/schema";
import { Upload, X, Camera, Check } from "lucide-react";

interface PhotoUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}

export default function PhotoUploadModal({ open, onOpenChange, employee }: PhotoUploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success">("idle");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadPhotosMutation = useMutation({
    mutationFn: async (files: File[]) => {
      if (!employee) throw new Error("Nenhum funcionário selecionado");
      
      // Simulate photo processing
      setUploadStatus("uploading");
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const photoUrls = files.map(file => URL.createObjectURL(file));
      
      const response = await fetch(`/api/employees/${employee.id}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: photoUrls }),
      });
      
      if (!response.ok) throw new Error("Erro no upload");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setUploadStatus("success");
      toast({
        title: "Fotos enviadas com sucesso",
        description: "As fotos foram processadas e adicionadas ao perfil do funcionário.",
      });
      setTimeout(() => {
        setSelectedFiles([]);
        setUploadStatus("idle");
        onOpenChange(false);
      }, 2000);
    },
    onError: (error) => {
      setUploadStatus("idle");
      toast({
        variant: "destructive",
        title: "Erro no upload",
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileArray = Array.from(files).slice(0, 5); // Limit to 5 files
      setSelectedFiles(fileArray);
    }
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      uploadPhotosMutation.mutate(selectedFiles);
    }
  };

  const handleClose = () => {
    if (uploadStatus !== "uploading") {
      setSelectedFiles([]);
      setUploadStatus("idle");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={uploadStatus !== "uploading" ? onOpenChange : undefined}>
      <DialogContent className="glass border-slate-600 max-w-md">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold text-white">
              Upload de Fotos
            </DialogTitle>
            {uploadStatus !== "uploading" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="text-slate-400 hover:text-white"
                data-testid="button-close-modal"
              >
                <X className="w-6 h-6" />
              </Button>
            )}
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {employee && (
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-xl font-bold">
                {employee.name.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-white font-semibold">{employee.name}</h3>
              <p className="text-slate-400 text-sm">{employee.role}</p>
            </div>
          )}

          {uploadStatus === "success" ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-accent bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Check className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Upload Concluído!</h3>
              <p className="text-slate-400">As fotos foram processadas com sucesso.</p>
            </div>
          ) : uploadStatus === "uploading" ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-warning bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Camera className="w-8 h-8 text-warning animate-pulse" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Processando Fotos...</h3>
              <p className="text-slate-400">Gerando embeddings para reconhecimento facial</p>
              <div className="mt-4 w-full bg-slate-700 rounded-full h-2">
                <div className="bg-warning h-2 rounded-full animate-pulse" style={{width: "70%"}}></div>
              </div>
            </div>
          ) : (
            <>
              <div className="glass-dark rounded-xl p-6 border-2 border-dashed border-slate-600">
                <div className="text-center">
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">Selecione as Fotos</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Adicione até 5 fotos com boa iluminação e diferentes ângulos
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="photo-upload"
                    data-testid="input-photos"
                  />
                  <label
                    htmlFor="photo-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 gradient-primary text-white rounded-lg hover-glow transition-all duration-200"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Escolher Fotos
                  </label>
                </div>
              </div>

              {selectedFiles.length > 0 && (
                <div>
                  <h4 className="text-white font-medium mb-3">
                    Fotos Selecionadas ({selectedFiles.length})
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                          <span className="text-white text-xs font-medium">
                            {file.name.length > 10 ? `${file.name.substring(0, 10)}...` : file.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-4">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 glass text-slate-300 border-slate-600 hover:bg-slate-700 hover:bg-opacity-50"
                  data-testid="button-cancel"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={selectedFiles.length === 0 || uploadPhotosMutation.isPending}
                  className="flex-1 gradient-primary text-white font-semibold hover-glow transition-all duration-200"
                  data-testid="button-upload"
                >
                  {uploadPhotosMutation.isPending ? "Enviando..." : "Enviar Fotos"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
