const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const session = require("express-session");

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.use(session({
  secret:"segredo123",
  resave:false,
  saveUninitialized:false,
  cookie:{maxAge:86400000}
}));

const db = new sqlite3.Database("./database.db");


// TABELA USUÁRIOS
db.run(`
CREATE TABLE IF NOT EXISTS usuarios(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT,
  email TEXT UNIQUE,
  senha TEXT
)

`);


// CADASTRO
app.post("/cadastro", async (req,res)=>{

const {nome,email,senha,confirmarSenha} = req.body;

  if(!email || !senha || !confirmarSenha){
    return res.json({ok:false, erro:"Preencha todos os campos"});
  }

  if(senha.length < 6){
    return res.json({ok:false, erro:"Senha mínimo 6 caracteres"});
  }

  if(senha !== confirmarSenha){
    return res.json({ok:false, erro:"Senhas não coincidem"});
  }

const hash = await bcrypt.hash(senha,10);

 db.run(
  "INSERT INTO usuarios(nome,email,senha) VALUES(?,?,?)",
  [nome,email,hash],
    err=>{
      if(err){
        return res.json({ok:false, erro:"Email já cadastrado"});
      }

      res.json({ok:true});
    }
  );
});


// LOGIN
app.post("/login",(req,res)=>{

  const {email, senha} = req.body;

  db.get(
    "SELECT * FROM usuarios WHERE email=?",
    [email],
    async (err,user)=>{

      if(!user) return res.json({ok:false});

      const ok = await bcrypt.compare(senha,user.senha);

      if(ok){
req.session.usuario = {
  email:user.email,
  nome:user.nome
};
        return res.json({ok:true});
      }

      res.json({ok:false});
    }
  );
});


// VERIFICAR SESSÃO
app.get("/me",(req,res)=>{

  if(req.session.usuario){
    res.json({logado:true, usuario:req.session.usuario});
  } else {
    res.json({logado:false});
  }
});


// LOGOUT
app.get("/logout",(req,res)=>{
  req.session.destroy();
  res.json({ok:true});
});
app.get("/stats/usuarios",(req,res)=>{
  db.get("SELECT COUNT(*) as total FROM usuarios",(e,r)=>{
    res.json(r);
  });
});
app.get("/stats/candidatos",(req,res)=>{
  db.get("SELECT COUNT(*) as total FROM candidatos",(e,r)=>{
    res.json(r);
  });
});
app.get("/stats/humor",(req,res)=>{
  const hoje = new Date().toLocaleDateString();

  db.get(
    "SELECT COUNT(*) as total FROM humor_diario WHERE data=?",
    [hoje],
    (e,r)=>res.json(r)
  );
});
app.get("/perfil",(req,res)=>{

  if(!req.session.usuario){
    return res.json({ok:false});
  }

  db.get(
    "SELECT email FROM usuarios WHERE email=?",
    [req.session.usuario],
    (err,user)=>{
      res.json(user);
    }
  );
});
app.post("/perfil",(req,res)=>{

  if(!req.session.usuario){
    return res.json({ok:false});
  }

  const {email} = req.body;

  db.run(
    "UPDATE usuarios SET email=? WHERE email=?",
    [email,req.session.usuario],
    err=>{
      if(err) return res.json({ok:false});

      req.session.usuario=email;
      res.json({ok:true});
    }
  );
});


app.listen(3000,()=>{
  console.log("🚀 http://localhost:3000/login.html");
});
