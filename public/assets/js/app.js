const API_URL = "http://localhost:3000";


// utilitários de sessão
function getUsuarioLogado() {
    const dados = sessionStorage.getItem("usuarioLogado");
    return dados ? JSON.parse(dados) : null;
}

function isAdmin() {
    const usuario = getUsuarioLogado();
    return usuario && usuario.admin === true;
}


// menu dinâmico
function atualizarMenu() {
    const nav = document.getElementById("menu-links");
    if (!nav) return;

    const usuario = getUsuarioLogado();

    // links sempre visíveis
    let links = `
        <li><a href="./index.html">Home</a></li>
    `;

    // link de cadastro de itens (só para admins
    if (isAdmin()) {
        links += `<li><a href="./cadastro_itens.html">Cadastro</a></li>`;
    }

    // link de favoritos (só para usuários logados
    if (usuario) {
        links += `<li><a href="./favoritos.html">Favoritos</a></li>`;
    }

    // login ou logout dependendo do estado
    if (usuario) {
        links += `
            <li><span class="menu-usuario">Olá, ${usuario.nome.split(" ")[0]}</span></li>
            <li><a href="#" class="btn-menu-logout" onclick="fazerLogout()">Logout</a></li>
        `;
    } else {
        links += `<li><a href="./login.html" class="btn-menu-login">Login</a></li>`;
    }

    nav.innerHTML = links;
}

function fazerLogout() {
    sessionStorage.removeItem("usuarioLogado");
    window.location.href = "index.html";
}

// carrossel
async function gerarCarrossel() {
    const container = document.getElementById("carrossel-artistas");
    if (!container) return;

    try {
        // ?destaque=true filtra só os artistas marcados como destaque
        const resposta = await fetch(`${API_URL}/artistas?destaque=true`);
        const artistas = await resposta.json();

        const indicators = artistas.map((artista, index) => `
            <button type="button"
                    data-bs-target="#carrosselPrincipal"
                    data-bs-slide-to="${index}"
                    ${index === 0 ? 'class="active" aria-current="true"' : ''}
                    aria-label="${artista.nome}">
            </button>
        `).join("");

        const slides = artistas.map((artista, index) => `
            <div class="carousel-item ${index === 0 ? "active" : ""}">
                <img src="${artista.imagem}" class="d-block w-100 carrossel-img" alt="${artista.nome}">
                <div class="carousel-caption">
                    <p class="carrossel-genero">${artista.genero}</p>
                    <h3 class="carrossel-nome">${artista.nome}</h3>
                    <a href="detalhes.html?id=${artista.id}" class="btn-sobre">Ver detalhes</a>
                </div>
            </div>
        `).join("");

        container.innerHTML = `
            <div id="carrosselPrincipal" class="carousel slide" data-bs-ride="carousel">
                <div class="carousel-indicators">${indicators}</div>
                <div class="carousel-inner rounded">${slides}</div>
                <button class="carousel-control-prev" type="button" data-bs-target="#carrosselPrincipal" data-bs-slide="prev">
                    <span class="carousel-control-prev-icon"></span>
                    <span class="visually-hidden">Anterior</span>
                </button>
                <button class="carousel-control-next" type="button" data-bs-target="#carrosselPrincipal" data-bs-slide="next">
                    <span class="carousel-control-next-icon"></span>
                    <span class="visually-hidden">Próximo</span>
                </button>
            </div>
        `;

    } catch (e) {
        container.innerHTML = `<p class="text-center text-muted">Erro ao carregar destaques.</p>`;
    }
}


// cards dos artistas
let todosArtistas = [];
let favoritosDoUsuario = [];

async function gerarCardsArtistas() {
    const container = document.getElementById("lista-artistas");
    if (!container) return;

    try {
        // busca todos os artistas
        const resposta = await fetch(`${API_URL}/artistas`);
        todosArtistas = await resposta.json();

        // busca favoritos do usuário logado 
        await carregarFavoritos();

        renderizarCards(todosArtistas);

    } catch (e) {
        container.innerHTML = `<p class="text-center text-muted">Erro ao carregar artistas.</p>`;
    }
}

async function carregarFavoritos() {
    const usuario = getUsuarioLogado();
    if (!usuario) {
        favoritosDoUsuario = [];
        return;
    }

    const resposta = await fetch(`${API_URL}/favoritos?usuarioId=${usuario.id}`);
    favoritosDoUsuario = await resposta.json();
}

// renderizarCards recebe um array (todos ou filtrados) e desenha os cards
function renderizarCards(artistas) {
    const container = document.getElementById("lista-artistas");
    if (!container) return;

    const usuario = getUsuarioLogado();

    if (artistas.length === 0) {
        container.innerHTML = `<p class="text-center text-muted mt-4">Nenhum artista encontrado.</p>`;
        return;
    }

    container.innerHTML = artistas.map(artista => {
        // verifica se esse artista já é favorito do usuário
        const ehFavorito = favoritosDoUsuario.some(f => f.artistaId === artista.id);
        const icone = ehFavorito ? "❤️" : "🤍";

        // botão de favorito só aparece se o usuário estiver logado
        const btnFav = usuario
            ? `<button class="btn-favorito" onclick="toggleFavorito('${artista.id}')" title="Favoritar">
                   <span id="fav-icone-${artista.id}">${icone}</span>
               </button>`
            : "";

        return `
            <div class="col">
                <article class="card-artista h-100">
                    ${btnFav}
                    <img src="${artista.imagem}" class="card-artista-img" alt="${artista.nome}">
                    <div class="card-artista-body">
                        <h3>${artista.nome}</h3>
                        <p class="genero-tag">${artista.genero}</p>
                        <p class="pais-tag">${artista.pais}</p>
                        <a href="detalhes.html?id=${artista.id}" class="btn-sobre">Ver detalhes</a>
                    </div>
                </article>
            </div>
        `;
    }).join("");
}

// pesquisa - filtra o array em memória 
function pesquisarArtistas() {
    const termo = document.getElementById("campo-pesquisa").value.toLowerCase().trim();

    if (!termo) {
        // campo vazio: mostra todos
        renderizarCards(todosArtistas);
        return;
    }

    const filtrados = todosArtistas.filter(artista =>
        artista.nome.toLowerCase().includes(termo) ||
        artista.genero.toLowerCase().includes(termo) ||
        artista.descricao.toLowerCase().includes(termo)
    );

    renderizarCards(filtrados);
}

// favoritos - toggleFavorito adiciona ou remove dependendo do estado atual
async function toggleFavorito(artistaId) {
    const usuario = getUsuarioLogado();
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    // verifica se já existe um favorito para esse artista e usuário
    const favExistente = favoritosDoUsuario.find(f => f.artistaId === artistaId);

    if (favExistente) {
        // já é favorito - remove com delete
        await fetch(`${API_URL}/favoritos/${favExistente.id}`, { method: "DELETE" });
        favoritosDoUsuario = favoritosDoUsuario.filter(f => f.artistaId !== artistaId);
        document.getElementById(`fav-icone-${artistaId}`).textContent = "🤍";
    } else {
        // não é favorito - adiciona com post
        const novoFav = { usuarioId: usuario.id, artistaId: artistaId };
        const resposta = await fetch(`${API_URL}/favoritos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoFav)
        });
        const favSalvo = await resposta.json();
        favoritosDoUsuario.push(favSalvo);
        document.getElementById(`fav-icone-${artistaId}`).textContent = "❤️";
    }
}

// página de detalhes - busca o artista por id no json server.
async function carregarDetalhes() {
    const container = document.getElementById("area-detalhes");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    try {
        const resposta = await fetch(`${API_URL}/artistas/${id}`);
        const artista = await resposta.json();

        if (!artista || !artista.id) {
            container.innerHTML = `<p class="text-white text-center mt-5">Artista não encontrado.</p>`;
            return;
        }

        // verifica se é favorito para mostrar ícone correto
        await carregarFavoritos();
        const ehFavorito = favoritosDoUsuario.some(f => f.artistaId === artista.id);
        const usuario = getUsuarioLogado();

        const btnFavDetalhe = usuario ? `
            <button class="btn-favorito-detalhe" onclick="toggleFavoritoDetalhe('${artista.id}')">
                <span id="fav-detalhe-icone">${ehFavorito ? "❤️" : "🤍"}</span>
                <span id="fav-detalhe-texto">${ehFavorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}</span>
            </button>
        ` : "";

        container.innerHTML = `
            <section class="secao-info-geral">
                <div class="detalhe-card">
                    ${btnFavDetalhe}
                    <img src="${artista.imagem}" alt="${artista.nome}" class="detalhe-imagem">
                    <div class="detalhe-info">
                        <h2>${artista.nome}</h2>
                        <ul class="lista-atributos">
                            <li><span class="atributo-label">Gênero</span><span>${artista.genero}</span></li>
                            <li><span class="atributo-label">País</span><span>${artista.pais}</span></li>
                            <li><span class="atributo-label">Ativo</span><span>${artista.ativo}</span></li>
                            <li><span class="atributo-label">Seguidores</span><span>${artista.seguidores}</span></li>
                            <li><span class="atributo-label">Streams totais</span><span>${artista.streams}</span></li>
                        </ul>
                        <p class="detalhe-descricao">${artista.descricao}</p>
                        <a href="index.html" class="btn-sobre">← Voltar</a>
                    </div>
                </div>
            </section>

            <section class="secao-albuns-associados">
                <h2 class="titulo-secao">Álbuns de ${artista.nome}</h2>
                <div class="row row-cols-2 row-cols-md-4 g-4">
                    ${artista.albuns.map(album => `
                        <div class="col">
                            <article class="card-album-detalhe">
                                <img src="${album.imagem}" alt="${album.titulo}" class="album-foto">
                                <div class="album-detalhe-info">
                                    <h4>${album.titulo}</h4>
                                    <span class="album-ano">${album.ano}</span>
                                    <p>${album.descricao}</p>
                                </div>
                            </article>
                        </div>
                    `).join("")}
                </div>
            </section>
        `;

    } catch (e) {
        container.innerHTML = `<p class="text-white text-center mt-5">Erro ao carregar artista.</p>`;
    }
}

async function toggleFavoritoDetalhe(artistaId) {
    const usuario = getUsuarioLogado();
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    const favExistente = favoritosDoUsuario.find(f => f.artistaId === artistaId);
    const icone = document.getElementById("fav-detalhe-icone");
    const texto = document.getElementById("fav-detalhe-texto");

    if (favExistente) {
        await fetch(`${API_URL}/favoritos/${favExistente.id}`, { method: "DELETE" });
        favoritosDoUsuario = favoritosDoUsuario.filter(f => f.artistaId !== artistaId);
        icone.textContent = "🤍";
        texto.textContent = "Adicionar aos favoritos";
    } else {
        const novoFav = { usuarioId: usuario.id, artistaId: artistaId };
        const resposta = await fetch(`${API_URL}/favoritos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoFav)
        });
        const favSalvo = await resposta.json();
        favoritosDoUsuario.push(favSalvo);
        icone.textContent = "❤️";
        texto.textContent = "Remover dos favoritos";
    }
}


// inicialização
document.addEventListener("DOMContentLoaded", function () {
    atualizarMenu();
    gerarCarrossel();
    gerarCardsArtistas();
    carregarDetalhes();
});