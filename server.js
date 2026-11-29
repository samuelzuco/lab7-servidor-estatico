const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

const client = new MongoClient('mongodb://localhost:27017');
const db = client.db('lab10');
const usuarios = db.collection('usuarios'); // nome, login, senha
const carros = db.collection('carros');     // marca, modelo, ano, qtde_disponivel

// '/' -> página de projetos
app.get('/', (req, res) => res.sendFile(__dirname + '/public/Projects.html'));

// ---------- USUÁRIO ----------
app.get('/cadastro', (req, res) => res.render('cadastro'));
app.post('/cadastro', async (req, res) => {
  await usuarios.insertOne({
    nome: req.body.nome, login: req.body.login, senha: req.body.senha
  });
  res.redirect('/login');
});

app.get('/login', (req, res) => res.render('login', { erro: null }));
app.post('/login', async (req, res) => {
  const u = await usuarios.findOne({ login: req.body.login, senha: req.body.senha });
  if (u) res.redirect('/gerencia');
  else res.render('login', { erro: 'Login ou senha inválidos' });
});

// ---------- CARROS ----------
// READ (listagem)
app.get('/carros', async (req, res) => {
  const lista = await carros.find().toArray();
  res.render('carros', { lista });
});

// READ (gerência)
app.get('/gerencia', async (req, res) => {
  const lista = await carros.find().toArray();
  res.render('gerencia', { lista });
});

// CREATE
app.post('/carros/novo', async (req, res) => {
  await carros.insertOne({
    marca: req.body.marca,
    modelo: req.body.modelo,
    ano: Number(req.body.ano),
    qtde_disponivel: Number(req.body.qtde_disponivel)
  });
  res.redirect('/gerencia');
});

// UPDATE
app.post('/carros/atualizar/:id', async (req, res) => {
  await carros.updateOne({ _id: new ObjectId(req.params.id) }, {
    $set: {
      marca: req.body.marca,
      modelo: req.body.modelo,
      ano: Number(req.body.ano),
      qtde_disponivel: Number(req.body.qtde_disponivel)
    }
  });
  res.redirect('/gerencia');
});

// DELETE
app.post('/carros/remover/:id', async (req, res) => {
  await carros.deleteOne({ _id: new ObjectId(req.params.id) });
  res.redirect('/gerencia');
});

// VENDER (decrementa; se for 0, avisa "Esgotado")
app.post('/carros/vender/:id', async (req, res) => {
  const id = new ObjectId(req.params.id);
  const carro = await carros.findOne({ _id: id });
  if (carro && carro.qtde_disponivel > 0) {
    await carros.updateOne({ _id: id }, { $inc: { qtde_disponivel: -1 } });
  }
  res.redirect('/gerencia');
});

client.connect().then(() => app.listen(80, () => console.log('Rodando na porta 80')));