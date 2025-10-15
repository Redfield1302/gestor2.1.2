const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Criar novo tenant
router.post('/', async (req, res) => {
  try {
    const { name, segment, logoUrl, rulesJson } = req.body;

    // Validar dados obrigatórios
    if (!name || !segment) {
      return res.status(400).json({ 
        message: 'Dados incompletos. Necessário: name, segment' 
      });
    }

    // Criar novo tenant
    const tenant = await prisma.tenant.create({
      data: {
        name,
        segment,
        logoUrl: logoUrl || null,
        rulesJson: rulesJson || null,
      },
    });

    console.log(`Novo tenant criado: ${tenant.name} (${tenant.segment})`);
    
    res.status(201).json(tenant);
  } catch (error) {
    console.error('Erro ao criar tenant:', error);
    res.status(500).json({ message: 'Erro ao criar tenant' });
  }
});

// Listar tenants
router.get('/', async (req, res) => {
  try {
    const tenants = await prisma.tenant.findMany();
    res.json(tenants);
  } catch (error) {
    console.error('Erro ao listar tenants:', error);
    res.status(500).json({ message: 'Erro ao listar tenants' });
  }
});

// Buscar tenant por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tenant = await prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant não encontrado' });
    }

    res.json(tenant);
  } catch (error) {
    console.error('Erro ao buscar tenant:', error);
    res.status(500).json({ message: 'Erro ao buscar tenant' });
  }
});

// Atualizar tenant
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, segment, logoUrl, rulesJson } = req.body;

    const tenant = await prisma.tenant.update({
      where: { id },
      data: {
        name,
        segment,
        logoUrl,
        rulesJson,
      },
    });

    res.json(tenant);
  } catch (error) {
    console.error('Erro ao atualizar tenant:', error);
    res.status(500).json({ message: 'Erro ao atualizar tenant' });
  }
});

module.exports = router;
