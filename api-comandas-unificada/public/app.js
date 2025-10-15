// Configuração da API
const API_URL = 'http://localhost:3000/api';

// Estado da aplicação
let currentFilter = 'all';
let lastOrderCount = 0;
let orders = [];

// Mapeamento de status para texto legível
const statusLabels = {
    'RECEIVED': 'Recebido',
    'CONFIRMED': 'Confirmado',
    'IN_PREPARATION': 'Em Preparo',
    'READY': 'Pronto',
    'DISPATCHED': 'Despachado'
};

// Mapeamento de próximas ações por status
const nextActions = {
    'RECEIVED': { status: 'CONFIRMED', label: '✓ Confirmar Pedido' },
    'CONFIRMED': { status: 'IN_PREPARATION', label: '👨‍🍳 Iniciar Preparo' },
    'IN_PREPARATION': { status: 'READY', label: '✓ Marcar como Pronto' },
    'READY': { status: 'DISPATCHED', label: '🚚 Despachar Pedido' },
    'DISPATCHED': null // Sem próxima ação
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    setupFilters();
    loadOrders();
    
    // Atualiza a cada 5 segundos
    setInterval(loadOrders, 5000);
});

// Configurar filtros
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.status;
            renderOrders();
        });
    });
}

// Carregar pedidos da API
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        if (!response.ok) {
            throw new Error('Erro ao carregar pedidos');
        }
        
        const data = await response.json();
        
        // Verificar se há novos pedidos
        if (data.length > lastOrderCount) {
            playNotificationSound();
            // Marcar novos pedidos
            const newOrdersCount = data.length - lastOrderCount;
            console.log(`${newOrdersCount} novo(s) pedido(s) recebido(s)!`);
        }
        
        lastOrderCount = data.length;
        orders = data;
        
        renderOrders();
        updateHeader();
        
    } catch (error) {
        console.error('Erro ao carregar pedidos:', error);
    }
}

// Renderizar pedidos na tela
function renderOrders() {
    const container = document.getElementById('comandas-container');
    
    // Filtrar pedidos
    let filteredOrders = orders;
    if (currentFilter !== 'all') {
        filteredOrders = orders.filter(order => order.status === currentFilter);
    }
    
    // Se não houver pedidos
    if (filteredOrders.length === 0) {
        container.innerHTML = '<div class="empty-state">Nenhum pedido encontrado</div>';
        return;
    }
    
    // Renderizar cada pedido
    container.innerHTML = filteredOrders.map(order => createOrderCard(order)).join('');
}

// Criar card de pedido
function createOrderCard(order) {
    const nextAction = nextActions[order.status];
    const isNew = isOrderNew(order);
    
    // Gerar links de Google Maps e WhatsApp
    const googleMapsLink = generateGoogleMapsLink(order.address);
    const whatsappLink = generateWhatsAppLink(order.customer, order.displayId);

    return `
        <div class="comanda-card ${isNew ? 'new-order' : ''}" data-order-id="${order.id}">
            <div class="comanda-header">
                <div class="comanda-id">#${order.displayId}</div>
                <div class="comanda-source">${order.sourcePlatform}</div>
            </div>
            
            <div class="comanda-info">
                <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span class="comanda-status status-${order.status}">
                        ${statusLabels[order.status] || order.status}
                    </span>
                </div>
                <div class="info-row">
                    <span class="info-label">Horário:</span>
                    <span class="info-value">${formatDate(order.createdAt)}</span>
                </div>
                ${order.customer ? `
                <div class="info-row">
                    <span class="info-label">Cliente:</span>
                    <span class="info-value">${order.customer.name}</span>
                </div>
                ` : ''}
                ${order.address ? `
                <div class="info-row">
                    <span class="info-label">Endereço:</span>
                    <span class="info-value">${order.address.streetName}, ${order.address.streetNumber}</span>
                </div>
                ` : ''}
            </div>
            
            <div class="comanda-items">
                <h4>Itens do Pedido:</h4>
                ${order.items.map(item => createItemHTML(item)).join('')}
            </div>
            
            <div class="comanda-total">
                Total: R$ ${order.total.toFixed(2)}
            </div>
            
            <div class="comanda-actions">
                ${nextAction ? `
                    <button class="action-btn" onclick="updateOrderStatus('${order.id}', '${nextAction.status}')">
                        ${nextAction.label}
                    </button>
                ` : '<div style="text-align: center; color: #28a745; font-weight: bold; padding: 10px;">✓ Pedido Finalizado</div>'}
                
                <button class="action-btn" onclick="printOrder('${order.id}')">
                    🖨️ Imprimir Comanda
                </button>

                ${googleMapsLink ? `
                    <a href="${googleMapsLink}" target="_blank" class="action-btn" style="background: #4285F4; text-align: center; text-decoration: none;">
                        📍 Ver no Mapa
                    </a>
                ` : ''}

                ${whatsappLink ? `
                    <a href="${whatsappLink}" target="_blank" class="action-btn" style="background: #25D366; text-align: center; text-decoration: none;">
                        💬 Chamar no WhatsApp
                    </a>
                ` : ''}
            </div>
        </div>
    `;
}

// Criar HTML de um item
function createItemHTML(item) {
    let html = `
        <div class="item">
            <div class="item-main">
                <span class="item-name">${item.quantity}x ${item.name}</span>
                <span class="item-qty-price">R$ ${item.unitPrice.toFixed(2)} cada = R$ ${item.totalPrice.toFixed(2)}</span>
            </div>
    `;
    
    // Adicionar modificadores se houver
    if (item.modifiers && item.modifiers.length > 0) {
        html += item.modifiers.map(mod => `
            <div class="modifier">
                + ${mod.name} ${mod.price > 0 ? `(+R$ ${mod.price.toFixed(2)})` : ''}
            </div>
        `).join('');
    }
    
    if (item.notes) {
        html += `<div class="modifier">📝 ${item.notes}</div>`;
    }
    
    html += '</div>';
    return html;
}

// Verificar se o pedido é novo (criado nos últimos 30 segundos)
function isOrderNew(order) {
    const orderTime = new Date(order.createdAt).getTime();
    const now = Date.now();
    return (now - orderTime) < 30000; // 30 segundos
}

// Atualizar status do pedido
async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (!response.ok) {
            throw new Error('Erro ao atualizar status');
        }
        
        // Recarregar pedidos
        await loadOrders();
        
    } catch (error) {
        console.error('Erro ao atualizar status:', error);
        alert('Erro ao atualizar status do pedido. Tente novamente.');
    }
}

// Função para imprimir comanda
function printOrder(orderId) {
    window.open(`${API_URL}/orders/${orderId}/print`, '_blank');
}

// Gerar link do Google Maps
function generateGoogleMapsLink(address) {
    if (!address || !address.streetName) return null;
    const fullAddress = `${address.streetName}, ${address.streetNumber || ''} - ${address.neighborhood || ''}, ${address.city || ''} - ${address.state || ''}, ${address.postalCode || ''}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
}

// Gerar link do WhatsApp
function generateWhatsAppLink(customer, displayId) {
    if (!customer || !customer.phone) return null;
    // Remover caracteres não numéricos e garantir formato internacional (ex: 5511999998888)
    const phoneNumber = customer.phone.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá ${customer.name || ''}! Sobre o seu pedido #${displayId}:`);
    return `https://wa.me/${phoneNumber}?text=${message}`;
}

// Tocar som de notificação
function playNotificationSound() {
    const audio = document.getElementById('notification-sound');
    if (audio) {
        audio.play().catch(err => {
            console.log('Não foi possível tocar o som de notificação:', err);
        });
    }
}

// Formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Atualizar informações do cabeçalho
function updateHeader() {
    document.getElementById('total-pedidos').textContent = `Total de Pedidos: ${orders.length}`;
    
    const now = new Date();
    document.getElementById('ultimo-update').textContent = 
        `Última atualização: ${now.toLocaleTimeString('pt-BR')}`;
}
