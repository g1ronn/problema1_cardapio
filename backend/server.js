const express = require('express');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

app.get('/cardapio', (req, res) => {
  fs.readFile('./cardapio.json', 'utf8', (err, data) => {
    if (err) {
      console.error('Erro ao ler cardapio.json:', err);
      return res.status(500).json({ erro: 'Erro ao carregar o cardápio no servidor.' });
    }
    res.json(JSON.parse(data));
  });
});

app.post('/pedidos', (req, res) => {
  const novoPedido = req.body;
  const filePath = './pedidos.json';

  fs.readFile(filePath, 'utf8', (err, data) => {
    let pedidos = [];
    
    if (!err && data) {
      try {
        pedidos = JSON.parse(data);
      } catch (parseErr) {
        console.error('Erro ao parsear pedidos.json, iniciando um novo array.', parseErr);
      }
    }

    novoPedido.data = new Date().toISOString();
    novoPedido.id = pedidos.length > 0 ? pedidos[pedidos.length - 1].id + 1 : 1;
    
    pedidos.push(novoPedido);

    // Escreve de volta no pedidos.json
    fs.writeFile(filePath, JSON.stringify(pedidos, null, 2), writeErr => {
      if (writeErr) {
        console.error('Erro ao salvar pedido em pedidos.json:', writeErr);
        return res.status(500).json({ erro: 'Erro ao salvar pedido no servidor.' });
      }
      res.json({ mensagem: 'Seu pedido foi enviado com sucesso!' }); 
    });
  });
});

app.get('/', (req, res) => {
  res.send('Servidor funcionando. Use /cardapio para ver o menu.');
});


app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});