const API_GRAFICO = "http://localhost:3000";
 
let idsArtistas = [];
 
async function gerarGrafico() {
    const canvas = document.getElementById("grafico-streams");
    if (!canvas) return;
 
    try {
        const resposta = await fetch(`${API_GRAFICO}/artistas`);
        const artistas = await resposta.json();
 
        // extrai nomes, valores numéricos de streams e ids
        const nomes = artistas.map(a => a.nome);
        idsArtistas = artistas.map(a => a.id);
 
        const valores = artistas.map(a => {
            const num = parseFloat(a.streams);
            return isNaN(num) ? 0 : num;
        });
 
        const cores = [
            "#ff69b4", "#c084fc", "#60a5fa",
            "#34d399", "#fbbf24", "#f87171",
            "#a78bfa", "#38bdf8"
        ];
 
        new Chart(canvas, {
            type: "bar",
            data: {
                labels: nomes,
                datasets: [{
                    label: "Streams (em bilhões)",
                    data: valores,
                    backgroundColor: artistas.map((_, i) =>
                        cores[i % cores.length] + "cc"   
                    ),
                    borderColor: artistas.map((_, i) =>
                        cores[i % cores.length]
                    ),
                    borderWidth: 2,
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                onClick: (evento, elementos) => {
                    // redireciona para detalhes ao clicar numa barra
                    if (elementos.length > 0) {
                        const indice = elementos[0].index;
                        const id = idsArtistas[indice];
                        window.location.href = `detalhes.html?id=${id}`;
                    }
                },
                onHover: (evento, elementos) => {
                    canvas.style.cursor = elementos.length > 0 ? "pointer" : "default";
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ${ctx.parsed.y} bilhões de streams`
                        },
                        backgroundColor: "#1a1a1a",
                        titleColor: "#fff",
                        bodyColor: "#ccc",
                        borderColor: "#ff69b4",
                        borderWidth: 1,
                        padding: 10,
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#aaa",
                            font: { size: 12 },
                            // em telas pequenas abrevia o nome
                            maxRotation: 30,
                        },
                        grid: { color: "rgba(255,255,255,0.05)" }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aaa",
                            callback: val => `${val}B`
                        },
                        grid: { color: "rgba(255,255,255,0.08)" }
                    }
                }
            }
        });
 
    } catch (e) {
        const secao = document.querySelector(".secao-grafico");
        if (secao) {
            secao.innerHTML += `<p class="text-center text-muted mt-3">Erro ao carregar dados do gráfico.</p>`;
        }
    }
}
 
document.addEventListener("DOMContentLoaded", gerarGrafico);