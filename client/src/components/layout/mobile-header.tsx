import { Fingerprint } from "lucide-react";
import MobileSidebar from "./mobile-sidebar";

interface MobileHeaderProps {
  title: string;
}

export default function MobileHeader({ title }: MobileHeaderProps) {
  return (
    <header className="md:hidden glass-dark border-b border-slate-700 p-4 sticky top-0 z-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
            <Fingerprint className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-white font-semibold text-lg">{title}</h1>
        </div>
        <MobileSidebar />
      </div>
    </header>
  );
}