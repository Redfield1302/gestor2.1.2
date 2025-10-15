const axios = require('axios');

const IFOOD_API_URL = 'https://merchant-api.ifood.com.br';

// --- ATENÇÃO ---
// Suas credenciais NUNCA devem ficar fixas no código em um projeto real.
// O ideal é usar variáveis de ambiente (process.env). Por enquanto, vamos deixá-las aqui para facilitar.
const CLIENT_ID = 'SEU_CLIENT_ID_AQUI'; // Lembre-se de trocar!
const CLIENT_SECRET = 'SEU_CLIENT_SECRET_AQUI'; // Lembre-se de trocar!

class IfoodApiService {
  /**
   * Realiza a autenticação na API do iFood para obter um token de acesso.
   * @returns {Promise<string>} O token de acesso.
   */
  async getAuthToken() {
    console.log('Iniciando autenticação com a API do iFood...');

    const params = new URLSearchParams();
    params.append('grantType', 'client_credentials');
    params.append('clientId', CLIENT_ID);
    params.append('clientSecret', CLIENT_SECRET);

    try {
      const response = await axios.post(
        `${IFOOD_API_URL}/authentication/v1.0/oauth/token`,
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const accessToken = response.data.accessToken;
      console.log('Token de acesso obtido com sucesso!');
      
      return accessToken;

    } catch (error) {
      console.error('Erro ao obter o token de acesso do iFood:');
      if (error.response) {
        console.error('Detalhes:', error.response.data);
      }
      throw new Error('Falha na autenticação com o iFood.');
    }
  }

  /**
   * Busca por novos eventos (pedidos, cancelamentos, etc.) na API do iFood.
   * @param {string} token - O token de acesso Bearer.
   * @returns {Promise<Array>} Uma lista de eventos.
   */
  async pollNewEvents(token) {
    console.log('Buscando por novos eventos na API do iFood...');

    try {
      const response = await axios.get(
        `${IFOOD_API_URL}/order/v1.0/events:polling`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        console.log(`Encontrados ${response.data.length} novos eventos.`);
        return response.data;
      }
      
      if (response.status === 204) {
        console.log('Nenhum novo evento encontrado.');
        return [];
      }

      return [];

    } catch (error) {
      console.error('Erro ao buscar eventos do iFood:');
      if (error.response) {
        console.error(`Status: ${error.response.status} - Detalhes:`, error.response.data);
      }
      return [];
    }
  }

  /**
   * Busca os detalhes completos de um pedido específico.
   * @param {string} orderId - O ID do pedido do iFood.
   * @param {string} token - O token de acesso.
   * @returns {Promise<object>} O objeto de detalhes do pedido.
   */
  async getOrderDetails(orderId, token) {
    console.log(`Buscando detalhes do pedido ${orderId}...`);
    try {
      const response = await axios.get(
        `${IFOOD_API_URL}/order/v1.0/orders/${orderId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar detalhes do pedido ${orderId}:`, error.response?.data);
      throw new Error('Falha ao buscar detalhes do pedido.');
    }
  }

  /**
   * Confirma o recebimento de um pedido no iFood.
   * @param {string} orderId - O ID do pedido a ser confirmado.
   * @param {string} token - O token de acesso.
   */
  async confirmOrder(orderId, token) {
    console.log(`Confirmando pedido ${orderId} no iFood...`);
    try {
      await axios.post(
        `${IFOOD_API_URL}/order/v1.0/orders/${orderId}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(`Pedido ${orderId} confirmado com sucesso!`);
    } catch (error) {
      console.error(`Erro ao confirmar o pedido ${orderId}:`, error.response?.data);
    }
  }

  /**
   * Envia o reconhecimento de eventos processados para o iFood.
   * @param {Array<string>} eventIds - Uma lista de IDs de eventos a serem reconhecidos.
   * @param {string} token - O token de acesso.
   */
  async acknowledgeEvents(eventIds, token) {
    if (eventIds.length === 0) return;
    console.log(`Reconhecendo ${eventIds.length} eventos...`);
    try {
      const payload = eventIds.map(id => ({ id }));
      await axios.post(
        `${IFOOD_API_URL}/order/v1.0/events/acknowledgment`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Eventos reconhecidos com sucesso.');
    } catch (error) {
      console.error('Erro ao reconhecer eventos:', error.response?.data);
    }
  }
}

module.exports = new IfoodApiService();
