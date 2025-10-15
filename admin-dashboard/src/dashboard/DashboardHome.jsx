import { useEffect, useState } from 'react';
import { ShoppingCart, DollarSign, Package, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import apiClient from '../api/apiClient';
import { formatCurrency } from '../utils/formatters';

export const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    ordersToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        apiClient.get('/orders'),
        apiClient.get('/products'),
      ]);

      const orders = ordersRes.data;
      const products = productsRes.data;

      const today = new Date().toDateString();
      const ordersToday = orders.filter(
        (order) => new Date(order.createdAt).toDateString() === today
      ).length;

      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

      setStats({
        totalOrders: orders.length,
        totalRevenue,
        totalProducts: products.length,
        ordersToday,
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Pedidos Hoje',
      value: stats.ordersToday,
      icon: ShoppingCart,
      color: 'text-blue-600',
    },
    {
      title: 'Receita Total',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      title: 'Total de Pedidos',
      value: stats.totalOrders,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
    {
      title: 'Produtos',
      value: stats.totalProducts,
      icon: Package,
      color: 'text-orange-600',
    },
  ];

  if (loading) {
    return <div className="p-6">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral do seu negócio</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
