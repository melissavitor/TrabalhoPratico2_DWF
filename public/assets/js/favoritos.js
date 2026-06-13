const API = "http://localhost:3000";

// redireciona se não estiver logado
const usuarioLogado = JSON.parse(sessionStorage.getItem("usuarioLogado"));
if (!usuarioLogado) {
    window.location.href = "./login.html";
}

document.addEventListener("DOMContentLoaded", () => {
    atualizarMenu();
    document.getElementById("subtitulo-usuario").textContent =
        `Artistas salvos por ${usuarioLogado.nome || usuarioLogado.login}`;
    carregarFavoritos();
});

async function carregarFavoritos() {
    const container = document.getElementById("lista-favoritos");

    try {
        // busca os favoritos do usuário logado
        const resFav = await fetch(`${API}/favoritos?usuarioId=${usuarioLogado.id}`);
        const favoritos = await resFav.json();

        if (favoritos.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="text-center py-5">
                        <p style="font-size: 3rem;">🎵</p>
                        <p class="text-white-50">Você ainda não favoritou nenhum artista.</p>
                        <a href="./index.html" class="btn btn-pink mt-2">Explorar artistas</a>
                    </div>
                </div>
            `;
            return;
        }

        // busca os dados completos de cada artista favoritado
        const artistasPromises = favoritos.map(fav =>
            fetch(`${API}/artistas/${fav.artistaId}`).then(r => r.json())
        );
        const artistas = await Promise.all(artistasPromises);

        container.innerHTML = artistas.map(artista => `
            <div class="col" id="card-fav-${artista.id}">
                <div class="card h-100 border-0 text-white position-relative overflow-hidden"
                    style="background: #1a1a1a; border-radius: 12px; cursor: pointer;"
                    onclick="window.location.href='./detalhes.html?id=${artista.id}'">

                    <img src="${artista.imagem}" class="card-img-top"
                        alt="${artista.nome}"
                        style="height: 200px; object-fit: cover;">

                    <button class="btn-favorito favoritado"
                        onclick="event.stopPropagation(); removerFavorito(${artista.id})"
                        title="Remover dos favoritos">❤️</button>

                    <div class="card-body px-3 pb-3 pt-2">
                        <h6 class="card-title mb-1 fw-semibold">${artista.nome}</h6>
                        <p class="text-white-50 small mb-0">${artista.genero}</p>
                    </div>
                </div>
            </div>
        `).join("");

    } catch (err) {
        container.innerHTML = `<p class="text-danger">Erro ao carregar favoritos. Verifique se o JSON Server está rodando.</p>`;
    }
}

async function removerFavorito(artistaId) {
    try {
        // encontra o registro de favorito para deletar
        const res = await fetch(`${API}/favoritos?usuarioId=${usuarioLogado.id}&artistaId=${artistaId}`);
        const registros = await res.json();

        if (registros.length > 0) {
            await fetch(`${API}/favoritos/${registros[0].id}`, { method: "DELETE" });
        }

        // remove o card da tela com animação suave
        const card = document.getElementById(`card-fav-${artistaId}`);
        if (card) {
            card.style.transition = "opacity 0.3s";
            card.style.opacity = "0";
            setTimeout(() => {
                card.remove();
                // verifica se ficou vazio
                const lista = document.getElementById("lista-favoritos");
                if (lista.children.length === 0) {
                    lista.innerHTML = `
                        <div class="col-12">
                            <div class="text-center py-5">
                                <p style="font-size: 3rem;">🎵</p>
                                <p class="text-white-50">Você ainda não favoritou nenhum artista.</p>
                                <a href="./index.html" class="btn btn-pink mt-2">Explorar artistas</a>
                            </div>
                        </div>
                    `;
                }
            }, 300);
        }
    } catch (err) {
        console.error("Erro ao remover favorito:", err);
    }
}