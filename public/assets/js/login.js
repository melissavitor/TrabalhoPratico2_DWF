const API_URL = "http://localhost:3000";


// alternar abas (login/cadastro
function mostrarAba(aba) {
    const abaLogin = document.getElementById("aba-login");
    const abaCadastro = document.getElementById("aba-cadastro");
    const btnLogin = document.getElementById("btn-tab-login");
    const btnCadastro = document.getElementById("btn-tab-cadastro");

    if (aba === "login") {
        abaLogin.style.display = "block";
        abaCadastro.style.display = "none";
        btnLogin.classList.add("active");
        btnCadastro.classList.remove("active");
    } else {
        abaLogin.style.display = "none";
        abaCadastro.style.display = "block";
        btnLogin.classList.remove("active");
        btnCadastro.classList.add("active");
    }
}


// fazer login
async function fazerLogin() {
    const login = document.getElementById("login-usuario").value.trim();
    const senha = document.getElementById("login-senha").value.trim();
    const erro = document.getElementById("erro-login");

    if (!login || !senha) {
        erro.textContent = "Preencha todos os campos.";
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/usuarios?login=${login}&senha=${senha}`);
        const usuarios = await resposta.json();

        if (usuarios.length === 0) {
            erro.textContent = "Login ou senha incorretos.";
            return;
        }

        sessionStorage.setItem("usuarioLogado", JSON.stringify(usuarios[0]));
        window.location.href = "index.html";

    } catch (e) {
        erro.textContent = "Erro ao conectar com o servidor. Verifique se o JSON Server está rodando.";
    }
}


// fazer cadastro
async function fazerCadastro() {
    const nome = document.getElementById("cad-nome").value.trim();
    const email = document.getElementById("cad-email").value.trim();
    const login = document.getElementById("cad-login").value.trim();
    const senha = document.getElementById("cad-senha").value.trim();
    const erro = document.getElementById("erro-cadastro");
    const sucesso = document.getElementById("sucesso-cadastro");

    erro.textContent = "";
    sucesso.textContent = "";

    if (!nome || !email || !login || !senha) {
        erro.textContent = "Preencha todos os campos.";
        return;
    }

    try {
        // verifica se o login já existe antes de cadastrar
        const verificacao = await fetch(`${API_URL}/usuarios?login=${login}`);
        const existentes = await verificacao.json();

        if (existentes.length > 0) {
            erro.textContent = "Esse login já está em uso. Escolha outro.";
            return;
        }

        const novoUsuario = { nome, email, login, senha, admin: false };

        const resposta = await fetch(`${API_URL}/usuarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoUsuario)
        });

        if (resposta.ok) {
            sucesso.textContent = "Cadastro realizado! Faça login para continuar.";
            document.getElementById("cad-nome").value = "";
            document.getElementById("cad-email").value = "";
            document.getElementById("cad-login").value = "";
            document.getElementById("cad-senha").value = "";
            setTimeout(() => mostrarAba("login"), 1500);
        } else {
            erro.textContent = "Erro ao cadastrar. Tente novamente.";
        }

    } catch (e) {
        erro.textContent = "Erro ao conectar com o servidor. Verifique se o JSON Server está rodando.";
    }
}