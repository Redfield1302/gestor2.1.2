const express = require("express");
const { PrismaClient } = require("@prisma/client");
const handlebars = require("handlebars");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const prisma = new PrismaClient();

// Carregar o template de impressão
const printTemplatePath = path.join(__dirname, "../templates/print_order.html");
const printTemplateSource = fs.readFileSync(printTemplatePath, "utf8");
const compiledPrintTemplate = handlebars.compile(printTemplateSource);

/**
 * Função auxiliar para formatar datas
 */
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

/**
 * GET /api/orders
 * Retorna todos os pedidos com seus itens, modificadores, cliente e endereço
 */
router.get("/", async (req, res) => {
    try {
        const tenantId = req.headers['x-tenant-id'];
        
        const whereClause = tenantId ? { tenantId } : {};
        
        const orders = await prisma.order.findMany({
            where: whereClause,
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(orders);
    } catch (error) {
        console.error("Erro ao buscar pedidos:", error);
        res.status(500).json({ 
            error: "Erro ao buscar pedidos",
            message: error.message 
        });
    }
});

/**
 * GET /api/orders/:id
 * Retorna um pedido específico com todos os detalhes
 */
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const tenantId = req.headers['x-tenant-id'];

        const whereClause = tenantId ? { id, tenantId } : { id };

        const order = await prisma.order.findFirst({
            where: whereClause,
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
            }
        });

        if (!order) {
            return res.status(404).json({ error: "Pedido não encontrado" });
        }

        res.json(order);
    } catch (error) {
        console.error("Erro ao buscar pedido:", error);
        res.status(500).json({ 
            error: "Erro ao buscar pedido",
            message: error.message 
        });
    }
});

/**
 * PUT /api/orders/:id/status
 * Atualiza o status de um pedido
 */
router.put("/:id/status", async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const tenantId = req.headers['x-tenant-id'];

        // Validar status
        const validStatuses = ["RECEIVED", "CONFIRMED", "PREPARING", "READY", "DISPATCHED", "DELIVERED", "CANCELLED"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                error: "Status inválido",
                validStatuses 
            });
        }

        // Verificar se o pedido existe e pertence ao tenant
        const whereClause = tenantId ? { id, tenantId } : { id };
        
        const existingOrder = await prisma.order.findFirst({
            where: whereClause
        });

        if (!existingOrder) {
            return res.status(404).json({ error: "Pedido não encontrado" });
        }

        // Atualizar o pedido
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status },
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
            }
        });

        console.log(`Pedido ${updatedOrder.displayId} atualizado para status: ${status}`);
        res.json(updatedOrder);

    } catch (error) {
        console.error("Erro ao atualizar status do pedido:", error);
        res.status(500).json({ 
            error: "Erro ao atualizar status",
            message: error.message 
        });
    }
});

/**
 * GET /api/orders/status/:status
 * Retorna pedidos filtrados por status
 */
router.get("/status/:status", async (req, res) => {
    try {
        const { status } = req.params;
        const tenantId = req.headers['x-tenant-id'];

        const whereClause = tenantId ? { status, tenantId } : { status };

        const orders = await prisma.order.findMany({
            where: whereClause,
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(orders);
    } catch (error) {
        console.error("Erro ao buscar pedidos por status:", error);
        res.status(500).json({ 
            error: "Erro ao buscar pedidos",
            message: error.message 
        });
    }
});

/**
 * DELETE /api/orders/:id
 * Deleta um pedido (útil para testes)
 */
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const tenantId = req.headers['x-tenant-id'];

        // Verificar se o pedido existe e pertence ao tenant
        const whereClause = tenantId ? { id, tenantId } : { id };
        
        const existingOrder = await prisma.order.findFirst({
            where: whereClause
        });

        if (!existingOrder) {
            return res.status(404).json({ error: "Pedido não encontrado" });
        }

        // Deletar modificadores primeiro (devido às relações)
        await prisma.orderItemModifier.deleteMany({
            where: {
                orderItem: {
                    orderId: id
                }
            }
        });

        // Deletar itens
        await prisma.orderItem.deleteMany({
            where: { orderId: id }
        });

        // Deletar o pedido
        await prisma.order.delete({
            where: { id }
        });

        res.json({ message: "Pedido deletado com sucesso" });

    } catch (error) {
        console.error("Erro ao deletar pedido:", error);
        res.status(500).json({ 
            error: "Erro ao deletar pedido",
            message: error.message 
        });
    }
});

/**
 * POST /api/orders
 * Cria um novo pedido manualmente (para testes ou integração com PDV)
 */
router.post("/", async (req, res) => {
    try {
        const orderData = req.body;
        const tenantId = req.headers['x-tenant-id'];

        // Validar tenantId
        if (!tenantId) {
            return res.status(400).json({ 
                error: "Tenant ID não fornecido. Use o header X-Tenant-ID" 
            });
        }

        // Validar dados básicos
        if (!orderData.displayId || !orderData.total || !orderData.items) {
            return res.status(400).json({ 
                error: "Dados incompletos. Necessário: displayId, total, items" 
            });
        }

        // Criar o pedido
        const newOrder = await prisma.order.create({
            data: {
                tenantId,
                displayId: orderData.displayId,
                sourcePlatform: orderData.sourcePlatform || "MANUAL",
                status: orderData.status || "RECEIVED",
                total: orderData.total,
                // Conectar ou criar cliente
                customer: orderData.customer ? {
                    connectOrCreate: {
                        where: { 
                            tenantId_phone: {
                                tenantId,
                                phone: orderData.customer.phone || "no-phone-" + Date.now()
                            }
                        },
                        create: {
                            tenantId,
                            name: orderData.customer.name || "Cliente Interno",
                            phone: orderData.customer.phone,
                            document: orderData.customer.document,
                        }
                    }
                } : undefined,
                // Criar endereço
                address: orderData.address ? {
                    create: {
                        tenantId,
                        streetName: orderData.address.streetName,
                        streetNumber: orderData.address.streetNumber,
                        complement: orderData.address.complement,
                        neighborhood: orderData.address.neighborhood,
                        city: orderData.address.city,
                        state: orderData.address.state,
                        postalCode: orderData.address.postalCode,
                        reference: orderData.address.reference,
                    }
                } : undefined,
                items: {
                    create: orderData.items.map(item => ({
                        name: item.name,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.totalPrice,
                        notes: item.notes,
                        modifiers: item.modifiers ? {
                            create: item.modifiers.map(mod => ({
                                groupName: mod.groupName,
                                name: mod.name,
                                quantity: mod.quantity,
                                price: mod.price
                            }))
                        } : undefined
                    }))
                }
            },
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
            }
        });

        console.log(`Novo pedido criado: ${newOrder.displayId} para tenant: ${tenantId}`);
        res.status(201).json(newOrder);

    } catch (error) {
        console.error("Erro ao criar pedido:", error);
        res.status(500).json({ 
            error: "Erro ao criar pedido",
            message: error.message 
        });
    }
});

/**
 * GET /api/orders/:id/print
 * Retorna a comanda formatada em HTML para impressão.
 */
router.get("/:id/print", async (req, res) => {
    try {
        const { id } = req.params;
        const tenantId = req.headers['x-tenant-id'];

        const whereClause = tenantId ? { id, tenantId } : { id };

        const order = await prisma.order.findFirst({
            where: whereClause,
            include: {
                items: {
                    include: {
                        modifiers: true
                    }
                },
                customer: true,
                address: true,
                tenant: true,
            }
        });

        if (!order) {
            return res.status(404).send("Comanda não encontrada");
        }

        // Preparar dados para o template
        const data = {
            displayId: order.displayId,
            sourcePlatform: order.sourcePlatform,
            createdAt: formatDateTime(order.createdAt),
            status: order.status,
            total: order.total.toFixed(2),
            customerName: order.customer?.name || "N/A",
            customerPhone: order.customer?.phone || "N/A",
            addressStreet: order.address?.streetName || "N/A",
            addressNumber: order.address?.streetNumber || "S/N",
            addressComplement: order.address?.complement || "",
            addressNeighborhood: order.address?.neighborhood || "N/A",
            addressCity: order.address?.city || "N/A",
            addressState: order.address?.state || "N/A",
            addressPostalCode: order.address?.postalCode || "N/A",
            addressReference: order.address?.reference || "",
            items: order.items.map(item => ({
                ...item,
                totalPrice: item.totalPrice.toFixed(2),
                unitPrice: item.unitPrice.toFixed(2),
                modifiers: item.modifiers.map(mod => ({
                    ...mod,
                    price: mod.price.toFixed(2)
                }))
            })),
            // Dados do tenant
            restaurantName: order.tenant?.name || "Estabelecimento",
            restaurantAddress: "Endereço não configurado",
            restaurantPhone: "Telefone não configurado",
        };

        const html = compiledPrintTemplate(data);
        res.send(html);

    } catch (error) {
        console.error("Erro ao gerar comanda para impressão:", error);
        res.status(500).send("Erro ao gerar comanda para impressão.");
    }
});

module.exports = router;

