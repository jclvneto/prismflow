import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Download, FileText, Filter } from "lucide-react";

interface TimeRecord {
  id: string;
  type: string;
  timestamp: string;
  confidence: string | null;
  location: string | null;
  isManual: boolean;
  employee: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export default function Records() {
  const [filters, setFilters] = useState({
    employeeId: "",
    startDate: "",
    endDate: "",
    type: "",
  });
  const { toast } = useToast();

  const { data: records, isLoading } = useQuery<TimeRecord[]>({
    queryKey: ["/api/records", filters],
  });

  const handleExportCSV = async () => {
    try {
      const response = await fetch("/api/records/export/csv");
      if (!response.ok) throw new Error("Erro ao exportar");
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "registros.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Arquivo exportado",
        description: "O arquivo CSV foi baixado com sucesso.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro na exportação",
        description: "Não foi possível exportar os registros.",
      });
    }
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString("pt-BR"),
      time: date.toLocaleTimeString("pt-BR", { 
        hour: "2-digit", 
        minute: "2-digit",
        second: "2-digit"
      }),
    };
  };

  const getTypeColor = (type: string) => {
    return type === "check-in" ? "bg-accent" : "bg-red-500";
  };

  const getTypeLabel = (type: string) => {
    return type === "check-in" ? "Check-in" : "Check-out";
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-white">Carregando registros...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Registros</h1>
          <p className="text-slate-400">Visualize e exporte registros de ponto</p>
        </div>
        <div className="flex space-x-3">
          <Button
            onClick={handleExportCSV}
            variant="outline"
            className="glass text-slate-300 border-slate-600 hover:bg-slate-700 hover:bg-opacity-50"
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
          <Button
            onClick={handleExportCSV}
            className="gradient-primary text-white hover-glow transition-all duration-200"
            data-testid="button-export-xlsx"
          >
            <FileText className="w-4 h-4 mr-2" />
            Exportar XLSX
          </Button>
        </div>
      </div>
      
      {/* Filters */}
      <Card className="glass border-slate-600 mb-8">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Data Início</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                className="glass-dark text-white border-slate-600 focus:border-primary"
                data-testid="input-start-date"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Data Fim</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                className="glass-dark text-white border-slate-600 focus:border-primary"
                data-testid="input-end-date"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Tipo</label>
              <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                <SelectTrigger className="glass-dark text-white border-slate-600 focus:border-primary" data-testid="select-type">
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent className="glass-dark border-slate-600">
                  <SelectItem value="">Todos os tipos</SelectItem>
                  <SelectItem value="check-in">Check-in</SelectItem>
                  <SelectItem value="check-out">Check-out</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full glass text-slate-300 border-slate-600 hover:bg-slate-700 hover:bg-opacity-50"
                data-testid="button-apply-filters"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filtrar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Records Table */}
      <Card className="glass border-slate-600">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="records-table">
              <thead className="bg-slate-800 bg-opacity-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Funcionário
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Data/Hora
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Confiança
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Local
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {records && records.length > 0 ? (
                  records.map((record) => {
                    const { date, time } = formatDateTime(record.timestamp);
                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-slate-800 hover:bg-opacity-30 transition-colors"
                        data-testid={`record-row-${record.id}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-3 flex items-center justify-center text-white font-semibold text-sm">
                              {record.employee?.name?.charAt(0)?.toUpperCase() || "?"}
                            </div>
                            <div>
                              <div className="text-white font-medium">
                                {record.employee?.name || "Funcionário não encontrado"}
                              </div>
                              <div className="text-slate-400 text-sm">
                                {record.employee?.role || ""}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white">{date}</div>
                          <div className="text-slate-400 text-sm">{time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge className={`${getTypeColor(record.type)} bg-opacity-20 text-white`}>
                            {getTypeLabel(record.type)}
                          </Badge>
                          {record.isManual && (
                            <Badge variant="outline" className="ml-2 text-xs border-warning text-warning">
                              Manual
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.confidence ? (
                            <div className="flex items-center">
                              <div className="w-16 bg-slate-700 rounded-full h-2 mr-2">
                                <div
                                  className="bg-accent h-2 rounded-full"
                                  style={{ width: `${record.confidence}%` }}
                                ></div>
                              </div>
                              <span className="text-white text-sm">{record.confidence}%</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                          {record.location || "Não informado"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="text-slate-400">
                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Nenhum registro encontrado</p>
                        <p className="text-sm mt-2">Os registros de ponto aparecerão aqui quando funcionários fizerem check-in/check-out</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {records && records.length > 0 && (
            <div className="px-6 py-4 bg-slate-800 bg-opacity-30 border-t border-slate-700">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-400">
                  Mostrando {records.length} registro{records.length !== 1 ? 's' : ''}
                </div>
                <div className="text-sm text-slate-400">
                  Total de {records.length} registro{records.length !== 1 ? 's' : ''} encontrado{records.length !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
