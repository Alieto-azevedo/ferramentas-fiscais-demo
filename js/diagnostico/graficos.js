export function renderGraficos(d) {

    if (typeof Chart === "undefined") return;

    // 🔥 destruir gráficos antigos
    if (window.__chartRetencao) window.__chartRetencao.destroy();
    if (window.__chartFornecedores) window.__chartFornecedores.destroy();

    // ================= PIZZA =================
    const ctx1 = document.getElementById("graficoRetencao");

    if (ctx1) {
        window.__chartRetencao = new Chart(ctx1, {
            type: "pie",
            data: {
                labels: ["Com retenção", "Sem retenção"],
                datasets: [{
                    data: [d.comRetencao || 0, d.semRetencao || 0],
                    backgroundColor: ["#3b82f6", "#94a3b8"]
                }]
            }
        });
    }

    // ================= BARRAS =================
    const ctx2 = document.getElementById("graficoFornecedores");

    if (ctx2 && d.topFornecedores?.length) {

        const alturaPorItem = 60;
        const totalItens = d.topFornecedores.length;

        // 🔥 garante altura visual
        ctx2.style.height = (totalItens * alturaPorItem) + "px";

        const labels = d.topFornecedores.map(f => f.nome);
        const valores = d.topFornecedores.map(f => f.total);

        window.__chartFornecedores = new Chart(ctx2, {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    data: valores,
                    backgroundColor: "#3b82f6",
                    borderRadius: 6,
                    barThickness: 18
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            title: (ctx) =>
                                d.topFornecedores[ctx[0].dataIndex].nome
                        }
                    }
                },

                scales: {
                    x: {
                        grid: { color: "#e2e8f0" },
                        ticks: { color: "#0f172a" }
                    },
                    y: {
                        grid: { display: false },
                        ticks: {
                            color: "#0f172a",
                            autoSkip: false,
                            font: { size: 12 }
                        }
                    }
                }
            }
        });
    }
}