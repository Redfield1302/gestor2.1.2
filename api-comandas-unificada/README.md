# API de Comandas Unificada

Sistema de gerenciamento de pedidos com integração para múltiplas plataformas de delivery (iFood, Rappi, etc.) usando arquitetura de adaptadores.

## 🚀 Funcionalidades

- ✅ Integração automática com API do iFood
- ✅ Modelo de dados unificado para múltiplas plataformas
- ✅ Frontend de monitoramento em tempo real
- ✅ Atualização de status de pedidos
- ✅ Notificação sonora para novos pedidos
- ✅ Arquitetura escalável com adaptadores
- ✅ API RESTful completa

## 📋 Pré-requisitos

- Node.js (versão 14 ou superior)
- npm ou yarn
- Credenciais da API do iFood (Client ID e Client Secret)

## 🔧 Instalação

1. **Descompacte o projeto**
   ```bash
   unzip api-comandas-unificada.zip
   cd api-comandas-unificada
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure suas credenciais do iFood**
   
   Abra o arquivo `src/adapters/ifood/IfoodApiService.js` e substitua:
   ```javascript
   const CLIENT_ID = 'SEU_CLIENT_ID_AQUI';
   const CLIENT_SECRET = 'SEU_CLIENT_SECRET_AQUI';
   ```

4. **Prepare o banco de dados**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Inicie o servidor**
   ```bash
   npm run dev
   ```

## 🌐 Acessando a Aplicação

Após iniciar o servidor, acesse:

- **Frontend (Monitor de Comandas)**: http://localhost:3000
- **API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/health

## 📡 Endpoints da API

### Pedidos

#### `GET /api/orders`
Retorna todos os pedidos com itens e modificadores.

**Resposta:**
```json
[
  {
    "id": "clxxx...",
    "externalId": "ifood-order-123",
    "displayId": "1234",
    "sourcePlatform": "IFOOD",
    "status": "RECEIVED",
    "total": 45.90,
    "createdAt": "2024-10-02T10:30:00Z",
    "items": [...]
  }
]
```

#### `GET /api/orders/:id`
Retorna um pedido específico.

#### `PUT /api/orders/:id/status`
Atualiza o status de um pedido.

**Body:**
```json
{
  "status": "CONFIRMED"
}
```

**Status válidos:**
- `RECEIVED` - Pedido recebido
- `CONFIRMED` - Pedido confirmado
- `IN_PREPARATION` - Em preparo
- `READY` - Pronto para entrega
- `DISPATCHED` - Despachado

#### `GET /api/orders/status/:status`
Retorna pedidos filtrados por status.

#### `POST /api/orders`
Cria um novo pedido manualmente (útil para testes ou integração com PDV).

**Body:**
```json
{
  "displayId": "5678",
  "sourcePlatform": "INTERNAL",
  "total": 35.00,
  "items": [
    {
      "name": "Pizza Margherita",
      "quantity": 1,
      "unitPrice": 35.00,
      "totalPrice": 35.00,
      "notes": "Sem cebola",
      "modifiers": [
        {
          "groupName": "Tamanho",
          "name": "Grande",
          "quantity": 1,
          "price": 0
        }
      ]
    }
  ]
}
```

#### `DELETE /api/orders/:id`
Deleta um pedido (útil para testes).

## 🏗️ Arquitetura do Projeto

```
api-comandas-unificada/
├── src/
│   ├── adapters/              # Adaptadores para integrações externas
│   │   └── ifood/
│   │       ├── IfoodAdapter.js      # Tradutor de dados do iFood
│   │       └── IfoodApiService.js   # Comunicação com API do iFood
│   │
│   ├── core/                  # Núcleo da aplicação (agnóstico)
│   │   ├── application/
│   │   │   └── services/
│   │   └── domain/
│   │       └── repositories/
│   │
│   ├── infrastructure/        # Detalhes de implementação
│   │   ├── database/
│   │   ├── http/
│   │   │   └── routes/
│   │   │       └── orderRoutes.js   # Rotas da API
│   │   └── jobs/
│   │       └── ifood-polling.job.js # Worker de polling
│   │
│   └── server.js              # Servidor Express
│
├── public/                    # Frontend
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── notification.mp3
│
├── prisma/                    # Configuração do banco de dados
│   └── schema.prisma
│
└── package.json
```

## 🎨 Frontend - Monitor de Comandas

O frontend oferece:

- **Visualização em tempo real** dos pedidos
- **Filtros por status** para organização
- **Botões de ação** para atualizar status
- **Notificação sonora** para novos pedidos
- **Animações** para pedidos recém-chegados
- **Atualização automática** a cada 5 segundos

### Fluxo de Status

```
RECEIVED → CONFIRMED → IN_PREPARATION → READY → DISPATCHED
```

Cada card de pedido mostra o botão da próxima ação apropriada.

## 🔄 Worker de Integração

O worker do iFood roda em segundo plano e:

1. Busca novos eventos a cada 30 segundos
2. Obtém detalhes completos dos pedidos
3. Traduz para o modelo unificado
4. Salva no banco de dados
5. Confirma o pedido no iFood
6. Reconhece os eventos processados

## 🗄️ Modelo de Dados

### Order (Pedido)
- `id`: ID interno único
- `externalId`: ID na plataforma externa
- `displayId`: ID curto para exibição
- `sourcePlatform`: Origem (IFOOD, RAPPI, INTERNAL)
- `status`: Status atual
- `total`: Valor total
- `createdAt`: Data de criação

### OrderItem (Item do Pedido)
- `name`: Nome do produto
- `quantity`: Quantidade
- `unitPrice`: Preço unitário
- `totalPrice`: Preço total
- `notes`: Observações

### OrderItemModifier (Modificador)
- `groupName`: Grupo (Tamanho, Sabor, etc.)
- `name`: Nome do modificador
- `quantity`: Quantidade
- `price`: Preço adicional

## 🔌 Adicionando Novas Integrações

Para adicionar uma nova plataforma (ex: Rappi):

1. Crie a pasta `src/adapters/rappi/`
2. Implemente `RappiAdapter.js` (tradutor)
3. Implemente `RappiApiService.js` (comunicação)
4. Crie o worker `rappi-polling.job.js`
5. Inicie o worker no `server.js`

**O núcleo da aplicação não precisa ser alterado!**

## 🧪 Testando a Aplicação

### Teste Manual via API

Criar um pedido de teste:
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "displayId": "TEST-001",
    "sourcePlatform": "INTERNAL",
    "total": 50.00,
    "items": [{
      "name": "Pizza Calabresa",
      "quantity": 1,
      "unitPrice": 50.00,
      "totalPrice": 50.00
    }]
  }'
```

Listar todos os pedidos:
```bash
curl http://localhost:3000/api/orders
```

Atualizar status:
```bash
curl -X PUT http://localhost:3000/api/orders/ID_DO_PEDIDO/status \
  -H "Content-Type: application/json" \
  -d '{"status": "CONFIRMED"}'
```

### Teste com iFood

1. Configure suas credenciais no `IfoodApiService.js`
2. Faça um pedido na sua loja de teste do iFood
3. Observe os logs no terminal
4. Veja o pedido aparecer no frontend

## 🔊 Notificação Sonora

Para adicionar um som personalizado:

1. Substitua o arquivo `public/notification.mp3` por um arquivo de áudio de sua preferência
2. Formatos suportados: MP3, WAV, OGG

**Nota:** O navegador pode bloquear a reprodução automática de áudio. Certifique-se de interagir com a página primeiro.

## 🐛 Solução de Problemas

### Erro de autenticação do iFood
- Verifique se o `CLIENT_ID` e `CLIENT_SECRET` estão corretos
- Confirme que sua aplicação está aprovada no portal do desenvolvedor do iFood

### Pedidos não aparecem no frontend
- Verifique se o servidor está rodando
- Abra o console do navegador (F12) para ver erros
- Confirme que a API está respondendo: `http://localhost:3000/api/orders`

### Worker não está buscando eventos
- Verifique os logs no terminal
- Confirme que o token de autenticação está sendo obtido com sucesso

## 📝 Licença

Este projeto é de código aberto e está disponível para uso educacional e comercial.

## 🤝 Contribuindo

Para adicionar novas funcionalidades ou corrigir bugs, siga a arquitetura de adaptadores existente e mantenha o núcleo da aplicação agnóstico às integrações específicas.

---

**Desenvolvido com ❤️ usando Node.js, Express, Prisma e JavaScript puro**
