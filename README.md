# Ferramentas Fiscais

Extensão para o Google Chrome que criei para agilizar a rotina do setor fiscal/financeiro: conferir retenções de impostos em notas fiscais de serviço (NFS-e), consultar CNPJs e chaves de NF-e e organizar tarefas de aprovação.

> **Versão de demonstração.** Esta é uma cópia pública do projeto que uso no trabalho. CNPJs, nomes de empresas, códigos de programas do ERP e plano de contas foram trocados por **dados fictícios**. A lógica é a mesma da versão em uso.

## O problema

A conferência das retenções (IRRF, CSLL, COFINS, PIS, INSS e ISS) das notas de serviço era feita nota por nota, à mão, comparando alíquotas e valores. Isso tomava tempo e deixava passar erros. Sem permissão de administrador para instalar programas no computador da empresa, a solução precisava rodar direto no navegador.

## O que a extensão faz

- **Conferência de retenções de NFS-e:** importa a planilha de notas (Excel/CSV), calcula as retenções de cada nota e compara as alíquotas com o histórico de cada fornecedor, destacando o que foge do padrão.
- **Conferência de notas canceladas:** cruza a lista de canceladas com a base de notas já importadas.
- **Consulta de fornecedor:** mostra o histórico de notas e alíquotas por fornecedor ou CNPJ.
- **Diagnóstico:** painel com gráficos e alertas (por exemplo, concentração de fornecedores).
- **Consulta de CNPJ e chave de NF-e:** valida o documento, busca razão social e situação no Simples Nacional pela BrasilAPI e guarda um histórico de consultas.
- **Calculadora de retenções:** calcula impostos retidos e o valor líquido de uma nota.
- **Guia de lançamento:** cartões de referência com CFOPs para cada tipo de operação (triangulação, bonificação, consignação etc.).
- **Integração com o Zeev:** lê as tarefas da tela do sistema de aprovações e exporta para Excel.

## Tecnologias

- JavaScript puro (ES Modules), HTML e CSS
- Chrome Extensions (Manifest V3), content scripts e `chrome.storage`
- IndexedDB para guardar a base de notas no próprio navegador
- [SheetJS](https://sheetjs.com/) para ler e gerar planilhas
- [Chart.js](https://www.chartjs.org/) para os gráficos
- [BrasilAPI](https://brasilapi.com.br/) para consulta de CNPJ

## Como testar

1. Baixe ou clone este repositório.
2. No Chrome, abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta do projeto.
4. Clique no ícone da extensão na barra do navegador.

## Estrutura

```
js/
  conferencia/          tela de conferência de retenções
  conferenciaCanceladas/ conferência de canceladas
  consulta/             consulta por fornecedor
  diagnostico/          painel e gráficos
  services/             regras de negócio e acesso ao IndexedDB
  content/              script injetado na página do Zeev
  libs/                 bibliotecas de terceiros (SheetJS e Chart.js)
```

## Autor

Alieto Azevedo · [LinkedIn](https://www.linkedin.com/in/alietoazevedo)
