function mostrarCadastro(){
  cadastro.style.display="block";
}


// VALIDAR SENHA IGUAL EM TEMPO REAL
function validarSenha(){

  if(senhaCad.value !== confirmarSenha.value){
    msgSenha.innerText="Senhas não coincidem";
  } else {
    msgSenha.innerText="";
  }
}


// LOGIN
async function login(){

  msg.innerText="";

  const r = await fetch("/login",{
    method:"POST",
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      email:email.value,
      senha:senha.value
    })
  });

  const d = await r.json();

  if(d.ok){
    location="dashboard.html";
  } else {
    msg.innerText="Email ou senha inválidos";
  }
}


// CADASTRO
async function cadastrar(){

  msg.innerText="";

  if(senhaCad.value !== confirmarSenha.value){
    msg.innerText="Senhas diferentes";
    return;
  }

  const r = await fetch("/cadastro",{
    method:"POST",
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      email:emailCad.value,
      senha:senhaCad.value,
      confirmarSenha:confirmarSenha.value
    })
  });

  const d = await r.json();

  if(d.ok){
    msg.innerText="Conta criada! Faça login.";
  } else {
    msg.innerText=d.erro;
  }
  function abrirPerfil(){
  perfilBox.style.display="block";
  carregarPerfil();
}

async function carregarPerfil(){

  const r = await fetch("/perfil");
  const d = await r.json();

  if(!d.email){
    location="login.html";
    return;
  }

  emailPerfil.value=d.email;
}

async function salvarPerfil(){

  const r = await fetch("/perfil",{
    method:"POST",
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      email:emailPerfil.value
    })
  });

  const d = await r.json();

  msgPerfil.innerText=d.ok ?
    "Perfil atualizado!" :
    "Erro ao salvar";
}
async function saudacao(){

  const r = await fetch("/me");
  const d = await r.json();

  if(!d.nome){
    location="login.html";
    return;
  }

  saudacao.innerText = "👋 Oi " + d.nome;
}

saudacao();

}
