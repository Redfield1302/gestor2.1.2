const express = require('express');
const path = require('path');
const cors = require('cors');
const { startWorker } = require('./infrastructure/jobs/ifood-polling.job.js');
const orderRoutes = require('./infrastructure/http/routes/orderRoutes');
const authRoutes = require('./infrastructure/http/routes/authRoutes');
const tenantRoutes = require('./infrastructure/http/routes/tenantRoutes');
const productRoutes = require('./infrastructure/http/routes/productRoutes');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors()); // Permitir CORS para o frontend
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (frontend)
app.use(express.static(path.join(__dirname, '../public')));

// Rota principal - redireciona para o index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'API de Comandas Unificada está funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Tratamento de erro 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ 
    error: 'Erro interno do servidor',
    message: err.message 
  });
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🍕 API de Comandas Unificada (Multi-Tenant)             ║
║                                                            ║
║   Servidor rodando em: http://localhost:${PORT}              ║
║   Frontend disponível em: http://localhost:${PORT}          ║
║   API disponível em: http://localhost:${PORT}/api           ║
║                                                            ║
║   Credenciais de teste:                                   ║
║   Email: admin@test.com                                   ║
║   Senha: admin123                                         ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
  
  // Inicia o worker do iFood quando o servidor sobe
  console.log('🔄 Iniciando worker de integração com iFood...\n');
  startWorker();
});

module.exports = app;
