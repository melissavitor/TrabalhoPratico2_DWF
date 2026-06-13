const API = "http://localhost:3000";

// redireciona se não for admin
const usuarioLogado = JSON.parse(sessionStorage.getItem("usuarioLogado"));
if (!usuarioLogado || !usuarioLogado.admin) {
    window.location.href = "./index.html";
}

// monta o menu ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    atualizarMenu();
    carregarTabela();
});

// listagem 
async function carregarTabela() {
    const container = document.getElementById("tabela-artistas");

    try {
        const res = await fetch(`${API}/artistas`);
        const artistas = await res.json();

        if (artistas.length === 0) {
            container.innerHTML = `<p class="text-white-50">Nenhum artista cadastrado ainda.</p>`;
            return;
        }

        container.innerHTML = `
            <div class="table-responsive">
                <table class="table table-dark table-hover align-middle" style="border-radius: 10px; overflow: hidden;">
                    <thead style="background: #1a1a1a;">
                        <tr>
                            <th class="text-white-50 fw-normal py-3 px-4">Artista</th>
                            <th class="text-white-50 fw-normal py-3">Gênero</th>
                            <th class="text-white-50 fw-normal py-3">País</th>
                            <th class="text-white-50 fw-normal py-3">Destaque</th>
                            <th class="text-white-50 fw-normal py-3 text-end px-4">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${artistas.map(a => `
                            <tr>
                                <td class="py-3 px-4">
                                    <div class="d-flex align-items-center gap-3">
                                        <img src="${a.imagem}" alt="${a.nome}"
                                            style="width:42px;height:42px;border-radius:50%;object-fit:cover;">
                                        <span class="text-white fw-medium">${a.nome}</span>
                                    </div>
                                </td>
                                <td class="text-white-50">${a.genero}</td>
                                <td class="text-white-50">${a.pais}</td>
                                <td>
                                    <span class="badge ${a.destaque ? 'bg-pink' : 'bg-secondary'}">
                                        ${a.destaque ? '★ Sim' : 'Não'}
                                    </span>
                                </td>
                                <td class="text-end px-4">
                                    <button class="btn btn-sm btn-outline-light me-2" onclick="preencherFormulario(${a.id})">
                                        Editar
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger" onclick="excluirArtista(${a.id}, '${a.nome}')">
                                        Excluir
                                    </button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<p class="text-danger">Erro ao carregar artistas. Verifique se o JSON Server está rodando.</p>`;
    }
}

// salvar

async function salvarArtista() {
    const id = document.getElementById("artista-id").value;

    const artista = {
        nome:      document.getElementById("input-nome").value.trim(),
        genero:    document.getElementById("input-genero").value.trim(),
        pais:      document.getElementById("input-pais").value.trim(),
        streams:   document.getElementById("input-streams").value.trim(),
        imagem:    document.getElementById("input-imagem").value.trim(),
        descricao: document.getElementById("input-descricao").value.trim(),
        destaque:  document.getElementById("input-destaque").checked,
    };

    if (!artista.nome || !artista.genero || !artista.pais) {
        mostrarFeedback("Preencha pelo menos nome, gênero e país.", "danger");
        return;
    }

    try {
        if (id) {
            // atualizar artista existente 
            await fetch(`${API}/artistas/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: parseInt(id), ...artista }),
            });
            mostrarFeedback(`"${artista.nome}" atualizado com sucesso!`, "success");
        } else {
            // criar novo artista 
            await fetch(`${API}/artistas`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(artista),
            });
            mostrarFeedback(`"${artista.nome}" adicionado com sucesso!`, "success");
        }

        limparFormulario();
        carregarTabela();
    } catch (err) {
        mostrarFeedback("Erro ao salvar. Tente novamente.", "danger");
    }
}

// preencher formulário para edição 
async function preencherFormulario(id) {
    const res = await fetch(`${API}/artistas/${id}`);
    const artista = await res.json();

    document.getElementById("artista-id").value       = artista.id;
    document.getElementById("input-nome").value       = artista.nome;
    document.getElementById("input-genero").value     = artista.genero;
    document.getElementById("input-pais").value       = artista.pais;
    document.getElementById("input-streams").value    = artista.streams || "";
    document.getElementById("input-imagem").value     = artista.imagem || "";
    document.getElementById("input-descricao").value  = artista.descricao || "";
    document.getElementById("input-destaque").checked = artista.destaque || false;

    document.getElementById("form-titulo").textContent = "Editar Artista";
    document.getElementById("btn-cancelar").classList.remove("d-none");

    document.querySelector("section").scrollIntoView({ behavior: "smooth" });
}

// cancelar edição

function cancelarEdicao() {
    limparFormulario();
}

function limparFormulario() {
    document.getElementById("artista-id").value       = "";
    document.getElementById("input-nome").value       = "";
    document.getElementById("input-genero").value     = "";
    document.getElementById("input-pais").value       = "";
    document.getElementById("input-streams").value    = "";
    document.getElementById("input-imagem").value     = "";
    document.getElementById("input-descricao").value  = "";
    document.getElementById("input-destaque").checked = false;

    document.getElementById("form-titulo").textContent = "Adicionar Artista";
    document.getElementById("btn-cancelar").classList.add("d-none");
}

// excluir

async function excluirArtista(id, nome) {
    if (!confirm(`Tem certeza que deseja excluir "${nome}"?`)) return;

    try {
        await fetch(`${API}/artistas/${id}`, { method: "DELETE" });
        mostrarFeedback(`"${nome}" excluído.`, "success");
        carregarTabela();
    } catch (err) {
        mostrarFeedback("Erro ao excluir. Tente novamente.", "danger");
    }
}

// feedback

function mostrarFeedback(msg, tipo) {
    const el = document.getElementById("msg-feedback");
    el.className = `mt-3 alert alert-${tipo}`;
    el.textContent = msg;

    setTimeout(() => {
        el.className = "mt-3 d-none";
        el.textContent = "";
    }, 3500);
}