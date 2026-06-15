import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { 
  BarChart3, 
  BookOpen, 
  Activity, 
  Eye, 
  Settings, 
  LogOut,
  TerminalSquare
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Activity },
  { href: "/analyzer", label: "Analyzer", icon: TerminalSquare },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/statistics", label: "Statistics", icon: BarChart3 },
  { href: "/watchlist", label: "Watchlist", icon: Eye },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
      },
      onError: () => {
        // Even if server fails, clear local state
        logout();
      }
    });
  };

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-sidebar flex flex-col hidden md:flex fixed h-full z-10">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 font-mono font-bold text-lg text-primary tracking-tight">
            <TerminalSquare className="h-5 w-5" />
            <span>SMART_MONEY</span>
          </div>
          <div className="text-[10px] text-muted-foreground font-mono mt-1 uppercase tracking-widest">
            Terminal V1.0.0
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-mono text-muted-foreground uppercase mb-4 tracking-wider">Systems</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 text-sm font-mono transition-colors ${isActive ? "bg-primary/10 text-primary border-l-2 border-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground border-l-2 border-transparent"}`}>
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-1">
          <Link href="/settings" className={`flex items-center gap-3 px-3 py-2 text-sm font-mono transition-colors ${location === '/settings' ? "bg-primary/10 text-primary border-l-2 border-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground border-l-2 border-transparent"}`}>
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-mono text-muted-foreground hover:bg-muted hover:text-foreground border-l-2 border-transparent transition-colors text-left"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 relative">
        <div className="absolute inset-0 p-6 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
