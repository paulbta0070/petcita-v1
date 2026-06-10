import React from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Calendar, 
  Dog, 
  Users, 
  AlertTriangle, 
  Package, 
  CreditCard, 
  Star, 
  Briefcase 
} from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/citas", label: "Citas", icon: Calendar },
    { href: "/mascotas", label: "Mascotas", icon: Dog },
    { href: "/clientes", label: "Clientes", icon: Users },
    { href: "/urgencias", label: "Urgencias", icon: AlertTriangle },
    { href: "/inventario", label: "Inventario", icon: Package },
    { href: "/pagos", label: "Pagos", icon: CreditCard },
    { href: "/resenas", label: "Reseñas", icon: Star },
    { href: "/servicios", label: "Servicios", icon: Briefcase },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-sidebar-primary-foreground tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-sidebar-primary rounded-md flex items-center justify-center">
              <Dog className="w-5 h-5" />
            </div>
            PetCita
          </h1>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/60 text-center">
          PetCita v1.0
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card flex items-center px-8 shadow-sm">
          <h2 className="text-lg font-medium text-foreground">
            {navItems.find(item => location === item.href || (item.href !== "/" && location.startsWith(item.href)))?.label || "PetCita"}
          </h2>
        </header>
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}