# Cheio Gestor

Sistema completo de gerenciamento multi-tenant para estabelecimentos comerciais com frontend React e backend Node.js/Express.

## 📋 Visão Geral

**Cheio Gestor** é uma solução completa e escalável para gerenciamento de pedidos, produtos e serviços de estabelecimentos comerciais (pizzarias, petshops, barbearias, lanchonetes, lojas, oficinas, salões, etc.). Inclui:

- **Backend:** API REST em Node.js com Express e Prisma ORM

- **Frontend:** Dashboard administrativo em React com Tailwind CSS

- **Multi-tenancy:** Suporte para múltiplos estabelecimentos isolados

- **Integração:** Adaptadores para iFood, Rappi e outros

- **Docker:** Containerização completa para deploy fácil

## 🚀 Tecnologias

### Backend

- Node.js 22

- Express.js

- Prisma ORM

- SQLite (desenvolvimento) / PostgreSQL (produção)

- Axios

### Frontend

- React 19

- React Router

- Zustand (gerenciamento de estado)

- Tailwind CSS

- shadcn/ui

- Lucide Icons

- Recharts

## 📦 Estrutura do Projeto

```
.
├── api-comandas-unificada/          # Backend
│   ├── src/
│   │   ├── adapters/                # Adaptadores de integração
│   │   ├── infrastructure/          # Rotas, jobs, templates
│   │   └── server.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   └── package.json
│
├── admin-dashboard/                 # Frontend
│   ├── src/
│   │   ├── api/                     # Cliente API
│   │   ├── auth/                    # Páginas de autenticação
│   │   ├── dashboard/               # Páginas do dashboard
│   │   ├── components/              # Componentes reutilizáveis
│   │   ├── store/                   # Gerenciamento de estado
│   │   ├── hooks/                   # Hooks customizados
│   │   └── utils/                   # Utilitários
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

## 🛠️ Instalação e Uso

### Opção 1: Usando Docker (Recomendado)

1. **Clone o repositório:**

1. **Inicie os containers:**

1. **Acesse a aplicação:**
  - Frontend: [http://localhost](http://localhost)
  - Backend API: [http://localhost:3000/api](http://localhost:3000/api)

### Opção 2: Instalação Manual

#### Backend

1. **Navegue até a pasta do backend:**

1. **Instale as dependências:**

1. **Configure o banco de dados:**

1. **Inicie o servidor:**

#### Frontend

1. **Navegue até a pasta do frontend:**

1. **Instale as dependências:**

1. **Configure as variáveis de ambiente:**

1. **Inicie o servidor de desenvolvimento:**

1. **Acesse:** [http://localhost:5173](http://localhost:5173)

## 🔐 Autenticação

### Credenciais de Teste

- **Email:** [admin@test.com](mailto:admin@test.com)

- **Senha:** admin123

> ⚠️ **Importante:** Estas são credenciais de teste. Em produção, implemente autenticação JWT adequada com bcrypt.

## 📡 Endpoints da API

### Autenticação

- `POST /api/auth/login` - Login do usuário

### Tenants

- `GET /api/tenants` - Listar tenants

- `GET /api/tenants/:id` - Buscar tenant por ID

- `PUT /api/tenants/:id` - Atualizar tenant

### Produtos

- `GET /api/products` - Listar produtos (requer X-Tenant-ID)

- `POST /api/products` - Criar produto (requer X-Tenant-ID)

- `PUT /api/products/:id` - Atualizar produto

- `DELETE /api/products/:id` - Deletar produto

### Pedidos

- `GET /api/orders` - Listar pedidos (requer X-Tenant-ID)

- `GET /api/orders/:id` - Buscar pedido por ID

- `PUT /api/orders/:id/status` - Atualizar status do pedido

- `GET /api/orders/:id/print` - Gerar comanda para impressão

## 🐳 Deploy com Docker

### Build das Imagens

```bash
# Build do backend
docker build -t api-comandas-backend ./api-comandas-unificada

# Build do frontend
docker build -t api-comandas-frontend ./admin-dashboard
```

### Executar com Docker Compose

```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar os serviços
docker-compose down
```

## 🌐 Deploy em Produção

### Backend (VPS/Cloud)

1. Configure as variáveis de ambiente:

1. Execute as migrações:

1. Inicie com PM2:

### Frontend (Vercel/Netlify)

1. Configure a variável de ambiente:

1. Build e deploy:

## 🔧 Configuração

### Variáveis de Ambiente

#### Backend (.env)

```
DATABASE_URL="file:./prisma/dev.db"
NODE_ENV="development"
```

#### Frontend (.env)

```
VITE_API_URL=http://localhost:3000/api
```

## 📝 Próximas Funcionalidades

- [ ] Autenticação JWT completa com refresh tokens

- [x] Gerenciamento de usuários por tenant

- [ ] Relatórios e análises avançadas

- [ ] Notificações push para novos pedidos

- [ ] Integração com mais plataformas (Rappi, Uber Eats)

- [x] Sistema de permissões e roles

- [x] Modo escuro no frontend

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor, abra uma issue ou pull request.

## 📄 Licença

Este projeto está sob a licença MIT.

## 👨‍💻 Desenvolvido por

Manus AI - 2025

