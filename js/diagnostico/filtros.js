export function aplicarFiltros(base, filtros, drilldown) {

    let lista = base;

    // ================= BUSCA =================
    if (filtros.busca) {
        lista = lista.filter(n =>
            n.fornecedor?.toLowerCase().includes(filtros.busca)
        );
    }

    // ================= DRILLDOWN REAL =================
    if (drilldown?.ativo) {

        switch (drilldown.tipo) {

            case "notas":
                return lista;

            case "fornecedores":
                return lista;

            case "anomalias":
                return lista.filter(n => (n.totalRet || 0) === 0);

            case "comRetencao":
                return lista.filter(n => (n.totalRet || 0) > 0);

            case "semRetencao":
                return lista.filter(n => (n.totalRet || 0) === 0);

            default:
                return lista;
        }
    }

    return lista;
}