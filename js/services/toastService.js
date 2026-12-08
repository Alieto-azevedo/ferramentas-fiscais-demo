let container = null;

function getContainer() {
    if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";

if (window.innerHeight <= 400) {
    container.classList.add("toast-popup");
}
        document.body.appendChild(container);
    }
    return container;
}

export function mostrarToast(mensagem, tipo = "success") {

    const container = getContainer();

    const toast = document.createElement("div");
    toast.className = `toast ${tipo}`;
    toast.innerText = mensagem;

    container.appendChild(toast);

    // anima entrada
    setTimeout(() => toast.classList.add("show"), 10);

    // remover automaticamente
    setTimeout(() => {
        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}