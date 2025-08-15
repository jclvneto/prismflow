import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { insertSettingsSchema, InsertSettings, Settings } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Save, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const form = useForm<InsertSettings>({
    resolver: zodResolver(insertSettingsSchema),
    defaultValues: {
      confidenceThreshold: 85,
      allowManualEntry: true,
      workStartTime: "08:00",
      workEndTime: "18:00",
      requireLocation: true,
      companyName: "Minha Empresa LTDA",
      mainAddress: "",
    },
  });

  // Update form when settings are loaded
  useEffect(() => {
    if (settings) {
      form.reset({
        confidenceThreshold: settings.confidenceThreshold || 85,
        allowManualEntry: settings.allowManualEntry ?? true,
        workStartTime: settings.workStartTime || "08:00",
        workEndTime: settings.workEndTime || "18:00",
        requireLocation: settings.requireLocation ?? true,
        companyName: settings.companyName || "Minha Empresa LTDA",
        mainAddress: settings.mainAddress || "",
      });
    }
  }, [settings, form]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: InsertSettings) => {
      const response = await apiRequest("PUT", "/api/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Configurações salvas",
        description: "As configurações foram atualizadas com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Erro ao salvar configurações",
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });

  const onSubmit = (data: InsertSettings) => {
    updateSettingsMutation.mutate(data);
  };

  const handleReset = () => {
    if (settings) {
      form.reset({
        confidenceThreshold: settings.confidenceThreshold || 85,
        allowManualEntry: settings.allowManualEntry ?? true,
        workStartTime: settings.workStartTime || "08:00",
        workEndTime: settings.workEndTime || "18:00",
        requireLocation: settings.requireLocation ?? true,
        companyName: settings.companyName || "Minha Empresa LTDA",
        mainAddress: settings.mainAddress || "",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-white">Carregando configurações...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Configurações</h1>
        <p className="text-slate-400">Personalize o sistema conforme suas necessidades</p>
      </div>
      
      <div className="max-w-4xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Recognition Settings */}
            <Card className="glass border-slate-600">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Reconhecimento Facial</h3>
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="confidenceThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <div>
                            <FormLabel className="text-white font-medium">Limiar de Confiança</FormLabel>
                            <FormDescription className="text-slate-400">
                              Ajuste a precisão necessária para reconhecer funcionários
                            </FormDescription>
                          </div>
                          <div className="flex items-center space-x-4">
                            <FormControl>
                              <Slider
                                value={[field.value || 85]}
                                onValueChange={(value) => field.onChange(value[0])}
                                max={99}
                                min={70}
                                step={1}
                                className="w-32"
                                data-testid="slider-confidence"
                              />
                            </FormControl>
                            <span className="text-primary font-semibold w-12" data-testid="confidence-value">
                              {field.value || 85}%
                            </span>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="allowManualEntry"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <div>
                            <FormLabel className="text-white font-medium">Permitir Registro Manual</FormLabel>
                            <FormDescription className="text-slate-400">
                              Permitir registro quando reconhecimento falhar
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value ?? false}
                              onCheckedChange={field.onChange}
                              data-testid="switch-manual-entry"
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* Time Tracking Settings */}
            <Card className="glass border-slate-600">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Controle de Ponto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="workStartTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-300">Horário de Trabalho - Início</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="time"
                            className="glass-dark text-white border-slate-600 focus:border-primary"
                            data-testid="input-work-start"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="workEndTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-300">Horário de Trabalho - Fim</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="time"
                            className="glass-dark text-white border-slate-600 focus:border-primary"
                            data-testid="input-work-end"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="requireLocation"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between">
                            <div>
                              <FormLabel className="text-white font-medium">Exigir Geolocalização</FormLabel>
                              <FormDescription className="text-slate-400">
                                Verificar localização durante o registro
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-require-location"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Organization Settings */}
            <Card className="glass border-slate-600">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Organização</h3>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-300">Nome da Empresa</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Minha Empresa LTDA"
                            className="glass-dark text-white placeholder:text-slate-400 border-slate-600 focus:border-primary"
                            data-testid="input-company-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="mainAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-300">Endereço Principal</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={3}
                            placeholder="Rua das Empresas, 123&#10;Centro, São Paulo - SP&#10;01234-567"
                            className="glass-dark text-white placeholder:text-slate-400 border-slate-600 focus:border-primary resize-none"
                            data-testid="textarea-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* Save Button */}
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="glass text-slate-300 border-slate-600 hover:bg-slate-700 hover:bg-opacity-50"
                data-testid="button-reset"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetar
              </Button>
              <Button
                type="submit"
                disabled={updateSettingsMutation.isPending}
                className="gradient-primary text-white font-semibold hover-glow transition-all duration-200"
                data-testid="button-save"
              >
                {updateSettingsMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Save className="w-4 h-4 mr-2" />
                {updateSettingsMutation.isPending ? "Salvando..." : "Salvar Configurações"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
