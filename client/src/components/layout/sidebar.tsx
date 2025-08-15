import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Users, 
  Video, 
  FileText, 
  Settings, 
  Star,
  LogOut,
  Fingerprint
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Funcionários", href: "/employees", icon: Users },
  { name: "Reconhecimento", href: "/recognition", icon: Video },
  { name: "Registros", href: "/records", icon: FileText },
  { name: "Configurações", href: "/settings", icon: Settings },
  { name: "Assinatura", href: "/subscription", icon: Star },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="hidden md:flex w-64 glass-dark border-r border-slate-700 flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center" data-testid="logo">
            <Fingerprint className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-white font-semibold">FaceTime Pro</h2>
            <p className="text-xs text-slate-400">v2.1.0</p>
          </div>
        </div>
        
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href === "/dashboard" && location === "/");
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary bg-opacity-20 text-primary"
                      : "text-slate-300 hover:bg-slate-700 hover:bg-opacity-50"
                  }`}
                  data-testid={`nav-${item.href.slice(1) || 'dashboard'}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="absolute bottom-6 left-6 right-6">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium" data-testid="user-name">{user?.name}</p>
              <p className="text-slate-400 text-xs">Gestor</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
