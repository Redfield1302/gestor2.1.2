import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate, formatCurrency, formatOrderStatus, getStatusColor } from '../utils/formatters';
import { Printer, MapPin, MessageCircle } from 'lucide-react';

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await apiClient.get('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = (orderId) => {
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/orders/${orderId}/print`, '_blank');
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground">Gerencie seus pedidos</p>
      </div>

      <div className="grid gap-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Pedido #{order.displayId}</CardTitle>
                  <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {formatOrderStatus(order.status)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {order.customer && (
                  <p className="text-sm"><strong>Cliente:</strong> {order.customer.name}</p>
                )}
                <p className="text-sm"><strong>Total:</strong> {formatCurrency(order.total)}</p>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" onClick={() => handlePrint(order.id)}>
                    <Printer className="w-4 h-4 mr-2" />
                    Imprimir
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
