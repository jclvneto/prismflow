import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Users, CheckCircle, Video, Clock } from "lucide-react";

interface DashboardMetrics {
  totalEmployees: number;
  presentToday: number;
  recognitionsToday: number;
  hoursWorked: number;
}

interface ActivityItem {
  id: string;
  employee: {
    name: string;
    role: string;
  } | null;
  type: string;
  timestamp: string;
  isManual: boolean;
}

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: activity, isLoading: activityLoading } = useQuery<ActivityItem[]>({
    queryKey: ["/api/dashboard/activity"],
  });

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActivityIcon = (type: string) => {
    return type === "check-in" ? "🟢" : "🔴";
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Visão geral do sistema de ponto</p>
      </div>
      
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <Card className="glass hover-glow transition-all duration-200 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total de Funcionários</p>
                <p className="text-3xl font-bold text-white mt-1" data-testid="metric-total-employees">
                  {metricsLoading ? "..." : metrics?.totalEmployees || 0}
                </p>
                <p className="text-accent text-sm mt-2">Sistema ativo</p>
              </div>
              <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass hover-glow transition-all duration-200 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Presentes Hoje</p>
                <p className="text-3xl font-bold text-white mt-1" data-testid="metric-present-today">
                  {metricsLoading ? "..." : metrics?.presentToday || 0}
                </p>
                <p className="text-accent text-sm mt-2">
                  {metrics && metrics.totalEmployees > 0 
                    ? `${Math.round((metrics.presentToday / metrics.totalEmployees) * 100)}% taxa de presença`
                    : "Calculando..."
                  }
                </p>
              </div>
              <div className="w-12 h-12 gradient-secondary rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass hover-glow transition-all duration-200 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Reconhecimentos Hoje</p>
                <p className="text-3xl font-bold text-white mt-1" data-testid="metric-recognitions-today">
                  {metricsLoading ? "..." : metrics?.recognitionsToday || 0}
                </p>
                <p className="text-warning text-sm mt-2">Sistema ativo</p>
              </div>
              <div className="w-12 h-12 bg-warning bg-opacity-20 rounded-xl flex items-center justify-center">
                <Video className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass hover-glow transition-all duration-200 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Horas Estimadas</p>
                <p className="text-3xl font-bold text-white mt-1" data-testid="metric-hours-worked">
                  {metricsLoading ? "..." : `${metrics?.hoursWorked || 0}h`}
                </p>
                <p className="text-accent text-sm mt-2">Esta semana</p>
              </div>
              <div className="w-12 h-12 bg-purple-500 bg-opacity-20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Recent Activity and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="glass border-slate-600">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Atividade Recente</h3>
            <div className="space-y-4" data-testid="activity-list">
              {activityLoading ? (
                <div className="text-slate-400">Carregando atividade...</div>
              ) : activity && activity.length > 0 ? (
                activity.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {item.employee?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">
                        {item.employee?.name || "Funcionário não encontrado"}
                      </p>
                      <p className="text-slate-400 text-sm">
                        {item.type === "check-in" ? "Check-in" : "Check-out"} realizado • {formatTime(item.timestamp)}
                        {item.isManual && " (Manual)"}
                      </p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-accent"></div>
                  </div>
                ))
              ) : (
                <div className="text-slate-400">Nenhuma atividade recente</div>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass border-slate-600">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Sistema Status</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-accent rounded-full animate-pulse-subtle"></div>
                  <span className="text-slate-300">Sistema de Reconhecimento</span>
                </div>
                <span className="text-accent font-medium" data-testid="status-recognition">Online</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-accent rounded-full animate-pulse-subtle"></div>
                  <span className="text-slate-300">Base de Dados</span>
                </div>
                <span className="text-accent font-medium" data-testid="status-database">Conectado</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-warning rounded-full animate-pulse-subtle"></div>
                  <span className="text-slate-300">Backup</span>
                </div>
                <span className="text-warning font-medium" data-testid="status-backup">Em Progresso</span>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-slate-800 bg-opacity-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 text-sm">Uso do Plano</span>
                <span className="text-white font-medium" data-testid="plan-usage">
                  {metrics ? `${Math.round((metrics.totalEmployees / 50) * 100)}%` : "0%"}
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-accent to-primary h-2 rounded-full transition-all duration-300" 
                  style={{ width: metrics ? `${Math.min((metrics.totalEmployees / 50) * 100, 100)}%` : "0%" }}
                ></div>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {metrics ? `${metrics.totalEmployees}/50 funcionários ativos` : "0/50 funcionários ativos"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
