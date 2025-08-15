import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Subscription } from "@shared/schema";
import { Check, Star, Zap, Crown, Calendar, Users, BarChart3 } from "lucide-react";

const plans = [
  {
    id: "basic",
    name: "Básico",
    price: 39,
    maxEmployees: 10,
    maxRecognitions: 1000,
    features: [
      "Até 10 funcionários",
      "1.000 reconhecimentos/mês",
      "Relatórios básicos",
      "Suporte por email",
    ],
    icon: Users,
    color: "slate",
  },
  {
    id: "pro",
    name: "Pro",
    price: 99,
    maxEmployees: 50,
    maxRecognitions: 5000,
    features: [
      "Até 50 funcionários",
      "5.000 reconhecimentos/mês",
      "Relatórios avançados",
      "Suporte prioritário",
      "API integração",
    ],
    icon: Star,
    color: "primary",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 199,
    maxEmployees: 999,
    maxRecognitions: 99999,
    features: [
      "Funcionários ilimitados",
      "Reconhecimentos ilimitados",
      "Dashboard personalizado",
      "Suporte 24/7",
      "Recursos customizados",
    ],
    icon: Crown,
    color: "secondary",
  },
];

export default function SubscriptionPage() {
  const { toast } = useToast();

  const { data: subscription, isLoading } = useQuery<Subscription>({
    queryKey: ["/api/subscription"],
  });

  const handleUpgrade = (planId: string) => {
    toast({
      title: "Redirecionando para pagamento",
      description: `Atualizando para o plano ${plans.find(p => p.id === planId)?.name}...`,
    });
    // In a real app, this would redirect to payment processor
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-accent";
      case "past_due":
        return "bg-warning";
      case "canceled":
        return "bg-red-500";
      default:
        return "bg-slate-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Ativo";
      case "past_due":
        return "Pendente";
      case "canceled":
        return "Cancelado";
      default:
        return "Desconhecido";
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-white">Carregando informações de assinatura...</div>
      </div>
    );
  }

  const currentPlan = plans.find(p => p.id === subscription?.plan);
  const employeeUsage = subscription ? ((subscription.currentEmployees || 0) / subscription.maxEmployees) * 100 : 0;
  const recognitionUsage = subscription ? ((subscription.currentRecognitions || 0) / subscription.maxRecognitions) * 100 : 0;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Assinatura</h1>
        <p className="text-slate-400">Gerencie seu plano e recursos</p>
      </div>
      
      {/* Current Plan */}
      {subscription && (
        <Card className="glass border-slate-600 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-white">Plano Atual</h3>
                <p className="text-slate-400">Sua assinatura ativa</p>
              </div>
              <div className="text-right">
                <Badge className={`${getStatusColor(subscription.status)} bg-opacity-20 text-white`} data-testid="subscription-status">
                  {getStatusLabel(subscription.status)}
                </Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  {currentPlan?.icon && <currentPlan.icon className="w-6 h-6 text-primary" />}
                  <h4 className="text-white font-semibold text-2xl" data-testid="current-plan-name">
                    Plano {currentPlan?.name || subscription.plan}
                  </h4>
                </div>
                <p className="text-slate-400 text-sm">R$ {currentPlan?.price || 0}/mês</p>
                <p className="text-slate-500 text-xs mt-2">
                  Próxima cobrança: {formatDate(subscription.nextBilling)}
                </p>
              </div>
              
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <p className="text-slate-400 text-sm">Funcionários</p>
                </div>
                <div className="space-y-2">
                  <Progress 
                    value={employeeUsage} 
                    className="w-full h-2" 
                    data-testid="employee-usage-progress"
                  />
                  <span className="text-white text-sm" data-testid="employee-usage">
                    {subscription.currentEmployees}/{subscription.maxEmployees}
                  </span>
                </div>
              </div>
              
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-slate-400" />
                  <p className="text-slate-400 text-sm">Reconhecimentos</p>
                </div>
                <div className="space-y-2">
                  <Progress 
                    value={recognitionUsage} 
                    className="w-full h-2" 
                    data-testid="recognition-usage-progress"
                  />
                  <span className="text-white text-sm" data-testid="recognition-usage">
                    {(subscription.currentRecognitions || 0).toLocaleString()}/{subscription.maxRecognitions.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Available Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrentPlan = plan.id === subscription?.plan;
          const IconComponent = plan.icon;
          
          return (
            <Card
              key={plan.id}
              className={`glass transition-all duration-200 ${
                plan.popular 
                  ? "border-2 border-primary relative hover-glow" 
                  : "border-slate-600 hover:border-slate-500"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-white font-semibold">
                    Mais Popular
                  </Badge>
                </div>
              )}
              
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                    plan.color === "primary" ? "gradient-primary" : 
                    plan.color === "secondary" ? "gradient-secondary" :
                    "bg-slate-600"
                  }`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2" data-testid={`plan-name-${plan.id}`}>
                    {plan.name}
                  </h3>
                  <div className="text-3xl font-bold text-white mb-1" data-testid={`plan-price-${plan.id}`}>
                    R$ {plan.price}
                  </div>
                  <p className="text-slate-400 text-sm">por mês</p>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-slate-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isCurrentPlan}
                  className={`w-full font-semibold transition-all duration-200 ${
                    isCurrentPlan
                      ? "glass text-slate-400 cursor-not-allowed"
                      : plan.popular
                      ? "gradient-primary text-white hover-glow"
                      : plan.color === "secondary"
                      ? "gradient-secondary text-white hover-glow"
                      : "glass text-slate-300 border-slate-600 hover:bg-slate-700 hover:bg-opacity-50"
                  }`}
                  data-testid={`button-plan-${plan.id}`}
                >
                  {isCurrentPlan ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Plano Atual
                    </>
                  ) : plan.price > (currentPlan?.price || 0) ? (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Fazer Upgrade
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4 mr-2" />
                      Selecionar Plano
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Billing Information */}
      {subscription && (
        <Card className="glass border-slate-600 mt-8">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Informações de Cobrança</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-slate-400 text-sm mb-2">Status da Assinatura</p>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    subscription.status === "active" ? "bg-accent animate-pulse-subtle" : "bg-slate-500"
                  }`}></div>
                  <span className="text-white font-medium">
                    {getStatusLabel(subscription.status)}
                  </span>
                </div>
              </div>
              
              <div>
                <p className="text-slate-400 text-sm mb-2">Próxima Cobrança</p>
                <p className="text-white font-medium" data-testid="next-billing">
                  {formatDate(subscription.nextBilling)}
                </p>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-slate-800 bg-opacity-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 text-sm">Uso Geral do Plano</span>
                <span className="text-white font-medium">
                  {Math.round(Math.max(employeeUsage, recognitionUsage))}%
                </span>
              </div>
              <Progress 
                value={Math.max(employeeUsage, recognitionUsage)} 
                className="w-full h-2"
              />
              <p className="text-xs text-slate-400 mt-2">
                Baseado no maior uso entre funcionários e reconhecimentos
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
