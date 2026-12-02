const Database = require('better-sqlite3');
const path = require('path');

// Caminho do banco de dados
const dbPath = path.join(__dirname, 'obraflow.db');

// Criar/conectar ao banco
const db = new Database(dbPath);

// Ativar modo WAL (melhor performance)
db.pragma('journal_mode = WAL');

// Criar a tabela de obras (se não existir)
db.exec(`
  CREATE TABLE IF NOT EXISTS obras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cliente TEXT NOT NULL,
    endereco TEXT NOT NULL,
    valor_total REAL DEFAULT 0,
    status TEXT DEFAULT 'Em andamento',
    data_inicio TEXT,
    data_fim TEXT,
    descricao TEXT,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Inserir algumas obras de exemplo (só se a tabela estiver vazia)
const count = db.prepare('SELECT COUNT(*) as total FROM obras').get();

if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO obras (nome, cliente, endereco, valor_total, status, data_inicio, descricao)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const obrasExemplo = [
    ['Reforma Apartamento 101', 'João Silva', 'Rua das Flores, 123 - Centro', 45000, 'Em andamento', '2026-01-15', 'Reforma completa do apartamento'],
    ['Construção Casa Térrea', 'Maria Santos', 'Av. Brasil, 456 - Jardim América', 180000, 'Em andamento', '2026-02-01', 'Casa térrea 3 quartos'],
    ['Pintura Fachada', 'Carlos Oliveira', 'Rua Goiás, 789 - Vila Nova', 8500, 'Concluída', '2025-11-10', 'Pintura externa completa'],
    ['Ampliação Sala', 'Ana Costa', 'Rua Minas, 321 - Centro', 22000, 'Planejamento', '2026-03-01', 'Ampliação da sala em 15m²'],
    ['Troca de Telhado', 'Pedro Souza', 'Av. São Paulo, 654 - Industrial', 15000, 'Em andamento', '2026-01-20', 'Substituição completa do telhado']
  ];

  const insertMany = db.transaction((obras) => {
    for (const obra of obras) {
      insert.run(...obra);
    }
  });

  insertMany(obrasExemplo);
  console.log('✅ Obras de exemplo inseridas no banco!');
} else {
  console.log('📦 Banco de dados já contém dados.');
}

console.log('🗄️  Banco de dados conectado com sucesso!');

module.exports = db;
