// MENU LATERAL
document.addEventListener("DOMContentLoaded", function () {
    const menuButtons = document.querySelectorAll(".menu-btn");
    const sections = document.querySelectorAll(".content-section");

    function ativarAba(target) {
        menuButtons.forEach(btn => btn.classList.remove("active"));
        sections.forEach(section => section.classList.remove("active"));

        document.querySelector(`[data-target="${target}"]`).classList.add("active");
        document.getElementById(target).classList.add("active");

        // SALVA A ABA NO STORAGE
        localStorage.setItem("abaAtiva", target);

        // SE FOR HISTÓRICO, ATUALIZA A LISTA
        if (target === "historico") {
            if (typeof carregarHistorico === "function") {
                carregarHistorico();
            }
        }
    }

    // Clique nos botões
    menuButtons.forEach(button => {
        button.addEventListener("click", () => {
            const target = button.dataset.target;
            ativarAba(target);
        });
    });

    // Quando abrir o plugin, carregar aba salva
    const abaSalva = localStorage.getItem("abaAtiva");
    if (abaSalva) {
        ativarAba(abaSalva);
    } else {
        ativarAba("consultas");
    }
});