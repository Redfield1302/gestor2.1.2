# Análise e Planejamento - Frontend de Administração Multi-Tenant

## 📋 Visão Geral

Este documento detalha a arquitetura, estrutura e estratégia de implementação do frontend de administração para a API de Comandas Unificada Multi-Tenant. O frontend será uma aplicação React moderna, responsiva e profissional, capaz de gerenciar múltiplos estabelecimentos (tenants) através de uma interface única e intuitiva.

---

## 🎯 Objetivos do Frontend

O frontend de administração tem como principais objetivos:

1.  **Autenticação e Autorização:** Permitir que usuários façam login e acessem apenas os dados do tenant ao qual pertencem.
2.  **Gerenciamento de Pedidos:** Visualizar, atualizar status e gerenciar pedidos em tempo real.
3.  **Gerenciamento de Produtos:** Criar, editar e deletar produtos do catálogo do tenant.
4.  **Configurações do Tenant:** Permitir a configuração de regras de negócio específicas, dados do estabelecimento (nome, logo, etc.).
5.  **Gerenciamento de Usuários:** (Futuro) Adicionar, editar e remover usuários que têm acesso ao painel do tenant.
6.  **Dashboard Analítico:** Exibir métricas e gráficos sobre vendas, pedidos e desempenho do estabelecimento.
7.  **Responsividade:** Funcionar perfeitamente em desktop, tablet e mobile.
8.  **Multi-tenancy:** Garantir o isolamento de dados entre tenants e a correta identificação do tenant em todas as requisições à API.

---

## 🏗️ Arquitetura do Frontend

### Tecnologias Escolhidas

| Tecnologia | Uso |
|---|---|
| **React** | Biblioteca principal para construção da interface. |
| **React Router** | Gerenciamento de rotas e navegação. |
| **Axios** | Cliente HTTP para comunicação com a API. |
| **Zustand** | Gerenciamento de estado global (leve e simples). |
| **Tailwind CSS** | Framework CSS utilitário para estilização rápida e responsiva. |
| **shadcn/ui** | Biblioteca de componentes UI pré-construídos e acessíveis. |
| **Lucide React** | Ícones modernos e consistentes. |
| **Recharts** | Biblioteca para gráficos e visualizações de dados. |
| **date-fns** | Manipulação e formatação de datas. |

### Estrutura de Pastas

A estrutura de pastas proposta é modular e segue as melhores práticas do React:

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   └── apiClient.js         # Configuração do Axios + Interceptors
│   ├── auth/
│   │   ├── LoginPage.jsx        # Página de login
│   │   └── RegisterPage.jsx     # Página de registro (se aplicável)
│   ├── dashboard/
│   │   ├── DashboardHome.jsx    # Dashboard principal com métricas
│   │   ├── OrdersPage.jsx       # Página de gerenciamento de pedidos
│   │   ├── ProductsPage.jsx     # Página de gerenciamento de produtos
│   │   ├── SettingsPage.jsx     # Página de configurações do tenant
│   │   └── UsersPage.jsx        # Página de gerenciamento de usuários (futuro)
│   ├── components/
│   │   ├── Layout.jsx           # Layout principal com Sidebar e Navbar
│   │   ├── Sidebar.jsx          # Menu lateral de navegação
│   │   ├── Navbar.jsx           # Barra superior com informações do usuário
│   │   ├── Table.jsx            # Componente de tabela reutilizável
│   │   ├── OrderCard.jsx        # Card de pedido (reutilizável)
│   │   └── ProtectedRoute.jsx   # Componente para proteger rotas autenticadas
│   ├── store/
│   │   ├── authStore.js         # Store Zustand para autenticação
│   │   └── tenantStore.js       # Store Zustand para dados do tenant
│   ├── hooks/
│   │   ├── useTenant.js         # Hook customizado para acessar dados do tenant
│   │   └── useAuth.js           # Hook customizado para autenticação
│   ├── utils/
│   │   ├── formatters.js        # Funções de formatação (data, moeda, etc.)
│   │   └── constants.js         # Constantes da aplicação
│   ├── App.jsx                  # Componente raiz da aplicação
│   ├── index.js                 # Ponto de entrada do React
│   └── index.css                # Estilos globais e Tailwind CSS
├── package.json
└── tailwind.config.js
```

---

## 🔐 Autenticação e Multi-Tenancy

### Fluxo de Autenticação

1.  **Login:** O usuário acessa a página de login (`/login`) e insere suas credenciais (email e senha).
2.  **Requisição à API:** O frontend envia uma requisição `POST /api/auth/login` com as credenciais.
3.  **Resposta da API:** A API valida as credenciais e retorna um **token JWT** e os dados do **tenant** associado ao usuário.
4.  **Armazenamento:** O frontend armazena o token e o `tenantId` no `localStorage` (ou `sessionStorage`) e no estado global (Zustand).
5.  **Redirecionamento:** O usuário é redirecionado para o dashboard (`/dashboard`).
6.  **Requisições Autenticadas:** Todas as requisições subsequentes à API incluem o token no cabeçalho `Authorization: Bearer <token>` e o `tenantId` no cabeçalho `X-Tenant-ID`.

### Interceptor do Axios

O `apiClient.js` configurará interceptors do Axios para:

*   **Request Interceptor:** Adicionar automaticamente o token de autenticação e o `tenantId` em todas as requisições.
*   **Response Interceptor:** Tratar erros de autenticação (ex: token expirado) e redirecionar o usuário para a página de login.

**Exemplo de `apiClient.js`:**

```javascript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api', // URL da API
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    const tenantId = localStorage.getItem('tenantId');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (tenantId) {
      config.headers['X-Tenant-ID'] = tenantId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expirado ou inválido
      localStorage.removeItem('authToken');
      localStorage.removeItem('tenantId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### Hook `useTenant`

O hook `useTenant` fornecerá acesso fácil aos dados do tenant em qualquer componente:

```javascript
import { useTenantStore } from '../store/tenantStore';

export const useTenant = () => {
  const tenant = useTenantStore((state) => state.tenant);
  const setTenant = useTenantStore((state) => state.setTenant);

  return { tenant, setTenant };
};
```

---

## 📄 Páginas e Funcionalidades

### 1. LoginPage (`/login`)

**Funcionalidade:**
-   Formulário de login com campos de email e senha.
-   Validação de campos.
-   Exibição de erros de autenticação.
-   Botão "Entrar" que envia as credenciais para a API.
-   Link para a página de registro (se aplicável).

**Fluxo:**
1.  Usuário insere email e senha.
2.  Clica em "Entrar".
3.  Frontend envia `POST /api/auth/login`.
4.  Se sucesso, armazena token e `tenantId` e redireciona para `/dashboard`.
5.  Se erro, exibe mensagem de erro.

---

### 2. DashboardHome (`/dashboard`)

**Funcionalidade:**
-   Exibir métricas principais do tenant:
    -   Total de pedidos (hoje, semana, mês).
    -   Receita total (hoje, semana, mês).
    -   Pedidos por status (gráfico de pizza ou barras).
    -   Produtos mais vendidos (tabela ou gráfico).
-   Cards com informações resumidas.
-   Gráficos interativos usando Recharts.

**Componentes:**
-   `MetricCard`: Card reutilizável para exibir uma métrica (ex: "Pedidos Hoje: 15").
-   `SalesChart`: Gráfico de linha ou barras mostrando vendas ao longo do tempo.
-   `OrdersStatusChart`: Gráfico de pizza mostrando a distribuição de pedidos por status.

---

### 3. OrdersPage (`/dashboard/orders`)

**Funcionalidade:**
-   Listar todos os pedidos do tenant.
-   Filtrar pedidos por status (Recebido, Confirmado, Em Preparo, Pronto, Despachado).
-   Pesquisar pedidos por ID ou nome do cliente.
-   Visualizar detalhes de um pedido (modal ou página separada).
-   Atualizar o status de um pedido.
-   Botões de ação: "Ver Detalhes", "Atualizar Status", "Imprimir Comanda", "Ver no Mapa", "Chamar no WhatsApp".

**Componentes:**
-   `OrdersTable`: Tabela com lista de pedidos.
-   `OrderCard`: Card de pedido (alternativa à tabela para visualização em grid).
-   `OrderDetailsModal`: Modal com detalhes completos do pedido.
-   `StatusBadge`: Badge colorido para exibir o status do pedido.

**Fluxo:**
1.  Ao carregar a página, faz `GET /api/orders` (filtrado por `tenantId`).
2.  Exibe os pedidos em uma tabela ou grid.
3.  Usuário pode clicar em "Atualizar Status" e selecionar o novo status.
4.  Frontend envia `PUT /api/orders/:id/status` com o novo status.
5.  Atualiza a lista de pedidos.

---

### 4. ProductsPage (`/dashboard/products`)

**Funcionalidade:**
-   Listar todos os produtos do tenant.
-   Adicionar novo produto (formulário em modal ou página separada).
-   Editar produto existente.
-   Deletar produto.
-   Pesquisar produtos por nome ou categoria.
-   Filtrar produtos por categoria.

**Componentes:**
-   `ProductsTable`: Tabela com lista de produtos.
-   `ProductCard`: Card de produto (alternativa à tabela).
-   `ProductFormModal`: Modal com formulário para adicionar/editar produto.

**Fluxo:**
1.  Ao carregar a página, faz `GET /api/products` (filtrado por `tenantId`).
2.  Exibe os produtos em uma tabela ou grid.
3.  Usuário clica em "Adicionar Produto" e preenche o formulário.
4.  Frontend envia `POST /api/products` com os dados do produto.
5.  Atualiza a lista de produtos.

---

### 5. SettingsPage (`/dashboard/settings`)

**Funcionalidade:**
-   Exibir e editar informações do tenant:
    -   Nome do estabelecimento.
    -   Logo (upload de imagem).
    -   Segmento de negócio (pizzaria, petshop, etc.).
    -   Regras de negócio (JSON editável ou formulário específico).
-   Salvar alterações.

**Componentes:**
-   `TenantInfoForm`: Formulário para editar informações do tenant.
-   `ImageUpload`: Componente para upload de logo.

**Fluxo:**
1.  Ao carregar a página, faz `GET /api/tenants/:tenantId`.
2.  Exibe as informações do tenant em um formulário.
3.  Usuário edita as informações e clica em "Salvar".
4.  Frontend envia `PUT /api/tenants/:tenantId` com os dados atualizados.

---

### 6. UsersPage (`/dashboard/users`) (Futuro)

**Funcionalidade:**
-   Listar usuários que têm acesso ao painel do tenant.
-   Adicionar novo usuário (email, senha, permissões).
-   Editar usuário existente.
-   Deletar usuário.

**Componentes:**
-   `UsersTable`: Tabela com lista de usuários.
-   `UserFormModal`: Modal com formulário para adicionar/editar usuário.

---

## 🎨 Componentes Reutilizáveis

### Layout (`Layout.jsx`)

Componente que envolve todas as páginas do dashboard, fornecendo a estrutura comum:

*   **Sidebar:** Menu lateral de navegação.
*   **Navbar:** Barra superior com informações do usuário e botão de logout.
*   **Content Area:** Área onde o conteúdo da página é renderizado.

**Estrutura:**

```jsx
<div className="flex h-screen">
  <Sidebar />
  <div className="flex flex-col flex-1">
    <Navbar />
    <main className="flex-1 overflow-y-auto p-6">
      {children}
    </main>
  </div>
</div>
```

---

### Sidebar (`Sidebar.jsx`)

Menu lateral de navegação com links para as páginas do dashboard:

*   Dashboard
*   Pedidos
*   Produtos
*   Configurações
*   Usuários (futuro)

**Funcionalidades:**
-   Destacar o link da página atual.
-   Ícones para cada item do menu (usando Lucide React).
-   Responsivo: colapsar em telas menores.

---

### Navbar (`Navbar.jsx`)

Barra superior com:

*   Nome do tenant.
*   Avatar do usuário.
*   Menu dropdown com opções:
    -   Perfil
    -   Configurações
    -   Logout

**Funcionalidades:**
-   Exibir o nome do tenant (obtido do estado global).
-   Botão de logout que limpa o token e redireciona para `/login`.

---

### Table (`Table.jsx`)

Componente de tabela genérico e reutilizável, com suporte para:

*   Cabeçalhos personalizáveis.
*   Linhas de dados.
*   Paginação.
*   Ordenação por coluna.
*   Ações por linha (botões de editar, deletar, etc.).

---

### ProtectedRoute (`ProtectedRoute.jsx`)

Componente que protege rotas autenticadas, redirecionando usuários não autenticados para a página de login:

```jsx
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
```

---

## 🗂️ Gerenciamento de Estado (Zustand)

### authStore.js

Store para gerenciar o estado de autenticação:

```javascript
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  isAuthenticated: !!localStorage.getItem('authToken'),
  token: localStorage.getItem('authToken'),
  user: null,
  
  login: (token, user) => {
    localStorage.setItem('authToken', token);
    set({ isAuthenticated: true, token, user });
  },
  
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('tenantId');
    set({ isAuthenticated: false, token: null, user: null });
  },
  
  setUser: (user) => set({ user }),
}));
```

---

### tenantStore.js

Store para gerenciar os dados do tenant:

```javascript
import { create } from 'zustand';

export const useTenantStore = create((set) => ({
  tenant: null,
  tenantId: localStorage.getItem('tenantId'),
  
  setTenant: (tenant) => {
    localStorage.setItem('tenantId', tenant.id);
    set({ tenant, tenantId: tenant.id });
  },
  
  clearTenant: () => {
    localStorage.removeItem('tenantId');
    set({ tenant: null, tenantId: null });
  },
}));
```

---

## 🚀 Deploy e Hospedagem

### Opções de Deploy

Como você já possui um domínio, aqui estão as principais opções de hospedagem:

| Opção | Vantagens | Desvantagens |
|---|---|---|
| **Vercel** | Deploy automático via Git, CDN global, SSL gratuito, fácil configuração. | Limitações no plano gratuito. |
| **Netlify** | Similar ao Vercel, deploy automático, SSL gratuito, boa documentação. | Limitações no plano gratuito. |
| **AWS S3 + CloudFront** | Altamente escalável, controle total, integração com outros serviços AWS. | Mais complexo de configurar, requer conhecimento de AWS. |
| **Servidor Próprio (VPS)** | Controle total, sem limitações de plano. | Requer gerenciamento de servidor, configuração de SSL, etc. |

### Recomendação

Para um projeto inicial, **Vercel** ou **Netlify** são as melhores opções devido à facilidade de uso e deploy automático. Ambos suportam domínios personalizados e oferecem SSL gratuito.

### Configuração de Domínio

1.  **Deploy no Vercel/Netlify:** Faça o deploy do frontend.
2.  **Configurar DNS:** No painel do seu provedor de domínio, adicione um registro CNAME apontando para o domínio fornecido pelo Vercel/Netlify (ex: `seu-app.vercel.app`).
3.  **SSL:** O Vercel/Netlify configurará automaticamente o SSL para o seu domínio.

---

## 🔄 Integração com a API

### Endpoints da API que o Frontend Consumirá

| Endpoint | Método | Descrição |
|---|---|---|
| `/api/auth/login` | POST | Autenticação do usuário. |
| `/api/auth/register` | POST | Registro de novo usuário (se aplicável). |
| `/api/tenants/:tenantId` | GET | Obter dados do tenant. |
| `/api/tenants/:tenantId` | PUT | Atualizar dados do tenant. |
| `/api/orders` | GET | Listar pedidos do tenant. |
| `/api/orders/:id` | GET | Obter detalhes de um pedido. |
| `/api/orders/:id/status` | PUT | Atualizar status de um pedido. |
| `/api/orders/:id/print` | GET | Gerar comanda para impressão. |
| `/api/products` | GET | Listar produtos do tenant. |
| `/api/products` | POST | Criar novo produto. |
| `/api/products/:id` | PUT | Atualizar produto. |
| `/api/products/:id` | DELETE | Deletar produto. |

**Nota:** Todos os endpoints (exceto `/api/auth/*`) exigem o cabeçalho `X-Tenant-ID` e o token de autenticação no cabeçalho `Authorization`.

---

## 📝 Próximos Passos

1.  **Confirmar a estrutura:** Revisar e aprovar a estrutura de pastas e componentes propostos.
2.  **Definir a hospedagem:** Escolher entre Vercel, Netlify ou outra opção.
3.  **Implementar a autenticação no backend:** Criar os endpoints `/api/auth/login` e `/api/auth/register` na API.
4.  **Implementar o middleware de tenant no backend:** Garantir que todas as rotas filtrem dados por `tenantId`.
5.  **Criar o projeto React:** Usar `manus-create-react-app` ou `create-react-app` para inicializar o projeto.
6.  **Implementar as páginas e componentes:** Seguir a estrutura proposta.
7.  **Testar a integração:** Garantir que o frontend se comunica corretamente com a API.
8.  **Deploy:** Fazer o deploy no serviço escolhido e configurar o domínio.

---

## 📚 Referências

-   [React Documentation](https://react.dev/)
-   [React Router](https://reactrouter.com/)
-   [Axios Documentation](https://axios-http.com/)
-   [Zustand Documentation](https://zustand-demo.pmnd.rs/)
-   [Tailwind CSS Documentation](https://tailwindcss.com/)
-   [shadcn/ui](https://ui.shadcn.com/)
-   [Lucide React](https://lucide.dev/)
-   [Recharts Documentation](https://recharts.org/)
-   [Vercel Documentation](https://vercel.com/docs)
-   [Netlify Documentation](https://docs.netlify.com/)

---

**Desenvolvido por:** Manus AI  
**Data:** 07 de Outubro de 2025  
**Versão:** 1.0
