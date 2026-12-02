const express = require('express');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ==================== ROTAS DA API ====================

// GET /api/obras - Listar todas as obras
app.get('/api/obras', (req, res) => {
  try {
    const obras = db.prepare('SELECT * FROM obras ORDER BY criado_em DESC').all();
    res.json(obras);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar obras' });
  }
});

// GET /api/obras/:id - Buscar obra específica
app.get('/api/obras/:id', (req, res) => {
  try {
    const obra = db.prepare('SELECT * FROM obras WHERE id = ?').get(req.params.id);
    if (!obra) {
      return res.status(404).json({ error: 'Obra não encontrada' });
    }
    res.json(obra);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar obra' });
  }
});

// POST /api/obras - Criar nova obra
app.post('/api/obras', (req, res) => {
  try {
    const { nome, cliente, endereco, valor_total, status, data_inicio, data_fim, descricao } = req.body;
    
    const insert = db.prepare(`
      INSERT INTO obras (nome, cliente, endereco, valor_total, status, data_inicio, data_fim, descricao)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = insert.run(nome, cliente, endereco, valor_total || 0, status || 'Em andamento', data_inicio, data_fim, descricao);
    
    const novaObra = db.prepare('SELECT * FROM obras WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(novaObra);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar obra' });
  }
});

// PUT /api/obras/:id - Atualizar obra
app.put('/api/obras/:id', (req, res) => {
  try {
    const { nome, cliente, endereco, valor_total, status, data_inicio, data_fim, descricao } = req.body;
    
    const update = db.prepare(`
      UPDATE obras 
      SET nome = ?, cliente = ?, endereco = ?, valor_total = ?, status = ?, data_inicio = ?, data_fim = ?, descricao = ?
      WHERE id = ?
    `);
    
    update.run(nome, cliente, endereco, valor_total, status, data_inicio, data_fim, descricao, req.params.id);
    
    const obraAtualizada = db.prepare('SELECT * FROM obras WHERE id = ?').get(req.params.id);
    res.json(obraAtualizada);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar obra' });
  }
});

// DELETE /api/obras/:id - Deletar obra
app.delete('/api/obras/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM obras WHERE id = ?').run(req.params.id);
    res.json({ message: 'Obra deletada com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar obra' });
  }
});

// ==================== INICIAR SERVIDOR ====================

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 API disponível em http://localhost:${PORT}/api/obras`);
});
