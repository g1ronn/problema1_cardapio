const cardapioEl = document.getElementById('cardapio');
const carrinhoEl = document.getElementById('carrinho');
const totalEl = document.getElementById('total');
const mensagemEl = document.getElementById('mensagem');
const buscaEl = document.getElementById('busca');
const formPedidoEl = document.getElementById('formPedido');

let cardapio = [];
let carrinho = [];

// Carrega o cardápio ao iniciar
fetch('http://localhost:3000/cardapio')
  .then(res => res.json())
  .then(data => {
    cardapio = data;
    renderCardapio();
  })
  .catch(() => {
    mensagemEl.textContent = 'Erro ao carregar o cardápio. Verifique se o servidor Node.js está rodando.';
  });

function renderCardapio(filtro = '') {
  cardapioEl.innerHTML = '';

  const filtrado = cardapio.filter(item =>
    item.nome.toLowerCase().includes(filtro.toLowerCase())
  );

  if (filtrado.length === 0) {
    cardapioEl.innerHTML = '<p>Nenhum item encontrado.</p>';
    return;
  }

  const categorias = [...new Set(filtrado.map(item => item.categoria))];

  categorias.forEach(categoria => {
    const categoriaTitle = document.createElement('h3');
    categoriaTitle.textContent = categoria.charAt(0).toUpperCase() + categoria.slice(1);
    cardapioEl.appendChild(categoriaTitle);

    filtrado.filter(item => item.categoria === categoria).forEach(item => {
      const div = document.createElement('div');
      div.classList.add('item');
      div.innerHTML = `
        <span>${item.nome} - R$ ${item.preco.toFixed(2)}</span>
        <button onclick="adicionarCarrinho(${item.id})">Adicionar</button>
      `;
      cardapioEl.appendChild(div);
    });
  });
}

function adicionarCarrinho(id) {
  const item = cardapio.find(i => i.id === id);
  const existente = carrinho.find(i => i.id === id);

  if (existente) {
    existente.qtd++;
  } else {
    carrinho.push({ ...item, qtd: 1 });
  }

  renderCarrinho();
}

function renderCarrinho() {
  carrinhoEl.innerHTML = '';
  let total = 0;

  carrinho.forEach(item => {
    const subtotal = item.preco * item.qtd;
    total += subtotal;

    const li = document.createElement('li');
    li.textContent = `${item.nome} x${item.qtd} - R$ ${subtotal.toFixed(2)}`;
    carrinhoEl.appendChild(li);
  });

  totalEl.textContent = `Total: R$ ${total.toFixed(2)}`;
}

buscaEl.addEventListener('input', e => {
  renderCardapio(e.target.value);
});

formPedidoEl.addEventListener('submit', async e => {
  e.preventDefault();

  const nomeCliente = document.getElementById('nomeCliente').value.trim();
  const observacoes = document.getElementById('observacoes').value.trim();

  if (carrinho.length === 0) {
    mensagemEl.textContent = 'O carrinho está vazio!';
    return;
  }

  const pedido = {
    nomeCliente,
    observacoes,
    itens: carrinho,
    total: carrinho.reduce((soma, item) => soma + item.preco * item.qtd, 0)
  };

  try {
    const res = await fetch('http://localhost:3000/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    });

    const data = await res.json();

    if (res.ok) {
      mensagemEl.innerHTML = `
        <strong>${data.mensagem || 'Pedido enviado com sucesso!'}</strong><br><br>
        <button id="btn-novo-pedido">Pedir novamente</button>
      `;

      carrinho = [];
      renderCarrinho();
      formPedidoEl.reset();

      formPedidoEl.style.display = 'none';

      document.getElementById('btn-novo-pedido').addEventListener('click', () => {
        mensagemEl.textContent = '';
        formPedidoEl.style.display = 'block';
      });

    } else {
      mensagemEl.textContent = data.erro || 'Erro ao enviar o pedido.';
      formPedidoEl.style.display = 'block';
    }
  } catch (err) {
    mensagemEl.textContent = 'Erro ao conectar com o servidor. Verifique se o backend está ativo.';
    formPedidoEl.style.display = 'block';
  }
});
