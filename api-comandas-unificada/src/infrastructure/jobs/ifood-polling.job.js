const { PrismaClient } = require('@prisma/client');
const ifoodService = require('../../adapters/ifood/IfoodApiService');
const IfoodAdapter = require('../../adapters/ifood/IfoodAdapter');

const prisma = new PrismaClient();

// Variável para guardar o token e sua data de expiração
let tokenCache = {
  accessToken: null,
  expiresAt: 0,
};

/**
 * Obtém um token, usando o cache se for válido, ou buscando um novo.
 */
async function getValidToken() {
  if (tokenCache.accessToken && Date.now() < tokenCache.expiresAt) {
    console.log('Usando token do cache.');
    return tokenCache.accessToken;
  }
  
  const token = await ifoodService.getAuthToken();
  tokenCache.accessToken = token;
  // O token do iFood dura 1 hora (3600s). Vamos renová-lo em 55 minutos.
  tokenCache.expiresAt = Date.now() + 55 * 60 * 1000; // 55 minutos em milissegundos
  
  return token;
}

/**
 * Função principal do worker que processa o ciclo de eventos.
 */
async function processEvents() {
  console.log('--- Iniciando ciclo do worker ---');
  try {
    const token = await getValidToken();
    const events = await ifoodService.pollNewEvents(token);

    if (events.length === 0) {
      console.log('--- Ciclo finalizado: Nenhum evento. ---');
      return;
    }

    const eventsToAcknowledge = [];

    for (const event of events) {
      if (event.code === 'PLACED') {
        console.log(`Novo pedido recebido: ${event.orderId}`);
        
        // 1. Buscar detalhes do pedido
        const orderDetails = await ifoodService.getOrderDetails(event.orderId, token);
        
        // 2. Traduzir para o formato do Prisma
        const prismaOrderData = IfoodAdapter.toPrismaOrder(orderDetails);
        
        // 3. Salvar no banco de dados
        const newOrder = await prisma.order.create({
          data: prismaOrderData,
        });
        console.log(`Pedido ${newOrder.displayId} salvo no banco de dados com ID: ${newOrder.id}`);
        
        // 4. Confirmar o pedido no iFood
        await ifoodService.confirmOrder(event.orderId, token);
      }
      
      // Adiciona o ID do evento à lista para reconhecimento
      eventsToAcknowledge.push(event.id);
    }

    // 5. Reconhecer todos os eventos processados
    if (eventsToAcknowledge.length > 0) {
      await ifoodService.acknowledgeEvents(eventsToAcknowledge, token);
    }

    console.log('--- Ciclo finalizado com sucesso. ---');

  } catch (error) {
    console.error('Ocorreu um erro grave no ciclo do worker:', error.message);
  }
}

/**
 * Inicia o worker para rodar a cada 30 segundos.
 */
function startWorker() {
  console.log('Worker do iFood iniciado. Buscando eventos a cada 30 segundos.');
  // Roda uma vez imediatamente ao iniciar
  processEvents();
  // E depois agenda para rodar em intervalos
  setInterval(processEvents, 30000);
}

module.exports = { startWorker };
