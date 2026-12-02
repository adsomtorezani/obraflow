// ==================== CONFIGURAÇÃO ====================
const API_URL = 'http://localhost:3000/api/obras';

// ==================== ELEMENTOS DO DOM ====================
const tabelaObras = document.getElementById('tabela-obras');
const btnNovo = document.querySelector('.btn-novo');
const modalNova = document.getElementById('modal-nova');
const modalEditar = document.getElementById('modal-editar');
const btnFecharNova = document.getElementById('btn-fechar-nova');
const btnFecharEditar = document.getElementById('btn-fechar-editar');
const formNova = document.getElementById('form-nova');
const formEditar = document.getElementById('form-editar');

// Cards de resumo
const cardAtivas = document.querySelector('.card:nth-child(1) .numero');
const cardConcluidas = document.querySelector('.card:nth-child(2) .numero');
const cardOrcamento = document.querySelector('.card:nth-child(3) .numero');
const cardAtraso = document.querySelector('.card:nth-child(4) .numero');

// ==================== CARREGAR OBRAS ====================
async function carregarObras() {
  try {
    const response = await fetch(API_URL);
    const obras = await response.json();
    renderizarObras(obras);
    atualizarResumo(obras);
  } catch (error) {
    console.error('Erro ao carregar obras:', error);
    tabelaObras.innerHTML = '<tr><td colspan="5" class="vazio">Erro ao carregar obras. Verifique se o servidor está rodando.</td></tr>';
  }
}

// ==================== RENDERIZAR OBRAS NA TABELA ====================
function renderizarObras(obras) {
  if (obras.length === 0) {
    tabelaObras.innerHTML = '<tr><td colspan="5" class="vazio">Nenhuma obra cadastrada ainda.</td></tr>';
    return;
  }

  tabelaObras.innerHTML = obras.map(obra => `
    <tr>
      <td>${obra.nome}</td>
      <td>${obra.endereco}</td>
      <td><span class="status-${obra.status.toLowerCase().replace(' ', '-')}">${obra.status}</span></td>
      <td>R$ ${parseFloat(obra.valor_total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
      <td>
        <button class="btn-editar" onclick="abrirEditar(${obra.id})">✏️</button>
        <button class="btn-excluir" onclick="excluirObra(${obra.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
}

// ==================== ATUALIZAR RESUMO ====================
function atualizarResumo(obras) {
  const ativas = obras.filter(o => o.status === 'Em andamento').length;
  const concluidas = obras.filter(o => o.status === 'Concluída').length;
  const orcamentoTotal = obras.reduce((sum, o) => sum + parseFloat(o.valor_total || 0), 0);
  const atraso = 0; // Simplificado

  if (cardAtivas) cardAtivas.textContent = ativas;
  if (cardConcluidas) cardConcluidas.textContent = concluidas;
  if (cardOrcamento) cardOrcamento.textContent = 'R$ ' + orcamentoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  if (cardAtraso) cardAtraso.textContent = atraso;
}

// ==================== ABRIR MODAL NOVA OBRA ====================
if (btnNovo) {
  btnNovo.addEventListener('click', () => {
    modalNova.style.display = 'flex';
  });
}

// ==================== FECHAR MODAIS ====================
if (btnFecharNova) {
  btnFecharNova.addEventListener('click', () => {
    modalNova.style.display = 'none';
  });
}

if (btnFecharEditar) {
  btnFecharEditar.addEventListener('click', () => {
    modalEditar.style.display = 'none';
  });
}

// Fechar modal clicando fora
window.addEventListener('click', (e) => {
  if (e.target === modalNova) modalNova.style.display = 'none';
  if (e.target === modalEditar) modalEditar.style.display = 'none';
});

// ==================== CADASTRAR NOVA OBRA ====================
if (formNova) {
  formNova.addEventListener('submit', async (e) => {
    e.preventDefault();

    const novaObra = {
      nome: document.getElementById('nome').value,
      cliente: document.getElementById('cliente').value,
      endereco: document.getElementById('endereco').value,
      valor_total: parseFloat(document.getElementById('valor_total').value) || 0,
      status: document.getElementById('status').value,
      data_inicio: document.getElementById('data_inicio').value || null,
      data_fim: document.getElementById('data_fim').value || null,
      descricao: document.getElementById('descricao').value
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novaObra)
      });

      if (response.ok) {
        alert('✅ Obra cadastrada com sucesso!');
        formNova.reset();
        modalNova.style.display = 'none';
        carregarObras();
      } else {
        alert('❌ Erro ao cadastrar obra.');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao conectar com o servidor.');
    }
  });
}

// ==================== EDITAR OBRA ====================
async function abrirEditar(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const obra = await response.json();

    document.getElementById('edit-id').value = obra.id;
    document.getElementById('edit-nome').value = obra.nome;
    document.getElementById('edit-cliente').value = obra.cliente;
    document.getElementById('edit-endereco').value = obra.endereco;
    document.getElementById('edit-valor_total').value = obra.valor_total;
    document.getElementById('edit-status').value = obra.status;
    document.getElementById('edit-data_inicio').value = obra.data_inicio || '';
    document.getElementById('edit-data_fim').value = obra.data_fim || '';
    document.getElementById('edit-descricao').value = obra.descricao || '';

    modalEditar.style.display = 'flex';
  } catch (error) {
    console.error('Erro ao buscar obra:', error);
    alert('❌ Erro ao carregar dados da obra.');
  }
}

if (formEditar) {
  formEditar.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('edit-id').value;
    const obraAtualizada = {
      nome: document.getElementById('edit-nome').value,
      cliente: document.getElementById('edit-cliente').value,
      endereco: document.getElementById('edit-endereco').value,
      valor_total: parseFloat(document.getElementById('edit-valor_total').value) || 0,
      status: document.getElementById('edit-status').value,
      data_inicio: document.getElementById('edit-data_inicio').value || null,
      data_fim: document.getElementById('edit-data_fim').value || null,
      descricao: document.getElementById('edit-descricao').value
    };

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(obraAtualizada)
      });

      if (response.ok) {
        alert('✅ Obra atualizada com sucesso!');
        modalEditar.style.display = 'none';
        carregarObras();
      } else {
        alert('❌ Erro ao atualizar obra.');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao conectar com o servidor.');
    }
  });
}

// ==================== EXCLUIR OBRA ====================
async function excluirObra(id) {
  if (!confirm('Tem certeza que deseja excluir esta obra?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      alert('🗑️ Obra excluída com sucesso!');
      carregarObras();
    } else {
      alert('❌ Erro ao excluir obra.');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('❌ Erro ao conectar com o servidor.');
  }
}

// ==================== CARREGAR AO INICIAR ====================
carregarObras();
