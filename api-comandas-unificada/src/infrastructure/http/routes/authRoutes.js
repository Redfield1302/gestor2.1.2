const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Mock login (em produção, use bcrypt e JWT real)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Por enquanto, login simples para testes
    // Em produção, verificar senha com bcrypt
    if (email === 'admin@test.com' && password === 'admin123') {
      // Buscar ou criar tenant de teste
      let tenant = await prisma.tenant.findFirst();
      
      if (!tenant) {
        tenant = await prisma.tenant.create({
          data: {
            name: 'Estabelecimento Teste',
            segment: 'restaurante',
          },
        });
      }

      const user = {
        id: '1',
        name: 'Admin',
        email: 'admin@test.com',
      };

      const token = 'mock-jwt-token-' + Date.now();

      return res.json({
        token,
        user,
        tenant,
      });
    }

    return res.status(401).json({ message: 'Credenciais inválidas' });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota de registro de novo usuário e tenant
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, tenantName, segment } = req.body;

    // Validar dados obrigatórios
    if (!name || !email || !password || !tenantName || !segment) {
      return res.status(400).json({ 
        message: 'Dados incompletos. Necessário: name, email, password, tenantName, segment' 
      });
    }

    // Verificar se o email já existe (mock - em produção, verificar no banco de usuários)
    if (email === 'admin@test.com') {
      return res.status(409).json({ message: 'Email já cadastrado' });
    }

    // Criar novo tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: tenantName,
        segment: segment,
      },
    });

    // Em produção, criar usuário no banco com senha hash
    const user = {
      id: Date.now().toString(),
      name,
      email,
    };

    const token = 'mock-jwt-token-' + Date.now();

    console.log(`Novo tenant criado: ${tenant.name} (${tenant.segment})`);
    console.log(`Novo usuário criado: ${user.name} (${user.email})`);

    return res.status(201).json({
      token,
      user,
      tenant,
      message: 'Cadastro realizado com sucesso!',
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

module.exports = router;
