import { Home, Package, Settings, ShoppingCart, Users, LogOut, Monitor } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTenant } from '../hooks/useTenant';
import { Button } from '@/components/ui/button';

export const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  const { tenant } = useTenant();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/dashboard/orders', icon: ShoppingCart, label: 'Pedidos' },
    { path: '/dashboard/products', icon: Package, label: 'Produtos' },
    { path: '/dashboard/settings', icon: Settings, label: 'Configurações' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold text-sidebar-foreground">
          {tenant?.name || 'Admin'}
        </h1>
        <p className="text-sm text-sidebar-foreground/60">{tenant?.segment || 'Dashboard'}</p>
      </div>

      {/* Atalho destacado para o Monitor de Pedidos */}
      <div className="p-4">
        <Link to="/dashboard/orders">
          <Button 
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            size="lg"
          >
            <Monitor className="w-5 h-5 mr-2" />
            Monitor de Pedidos
          </Button>
        </Link>
      </div>
      
      <nav className="flex-1 p-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
              isActive(item.path)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      
      <div className="p-4 border-t border-sidebar-border">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
};