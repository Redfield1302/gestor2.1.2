// Status de pedidos
export const ORDER_STATUSES = [
  { value: 'RECEIVED', label: 'Recebido', color: 'blue' },
  { value: 'CONFIRMED', label: 'Confirmado', color: 'green' },
  { value: 'PREPARING', label: 'Em Preparo', color: 'yellow' },
  { value: 'READY', label: 'Pronto', color: 'purple' },
  { value: 'DISPATCHED', label: 'Despachado', color: 'indigo' },
  { value: 'DELIVERED', label: 'Entregue', color: 'gray' },
  { value: 'CANCELLED', label: 'Cancelado', color: 'red' },
];

// Segmentos de negócio
export const BUSINESS_SEGMENTS = [
  { value: 'pizzaria', label: 'Pizzaria' },
  { value: 'petshop', label: 'Pet Shop' },
  { value: 'barbearia', label: 'Barbearia' },
  { value: 'lanchonete', label: 'Lanchonete' },
  { value: 'restaurante', label: 'Restaurante' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'salao', label: 'Salão de Beleza' },
  { value: 'outro', label: 'Outro' },
];

// Plataformas de origem
export const SOURCE_PLATFORMS = [
  { value: 'IFOOD', label: 'iFood' },
  { value: 'RAPPI', label: 'Rappi' },
  { value: 'UBEREATS', label: 'Uber Eats' },
  { value: 'MANUAL', label: 'Manual' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
];
