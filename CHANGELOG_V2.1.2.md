### Análise de Requisitos - Cheio Gestor v2.1.2

---

#### **1. Nome da Aplicação: "Cheio Gestor"**

*   **Descrição:** O nome da aplicação será oficialmente alterado para "Cheio Gestor".
*   **Impacto:**
    *   Atualização de todos os textos e referências no frontend (títulos, logos, etc.).
    *   Atualização da documentação (README, CHANGELOGs).
    *   Possível atualização de variáveis de ambiente ou configurações de deploy.

---

#### **2. Backend: Rota Explícita para Criação de Tenant (`POST /api/tenants`)**

*   **Descrição:** Implementar uma rota dedicada no backend para a criação de novos tenants, separada do processo de registro de usuário.
*   **Objetivo:** Permitir que administradores ou processos automatizados criem tenants de forma independente.
*   **Implementação:**
    *   **Nova Rota:** `POST /api/tenants`.
    *   **Payload:** Deverá aceitar `name`, `segment`, `logoUrl` (opcional), `rulesJson` (opcional).
    *   **Lógica:** Criar um novo registro na tabela `Tenant` do Prisma.
    *   **Autenticação/Autorização:** Esta rota pode exigir autenticação de um usuário administrador ou um token de API específico para evitar criação indiscriminada de tenants.
*   **Impacto:**
    *   O frontend de registro (`RegisterPage.jsx`) precisará ser ajustado para, após criar o tenant, associar o usuário a ele, ou a rota de registro pode chamar internamente essa nova rota de tenant.

---

#### **3. Monitor de Pedidos por Tenant (Frontend)**

*   **Descrição:** O painel de monitoramento de pedidos no frontend (`OrdersPage.jsx`) deve exibir **apenas os pedidos pertencentes ao tenant do usuário logado**.
*   **Objetivo:** Garantir a segurança e o isolamento dos dados entre diferentes estabelecimentos.
*   **Implementação:**
    *   **Frontend (`apiClient.js`):** O `apiClient` (Axios) já está configurado para enviar o `X-Tenant-ID` no cabeçalho das requisições. Precisamos garantir que o `tenantId` correto esteja sendo obtido do `tenantStore` e enviado.
    *   **Backend (`orderRoutes.js`):** As rotas de pedidos já foram ajustadas para filtrar por `tenantId` presente no cabeçalho `X-Tenant-ID`. Precisamos confirmar que essa filtragem está sendo aplicada corretamente em todas as operações de leitura e escrita de pedidos.
*   **Impacto:**
    *   A experiência do usuário será mais segura e relevante, mostrando apenas os dados do seu próprio estabelecimento.

---

#### **4. Atalho do Monitor no Frontend**

*   **Descrição:** Adicionar um atalho ou link direto para o monitor de pedidos na interface do frontend, facilitando o acesso rápido para o usuário logado.
*   **Objetivo:** Melhorar a usabilidade e a navegação.
*   **Implementação:**
    *   **Sidebar/Navbar:** Adicionar um item de menu ou um botão proeminente na `Sidebar.jsx` ou `Navbar.jsx` que direcione para `/dashboard/orders`.
    *   **Contexto:** O link deve ser visível e funcional para qualquer usuário logado.
*   **Impacto:**
    *   Navegação mais intuitiva para a funcionalidade central do sistema.

---

#### **5. Painel de Cadastro de Produtos e Serviços por Segmento (Frontend)**

*   **Descrição:** Desenvolver um painel no frontend (`ProductsPage.jsx`) que permita aos usuários de cada tenant cadastrar e gerenciar seus produtos e serviços. Este painel deve se adaptar ao `segment` do tenant.
*   **Objetivo:** Oferecer uma interface completa para a gestão do catálogo de cada estabelecimento.
*   **Implementação:**
    *   **Frontend (`ProductsPage.jsx`):**
        *   Formulário para adicionar/editar produtos/serviços.
        *   Listagem de produtos/serviços existentes com opções de edição e exclusão.
        *   Campos do formulário podem variar ou ter validações específicas baseadas no `tenant.segment` (ex: para pizzaria, campos de tamanho; para petshop, tipos de serviço).
        *   Integração com a API de produtos (`/api/products`).
    *   **Backend (`productRoutes.js`):**
        *   Garantir que as rotas `POST /api/products`, `GET /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` filtrem e operem corretamente com base no `tenantId`.
        *   Possível lógica para validar campos específicos do segmento (se `rulesJson` for usado para isso).
*   **Impacto:**
    *   Funcionalidade central para a gestão de qualquer estabelecimento.
    *   Permite a personalização do catálogo de cada tenant.

---

### Resumo das Mudanças Propostas para v2.1.2

| Funcionalidade | Backend | Frontend | Documentação |
| :--- | :--- | :--- | :--- |
| **Nome da Aplicação** | - | Atualizar textos e logos | Atualizar README, CHANGELOGs |
| **Criação de Tenant** | Nova rota `POST /api/tenants` | Ajustar `RegisterPage` | Atualizar documentação da API |
| **Monitor por Tenant** | Confirmar filtragem por `X-Tenant-ID` | Garantir envio de `X-Tenant-ID` | - |
| **Atalho Monitor** | - | Adicionar link na `Sidebar`/`Navbar` | - |
| **Painel Produtos/Serviços** | Confirmar rotas `products` com `tenantId` | `ProductsPage` com CRUD adaptável ao segmento | Atualizar documentação da API |

