class IfoodAdapter {
  /**
   * Converte o JSON de detalhes do pedido do iFood para o formato do nosso banco de dados (Prisma).
   * @param {object} ifoodOrderData - O objeto de detalhes do pedido vindo do iFood.
   * @param {string} tenantId - O ID do tenant ao qual o pedido pertence.
   * @returns {object} Um objeto pronto para ser usado com `prisma.order.create`.
   */
  static toPrismaOrder(ifoodOrderData, tenantId) {
    const prismaOrder = {
      externalId: ifoodOrderData.id,
      displayId: ifoodOrderData.displayId,
      sourcePlatform: 'IFOOD',
      status: 'RECEIVED', // Nosso status interno inicial
      total: ifoodOrderData.payments.total.value,
      createdAt: new Date(ifoodOrderData.createdAt), // Converter para objeto Date
      
      tenant: { connect: { id: tenantId } }, // Conectar ao tenant

      // Mapeamento do Cliente
      customer: {
        connectOrCreate: {
          where: { tenantId_phone: { tenantId: tenantId, phone: ifoodOrderData.customer.phone } }, // Usar telefone como identificador único por tenant
          create: {
            tenant: { connect: { id: tenantId } },
            name: ifoodOrderData.customer.name,
            phone: ifoodOrderData.customer.phone,
            // document: ifoodOrderData.customer.document, // Se disponível
          },
        },
      },

      // Mapeamento do Endereço
      address: {
        create: {
          tenant: { connect: { id: tenantId } },
          streetName: ifoodOrderData.delivery.deliveryAddress.streetName,
          streetNumber: ifoodOrderData.delivery.deliveryAddress.streetNumber,
          complement: ifoodOrderData.delivery.deliveryAddress.complement,
          neighborhood: ifoodOrderData.delivery.deliveryAddress.neighborhood,
          city: ifoodOrderData.delivery.deliveryAddress.city,
          state: ifoodOrderData.delivery.deliveryAddress.state,
          postalCode: ifoodOrderData.delivery.deliveryAddress.postalCode,
          reference: ifoodOrderData.delivery.deliveryAddress.reference,
        },
      },

      items: {
        create: ifoodOrderData.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          notes: item.observations,
          modifiers: {
            create: item.options.map(mod => ({
              groupName: mod.name,
              name: mod.name,
              quantity: mod.quantity,
              price: mod.price,
            })),
          },
        })),
      },
    };
    return prismaOrder;
  }
}

module.exports = IfoodAdapter;
