export const store = {
    state: {
        dados: [],
        dadosFiltrados: [],

        // 🔥 BASE ÚNICA REAL
        historicoNotas: [],

        // 🔥 DERIVADO (NUNCA EDITAR DIRETO)
        historico: {},

        filtros: {},

        colunaOrdenada: null,
        ordemAsc: true
    },

    listeners: [],

    getState() {
        return this.state;
    },

    setState(novoEstado) {
        this.state = { ...this.state, ...novoEstado };
        this.listeners.forEach(fn => fn(this.state));
    },

    subscribe(fn) {
        this.listeners.push(fn);
    },

    // 🔥 NOVO: função segura para atualizar histórico derivado
    setHistorico(historicoGerado) {
        this.state.historico = historicoGerado;

        this.listeners.forEach(fn => fn(this.state));
    },

    // 🔥 NOVO: sincroniza base e histórico juntos (IMPORTANTE)
    setHistoricoNotas(notas) {
        this.state.historicoNotas = notas;

        this.listeners.forEach(fn => fn(this.state));
    }
};