
/*
 * SIGAE WEB
 * Laboratório de Estruturas de Dados
 *
 * Modo SIGAE:
 * - Consulta uma cópia dos dados reais do localStorage.
 * - Não permite alterações.
 *
 * Modo Laboratório:
 * - Utiliza dados fictícios independentes.
 * - Permite cadastrar e remover pacientes e médicos.
 * - Atualiza as estruturas em tempo real.
 * - Salva automaticamente os dados fictícios no localStorage.
 * - Apresenta históricos da Hash, AVL e dos dois Heaps.
 */

// ======================================================
// ESTADO DO LABORATÓRIO
// ======================================================

const LABORATORIO = {
    modo: "sigae",

    tabelaPacientes: null,
    arvoreCronologica: null,
    filaPrioridade: null,

    tabelaMedicos: null,
    heapMedicos: null,

    dadosDemoInicializados: false
};

// ======================================================
// CHAVES DO LOCALSTORAGE
// ======================================================

const CHAVE_DADOS_LABORATORIO = "SIGAE_LABORATORIO_DADOS";
const CHAVE_LABORATORIO_LIMPO = "SIGAE_LAB_DEMO_LIMPO";

// ======================================================
// FUNÇÕES AUXILIARES
// ======================================================

function obterElemento(id) {
    return document.getElementById(id);
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

function gerarChaveCronologica(paciente) {
    return paciente.chegada + "|" + paciente.id;
}

function dataAtualISO() {
    return new Date().toISOString();
}

function formatarData(data) {
    if (!data) return "Não informado";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
        return String(data);
    }

    return valor.toLocaleString("pt-BR");
}

function mostrarAviso(mensagem) {
    alert(mensagem);
}

// ======================================================
// HISTÓRICO DA TABELA HASH
// ======================================================

function limparHistoricosHash() {
    LABORATORIO.tabelaPacientes.limparHistorico();
    LABORATORIO.tabelaMedicos.limparHistorico();
}

function obterClasseHistorico(operacao) {
    const tipo = String(operacao.tipo || "").toLowerCase();

    if (tipo.includes("inserção")) return "insercao";
    if (tipo.includes("busca")) return "busca";
    if (tipo.includes("atualização")) return "atualizacao";
    if (tipo.includes("remoção")) return "remocao";
    if (tipo.includes("redimensionamento")) return "redimensionamento";

    return "";
}

function obterIconeHistorico(operacao) {
    const tipo = String(operacao.tipo || "").toLowerCase();

    if (tipo.includes("inserção")) return "＋";
    if (tipo.includes("busca")) return "⌕";
    if (tipo.includes("atualização")) return "↻";
    if (tipo.includes("remoção")) return "−";
    if (tipo.includes("redimensionamento")) return "⇄";

    return "•";
}

function renderizarDetalhesOperacao(operacao) {
    const detalhes = operacao.detalhes || {};

    let html = "";

    if (detalhes.chave !== undefined) {
        html += `<p><strong>Chave:</strong> ${escaparHTML(detalhes.chave)}</p>`;
    }

    if (detalhes.indice !== undefined) {
        html += `<p><strong>Índice calculado:</strong> ${escaparHTML(detalhes.indice)}</p>`;
    }

    if (detalhes.colisao === true) {
        html += `
            <p class="historico-detalhe-colisao">
                <strong>Colisão:</strong>
                Detectada! O elemento foi adicionado ao encadeamento.
            </p>
        `;
    } else if (detalhes.colisao === false) {
        html += `<p><strong>Colisão:</strong> Não houve colisão.</p>`;
    }

    if (detalhes.quantidadeColisoes !== undefined) {
        html += `<p><strong>Elementos já existentes no índice:</strong> ${escaparHTML(detalhes.quantidadeColisoes)}</p>`;
    }

    if (detalhes.elementosVerificados !== undefined) {
        html += `<p><strong>Elementos verificados:</strong> ${escaparHTML(detalhes.elementosVerificados)}</p>`;
    }

    if (detalhes.encontrado !== undefined) {
        html += `<p><strong>Resultado da busca:</strong> ${detalhes.encontrado ? "Encontrado" : "Não encontrado"}</p>`;
    }

    if (detalhes.capacidadeAnterior !== undefined) {
        html += `<p><strong>Capacidade anterior:</strong> ${escaparHTML(detalhes.capacidadeAnterior)}</p>`;
    }

    if (detalhes.novaCapacidade !== undefined) {
        html += `<p><strong>Nova capacidade:</strong> ${escaparHTML(detalhes.novaCapacidade)}</p>`;
    }

    if (detalhes.elementosRedistribuidos !== undefined) {
        html += `<p><strong>Elementos redistribuídos:</strong> ${escaparHTML(detalhes.elementosRedistribuidos)}</p>`;
    }

    if (detalhes.tamanho !== undefined) {
        html += `<p><strong>Quantidade de registros:</strong> ${escaparHTML(detalhes.tamanho)}</p>`;
    }

    if (detalhes.mensagem) {
        html += `<p class="historico-mensagem">${escaparHTML(detalhes.mensagem)}</p>`;
    }

    return html;
}

function renderizarListaOperacoes(titulo, tabela) {
    const historico = tabela.obterHistorico();

    let html = `
        <div class="historico-grupo">
            <div class="historico-grupo-cabecalho">
                <h4>${titulo}</h4>
                <span>${historico.length} / 30 operações</span>
            </div>
    `;

    if (historico.length === 0) {
        html += `
            <div class="historico-hash-vazio">
                <p>Nenhuma operação registrada.</p>
                <span>
                    Realize operações nesta tabela para acompanhar
                    seu funcionamento.
                </span>
            </div>
        `;
    } else {
        html += `<div class="historico-grupo-lista">`;

        historico.forEach(operacao => {
            const detalhes = operacao.detalhes || {};
            const classe = obterClasseHistorico(operacao);
            const classeColisao = detalhes.colisao === true ? "colisao" : "";

            html += `
                <article class="historico-hash-item ${classe} ${classeColisao}">
                    <div class="historico-item-topo">
                        <h4>
                            <span class="historico-icone">
                                ${obterIconeHistorico(operacao)}
                            </span>
                            ${escaparHTML(operacao.tipo)}
                        </h4>

                        <small>${escaparHTML(operacao.data)}</small>
                    </div>

                    <div class="historico-item-detalhes">
                        ${renderizarDetalhesOperacao(operacao)}
                    </div>
                </article>
            `;
        });

        html += `</div>`;
    }

    html += `</div>`;

    return html;
}

function renderizarHistoricoHash() {
    const area = obterElemento("lista-historico-hash");
    const contador = obterElemento("contador-historico-hash");
    const botaoLimpar = obterElemento("btn-limpar-historico-hash");

    if (!area) return;

    if (LABORATORIO.modo !== "laboratorio") {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Histórico do laboratório independente.</p>
                <span>
                    Alterne para o modo Laboratório para acompanhar
                    as operações da Tabela Hash.
                </span>
            </div>
        `;

        if (contador) contador.textContent = "Somente leitura";
        if (botaoLimpar) botaoLimpar.disabled = true;

        return;
    }

    if (botaoLimpar) botaoLimpar.disabled = false;

    const historicoPacientes = LABORATORIO.tabelaPacientes.obterHistorico();
    const historicoMedicos = LABORATORIO.tabelaMedicos.obterHistorico();

    const totalOperacoes = historicoPacientes.length + historicoMedicos.length;

    if (contador) {
        contador.textContent = `${totalOperacoes} operações registradas`;
    }

    area.innerHTML = `
        ${renderizarListaOperacoes("Tabela Hash — Pacientes", LABORATORIO.tabelaPacientes)}
        ${renderizarListaOperacoes("Tabela Hash — Médicos", LABORATORIO.tabelaMedicos)}
    `;
}

function limparHistoricoHash() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O histórico só pode ser limpo no modo Laboratório.");
        return;
    }

    limparHistoricosHash();
    renderizarHistoricoHash();
}

// ======================================================
// HISTÓRICO DA ÁRVORE AVL
// ======================================================

function limparHistoricoAVL() {
    if (LABORATORIO.arvoreCronologica) {
        LABORATORIO.arvoreCronologica.limparHistorico();
    }
}

function obterClasseHistoricoAVL(operacao) {
    const tipo = String(operacao.tipo || "").toLowerCase();

    if (tipo.includes("inserção")) return "insercao";
    if (tipo.includes("busca")) return "busca";
    if (tipo.includes("remoção")) return "remocao";

    return "";
}

function formatarEtapaAVL(etapa) {
    if (etapa === null || etapa === undefined) {
        return "Etapa não informada";
    }

    if (typeof etapa === "object") {
        return Object.entries(etapa)
            .map(([chave, valor]) => {
                return `${chave}: ${typeof valor === "object"
                    ? JSON.stringify(valor)
                    : valor}`;
            })
            .join(" | ");
    }

    return String(etapa);
}

function renderizarHistoricoAVL() {
    const area = obterElemento("lista-historico-avl");
    const contador = obterElemento("contador-historico-avl");
    const botaoLimpar = obterElemento("btn-limpar-historico-avl");

    if (!area) return;

    if (LABORATORIO.modo !== "laboratorio") {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Histórico do laboratório independente.</p>
                <span>
                    Alterne para o modo Laboratório para acompanhar
                    as operações da Árvore AVL.
                </span>
            </div>
        `;

        if (contador) contador.textContent = "Somente leitura";
        if (botaoLimpar) botaoLimpar.disabled = true;

        return;
    }

    if (botaoLimpar) botaoLimpar.disabled = false;

    const historico = LABORATORIO.arvoreCronologica.obterHistorico();

    if (contador) {
        contador.textContent = `${historico.length} operações registradas`;
    }

    if (historico.length === 0) {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Nenhuma operação registrada.</p>
                <span>
                    Cadastre ou remova pacientes para acompanhar
                    as operações da árvore AVL.
                </span>
            </div>
        `;
        return;
    }

    area.innerHTML = historico.map(operacao => {
        const caminho = Array.isArray(operacao.caminho) ? operacao.caminho : [];
        const rotacoes = Array.isArray(operacao.rotacoes) ? operacao.rotacoes : [];

        const caminhoHTML = caminho.length
            ? caminho.map(etapa => `<li>${escaparHTML(formatarEtapaAVL(etapa))}</li>`).join("")
            : "<li>Nenhum nó adicional precisou ser percorrido.</li>";

        const rotacoesHTML = rotacoes.length
            ? rotacoes.map(rotacao => `<li>${escaparHTML(formatarEtapaAVL(rotacao))}</li>`).join("")
            : "<li>Nenhuma rotação necessária.</li>";

        return `
            <article class="historico-hash-item ${obterClasseHistoricoAVL(operacao)}">
                <div class="historico-item-topo">
                    <h4>
                        ${escaparHTML(operacao.tipo)}
                        — Chave: ${escaparHTML(operacao.chave)}
                    </h4>
                    <small>${escaparHTML(operacao.data)}</small>
                </div>

                <div class="historico-item-detalhes">
                    <p>
                        <strong>Resultado:</strong>
                        ${escaparHTML(operacao.resultado ?? "Não informado")}
                    </p>

                    <p>
                        <strong>Detalhes:</strong>
                        ${escaparHTML(operacao.detalhes ?? "—")}
                    </p>

                    <p><strong>Caminho percorrido:</strong></p>
                    <ul>${caminhoHTML}</ul>

                    <p><strong>Rotações:</strong></p>
                    <ul>${rotacoesHTML}</ul>
                </div>
            </article>
        `;
    }).join("");
}

function limparHistoricoOperacoesAVL() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O histórico só pode ser limpo no modo Laboratório.");
        return;
    }

    limparHistoricoAVL();
    renderizarHistoricoAVL();
}

// ======================================================
// FUNÇÕES COMPARTILHADAS DOS HISTÓRICOS DOS HEAPS
// ======================================================

function obterClasseHistoricoHeap(operacao) {
    const tipo = String(operacao.tipo || "").toLowerCase();

    if (tipo.includes("inserção")) return "insercao";
    if (tipo.includes("consulta")) return "busca";
    if (tipo.includes("remoção")) return "remocao";
    if (tipo.includes("atualização")) return "atualizacao";
    if (tipo.includes("limpeza")) return "remocao";

    return "";
}

function formatarDadosHistoricoHeap(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }

    if (typeof valor === "object") {
        if (Array.isArray(valor)) {
            if (valor.length === 0) return "Nenhum registro";

            return valor.map(item => {
                return typeof item === "object"
                    ? JSON.stringify(item)
                    : String(item);
            }).join(" | ");
        }

        return Object.entries(valor)
            .map(([chave, conteudo]) => {
                const texto = typeof conteudo === "object"
                    ? JSON.stringify(conteudo)
                    : String(conteudo);

                return `${chave}: ${texto}`;
            })
            .join(" | ");
    }

    return String(valor);
}

function renderizarListaDetalhesHeap(titulo, dados) {
    if (!Array.isArray(dados) || dados.length === 0) {
        return `
            <p>
                <strong>${titulo}:</strong>
                Nenhum registro.
            </p>
        `;
    }

    const itens = dados.map(item => `
        <li>${escaparHTML(formatarDadosHistoricoHeap(item))}</li>
    `).join("");

    return `
        <div class="historico-heap-lista-detalhes">
            <p><strong>${titulo}:</strong></p>
            <ul>${itens}</ul>
        </div>
    `;
}

// ======================================================
// HISTÓRICO DO HEAP DE PACIENTES
// ======================================================

function limparHistoricoHeapPacientes() {
    if (LABORATORIO.filaPrioridade) {
        LABORATORIO.filaPrioridade.limparHistorico();
    }
}

function renderizarHistoricoHeapPacientes() {
    const area = obterElemento("lista-historico-heap-pacientes");
    const contador = obterElemento("contador-historico-heap-pacientes");
    const botaoLimpar = obterElemento("btn-limpar-historico-heap-pacientes");

    if (!area) return;

    if (LABORATORIO.modo !== "laboratorio") {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Histórico do laboratório independente.</p>
                <span>
                    Alterne para o modo Laboratório para acompanhar
                    as operações do Heap de Pacientes.
                </span>
            </div>
        `;

        if (contador) contador.textContent = "Somente leitura";
        if (botaoLimpar) botaoLimpar.disabled = true;

        return;
    }

    if (botaoLimpar) botaoLimpar.disabled = false;

    const historico = LABORATORIO.filaPrioridade.obterHistorico();

    if (contador) {
        contador.textContent = `${historico.length} operações registradas`;
    }

    if (historico.length === 0) {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Nenhuma operação registrada.</p>
                <span>
                    Cadastre ou remova pacientes para acompanhar
                    o funcionamento do Heap de Pacientes.
                </span>
            </div>
        `;
        return;
    }

    area.innerHTML = historico.map(operacao => {
        const chave = operacao.chave !== null && operacao.chave !== undefined
            ? escaparHTML(operacao.chave)
            : "Não informada";

        const comparacoes = Array.isArray(operacao.comparacoes)
            ? operacao.comparacoes.length : 0;

        const trocas = Array.isArray(operacao.trocas)
            ? operacao.trocas.length : 0;

        const movimentos = Array.isArray(operacao.movimentos)
            ? operacao.movimentos.length : 0;

        return `
            <article class="historico-hash-item ${obterClasseHistoricoHeap(operacao)}">
                <div class="historico-item-topo">
                    <h4>${escaparHTML(operacao.tipo)}</h4>
                    <small>${escaparHTML(operacao.data)}</small>
                </div>

                <div class="historico-item-detalhes">
                    <p><strong>Chave:</strong> ${chave}</p>

                    <p>
                        <strong>Resultado:</strong>
                        ${escaparHTML(operacao.resultado ?? "Não informado")}
                    </p>

                    <div class="historico-heap-indicadores">
                        <span>Comparações: ${comparacoes}</span>
                        <span>Trocas: ${trocas}</span>
                        <span>Movimentos: ${movimentos}</span>
                    </div>

                    ${renderizarListaDetalhesHeap("Comparações realizadas", operacao.comparacoes)}
                    ${renderizarListaDetalhesHeap("Trocas realizadas", operacao.trocas)}
                    ${renderizarListaDetalhesHeap("Movimentos realizados", operacao.movimentos)}
                    ${renderizarListaDetalhesHeap("Detalhes da operação", operacao.detalhes)}
                </div>
            </article>
        `;
    }).join("");
}

function limparHistoricoOperacoesHeapPacientes() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O histórico só pode ser limpo no modo Laboratório.");
        return;
    }

    limparHistoricoHeapPacientes();
    renderizarHistoricoHeapPacientes();
}

// ======================================================
// HISTÓRICO DO HEAP DE MÉDICOS
// ======================================================

function limparHistoricoHeapMedicos() {
    if (LABORATORIO.heapMedicos) {
        LABORATORIO.heapMedicos.limparHistorico();
    }
}

function renderizarHistoricoHeapMedicos() {
    const area = obterElemento("lista-historico-heap-medicos");
    const contador = obterElemento("contador-historico-heap-medicos");
    const botaoLimpar = obterElemento("btn-limpar-historico-heap-medicos");

    if (!area) return;

    // No modo SIGAE, o histórico do laboratório não é exibido.
    if (LABORATORIO.modo !== "laboratorio") {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Histórico do laboratório independente.</p>
                <span>
                    Alterne para o modo Laboratório para acompanhar
                    as operações do Heap de Médicos.
                </span>
            </div>
        `;

        if (contador) contador.textContent = "Somente leitura";
        if (botaoLimpar) botaoLimpar.disabled = true;

        return;
    }

    if (botaoLimpar) {
        botaoLimpar.disabled = false;
    }

    const historico = LABORATORIO.heapMedicos.obterHistorico();

    if (contador) {
        contador.textContent = `${historico.length} operações registradas`;
    }

    if (historico.length === 0) {
        area.innerHTML = `
            <div class="historico-hash-vazio">
                <p>Nenhuma operação registrada.</p>
                <span>
                    Cadastre ou remova médicos para acompanhar
                    o funcionamento do Heap de Médicos.
                </span>
            </div>
        `;
        return;
    }

    area.innerHTML = historico.map(operacao => {
        const chave = operacao.chave !== null && operacao.chave !== undefined
            ? escaparHTML(operacao.chave)
            : "Não informada";

        const comparacoes = Array.isArray(operacao.comparacoes)
            ? operacao.comparacoes.length : 0;

        const trocas = Array.isArray(operacao.trocas)
            ? operacao.trocas.length : 0;

        const movimentos = Array.isArray(operacao.movimentos)
            ? operacao.movimentos.length : 0;

        return `
            <article class="historico-hash-item ${obterClasseHistoricoHeap(operacao)}">

                <div class="historico-item-topo">
                    <h4>${escaparHTML(operacao.tipo)}</h4>
                    <small>${escaparHTML(operacao.data)}</small>
                </div>

                <div class="historico-item-detalhes">

                    <p>
                        <strong>Chave:</strong>
                        ${chave}
                    </p>

                    <p>
                        <strong>Resultado:</strong>
                        ${escaparHTML(operacao.resultado ?? "Não informado")}
                    </p>

                    <div class="historico-heap-indicadores">
                        <span>Comparações: ${comparacoes}</span>
                        <span>Trocas: ${trocas}</span>
                        <span>Movimentos: ${movimentos}</span>
                    </div>

                    ${renderizarListaDetalhesHeap(
                        "Comparações realizadas",
                        operacao.comparacoes
                    )}

                    ${renderizarListaDetalhesHeap(
                        "Trocas realizadas",
                        operacao.trocas
                    )}

                    ${renderizarListaDetalhesHeap(
                        "Movimentos realizados",
                        operacao.movimentos
                    )}

                    ${renderizarListaDetalhesHeap(
                        "Detalhes da operação",
                        operacao.detalhes
                    )}

                </div>
            </article>
        `;
    }).join("");
}

function limparHistoricoOperacoesHeapMedicos() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O histórico só pode ser limpo no modo Laboratório.");
        return;
    }

    limparHistoricoHeapMedicos();
    renderizarHistoricoHeapMedicos();
}

// ======================================================
// PERSISTÊNCIA DO LABORATÓRIO INDEPENDENTE
// ======================================================

function listarRegistrosTabela(tabela) {
    const registros = [];

    tabela.tabela.forEach(bucket => {
        let atual = bucket;

        while (atual) {
            registros.push(atual.valor);
            atual = atual.proximo;
        }
    });

    return registros;
}

function salvarDadosLaboratorio() {
    if (LABORATORIO.modo !== "laboratorio") return;

    try {
        const dados = {
            versao: 1,
            pacientes: listarRegistrosTabela(LABORATORIO.tabelaPacientes),
            medicos: listarRegistrosTabela(LABORATORIO.tabelaMedicos)
        };

        localStorage.setItem(
            CHAVE_DADOS_LABORATORIO,
            JSON.stringify(dados)
        );

        localStorage.setItem(CHAVE_LABORATORIO_LIMPO, "false");

    } catch (erro) {
        console.error("Erro ao salvar dados do laboratório:", erro);
        mostrarAviso("Não foi possível salvar os dados do laboratório.");
    }
}

function carregarDadosLaboratorioPersistidos() {
    const dadosSalvos = localStorage.getItem(CHAVE_DADOS_LABORATORIO);

    if (dadosSalvos === null) return false;

    try {
        const dados = JSON.parse(dadosSalvos);

        if (
            !dados ||
            dados.versao !== 1 ||
            !Array.isArray(dados.pacientes) ||
            !Array.isArray(dados.medicos)
        ) {
            throw new Error("Formato de dados inválido.");
        }

        limparEstruturasLaboratorio();

        dados.pacientes.forEach(inserirPacienteNasEstruturas);
        dados.medicos.forEach(inserirMedicoNasEstruturas);

        LABORATORIO.dadosDemoInicializados = true;

        // Remove os registros artificiais gerados pela reconstrução.
        limparHistoricosHash();
        limparHistoricoAVL();
        limparHistoricoHeapPacientes();
        limparHistoricoHeapMedicos();

        atualizarVisualizacoes();

        return true;

    } catch (erro) {
        console.error("Erro ao recuperar dados do laboratório:", erro);
        mostrarAviso("Não foi possível recuperar os dados fictícios salvos.");
        return false;
    }
}

// ======================================================
// INICIALIZAÇÃO DAS ESTRUTURAS
// ======================================================

function criarEstruturasLaboratorio() {
    LABORATORIO.tabelaPacientes = new TabelaHash();
    LABORATORIO.arvoreCronologica = new ArvoreAVL();
    LABORATORIO.filaPrioridade = new HeapBinario();

    LABORATORIO.tabelaMedicos = new TabelaHash();
    LABORATORIO.heapMedicos = new HeapMedicos();
}

function limparEstruturasLaboratorio() {
    LABORATORIO.tabelaPacientes.limpar();
    LABORATORIO.arvoreCronologica.limpar();
    LABORATORIO.filaPrioridade.limpar();

    LABORATORIO.tabelaMedicos.limpar();
    LABORATORIO.heapMedicos.limpar();
}

// ======================================================
// LIMPEZA DOS DADOS FICTÍCIOS
// ======================================================

function solicitarConfirmacaoLimpeza() {
    const modal = obterElemento("modal-confirmar-limpeza");

    if (!modal) return Promise.resolve(false);

    return new Promise(resolve => {
        modal.addEventListener("close", function () {
            resolve(modal.returnValue === "confirmar");
        }, { once: true });

        modal.showModal();
    });
}

async function limparDadosFicticios() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("Alterne para o modo Laboratório para limpar os dados fictícios.");
        return;
    }

    const confirmar = await solicitarConfirmacaoLimpeza();

    if (!confirmar) return;

    limparEstruturasLaboratorio();

    limparHistoricosHash();
    limparHistoricoAVL();
    limparHistoricoHeapPacientes();
    limparHistoricoHeapMedicos();

    LABORATORIO.dadosDemoInicializados = true;

    localStorage.removeItem(CHAVE_DADOS_LABORATORIO);
    localStorage.setItem(CHAVE_LABORATORIO_LIMPO, "true");

    [
        "novo-paciente-id",
        "novo-paciente-nome",
        "remover-paciente-id",
        "novo-medico-id",
        "novo-medico-nome",
        "novo-medico-registro",
        "remover-medico-id",
        "valor-busca"
    ].forEach(id => {
        const campo = obterElemento(id);
        if (campo) campo.value = "";
    });

    const resultado = obterElemento("resultado-busca");
    if (resultado) resultado.innerHTML = "";

    atualizarVisualizacoes();

    mostrarAviso("Todos os dados fictícios foram apagados!");
}

// ======================================================
// INSERÇÃO NAS ESTRUTURAS
// ======================================================

function inserirPacienteNasEstruturas(paciente) {
    LABORATORIO.tabelaPacientes.inserir(paciente.id, paciente);

    LABORATORIO.arvoreCronologica.inserir(
        gerarChaveCronologica(paciente),
        paciente
    );

    if (paciente.status === "Aguardando") {
        LABORATORIO.filaPrioridade.inserir(paciente);
    }
}

function inserirMedicoNasEstruturas(medico) {
    LABORATORIO.tabelaMedicos.inserir(medico.id, medico);

    if (medico.status === "Disponível") {
        LABORATORIO.heapMedicos.inserir(medico);
    }
}

// ======================================================
// CARREGAMENTO DOS DADOS REAIS DO SIGAE
// ======================================================

function carregarDadosSIGAE() {
    limparEstruturasLaboratorio();

    const dadosSalvos = localStorage.getItem("SIGAE_WEB_DADOS");

    if (!dadosSalvos) {
        limparHistoricosHash();
        limparHistoricoAVL();
        limparHistoricoHeapPacientes();
        limparHistoricoHeapMedicos();

        mostrarMensagemSemDados();
        return;
    }

    try {
        const dados = JSON.parse(dadosSalvos);

        if (!dados || dados.versao !== 1) {
            limparHistoricosHash();
            limparHistoricoAVL();
            limparHistoricoHeapPacientes();
            limparHistoricoHeapMedicos();

            mostrarMensagemSemDados();
            return;
        }

        (dados.pacientes || []).forEach(inserirPacienteNasEstruturas);
        (dados.medicos || []).forEach(inserirMedicoNasEstruturas);

        // Os históricos do modo SIGAE são somente leitura.
        // A reconstrução não deve aparecer como operações do laboratório.
        limparHistoricosHash();
        limparHistoricoAVL();
        limparHistoricoHeapPacientes();
        limparHistoricoHeapMedicos();

        atualizarVisualizacoes();

    } catch (erro) {
        console.error("Erro ao carregar dados do SIGAE:", erro);

        limparHistoricosHash();
        limparHistoricoAVL();
        limparHistoricoHeapPacientes();
        limparHistoricoHeapMedicos();

        mostrarMensagemSemDados();
    }
}

function mostrarMensagemSemDados() {
    atualizarVisualizacoes();

    [
        "informacoes-avl",
        "informacoes-hash",
        "informacoes-heap-pacientes",
        "informacoes-heap-medicos"
    ].forEach(id => {
        const elemento = obterElemento(id);
        if (elemento) elemento.textContent = "Nenhum dado disponível.";
    });
}

// ======================================================
// DADOS FICTÍCIOS
// ======================================================

function carregarDadosDemonstracao() {
    limparEstruturasLaboratorio();

    if (carregarDadosLaboratorioPersistidos()) {
        return;
    }

    if (localStorage.getItem(CHAVE_LABORATORIO_LIMPO) === "true") {
        LABORATORIO.dadosDemoInicializados = true;

        limparHistoricosHash();
        limparHistoricoAVL();
        limparHistoricoHeapPacientes();
        limparHistoricoHeapMedicos();

        atualizarVisualizacoes();
        return;
    }

    const agora = Date.now();

    const pacientes = [
        {
            id: "P001",
            nome: "Ana Oliveira",
            chegada: new Date(agora - 50 * 60000).toISOString(),
            risco: 1,
            status: "Aguardando"
        },
        {
            id: "P002",
            nome: "Carlos Santos",
            chegada: new Date(agora - 40 * 60000).toISOString(),
            risco: 3,
            status: "Aguardando"
        },
        {
            id: "P003",
            nome: "Maria Costa",
            chegada: new Date(agora - 30 * 60000).toISOString(),
            risco: 2,
            status: "Aguardando"
        },
        {
            id: "P004",
            nome: "João Ferreira",
            chegada: new Date(agora - 20 * 60000).toISOString(),
            risco: 4,
            status: "Aguardando"
        },
        {
            id: "P005",
            nome: "Julia Almeida",
            chegada: new Date(agora - 10 * 60000).toISOString(),
            risco: 2,
            status: "Aguardando"
        }
    ];

    const medicos = [
        {
            id: "M001",
            nome: "Dr. Roberto",
            registro: "CRM001",
            status: "Disponível",
            consultasConcluidas: 2,
            ordemUltimaAtribuicao: 3
        },
        {
            id: "M002",
            nome: "Dra. Fernanda",
            registro: "CRM002",
            status: "Disponível",
            consultasConcluidas: 1,
            ordemUltimaAtribuicao: 5
        },
        {
            id: "M003",
            nome: "Dr. Paulo",
            registro: "CRM003",
            status: "Disponível",
            consultasConcluidas: 1,
            ordemUltimaAtribuicao: 2
        },
        {
            id: "M004",
            nome: "Dra. Camila",
            registro: "CRM004",
            status: "Disponível",
            consultasConcluidas: 3,
            ordemUltimaAtribuicao: 7
        }
    ];

    pacientes.forEach(inserirPacienteNasEstruturas);
    medicos.forEach(inserirMedicoNasEstruturas);

    LABORATORIO.dadosDemoInicializados = true;

    salvarDadosLaboratorio();

    // Limpa as operações de carga inicial.
    limparHistoricosHash();
    limparHistoricoAVL();
    limparHistoricoHeapPacientes();
    limparHistoricoHeapMedicos();

    atualizarVisualizacoes();
}

// ======================================================
// ALTERNÂNCIA DE MODOS
// ======================================================

// Exibe os históricos somente no modo Laboratório independente.
// No modo SIGAE, os históricos ficam ocultos.
function atualizarVisibilidadeHistoricos() {
    const exibirHistoricos = LABORATORIO.modo === "laboratorio";

    document.querySelectorAll(".estrutura-painel .historico-hash").forEach(painel => {
        painel.style.display = exibirHistoricos ? "" : "none";
    });
}

function alternarModo(novoModo) {
    if (novoModo !== "sigae" && novoModo !== "laboratorio") {
        return;
    }

    LABORATORIO.modo = novoModo;

    const botaoSIGAE = obterElemento("modo-sigae");
    const botaoLaboratorio = obterElemento("modo-laboratorio");

    if (botaoSIGAE) {
        botaoSIGAE.classList.toggle("active", novoModo === "sigae");
    }

    if (botaoLaboratorio) {
        botaoLaboratorio.classList.toggle("active", novoModo === "laboratorio");
    }

    const controles = obterElemento("controles-laboratorio");

    if (controles) {
        controles.style.display = novoModo === "laboratorio" ? "block" : "none";
    }

    if (novoModo === "sigae") {
        carregarDadosSIGAE();
    } else {
        carregarDadosDemonstracao();
    }

    atualizarEstadoModo();

        renderizarHistoricoHash();
    renderizarHistoricoAVL();
    renderizarHistoricoHeapPacientes();
    renderizarHistoricoHeapMedicos();

    atualizarVisibilidadeHistoricos();
}

function atualizarEstadoModo() {
    const aviso = obterElemento("aviso-modo");

    if (!aviso) return;

    aviso.textContent = LABORATORIO.modo === "sigae"
        ? "Modo SIGAE: visualização dos dados reais em somente leitura."
        : "Modo Laboratório: experimente as estruturas com dados fictícios.";
}

// ======================================================
// CADASTRO DE PACIENTES FICTÍCIOS
// ======================================================

function cadastrarPacienteLaboratorio() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O cadastro só está disponível no modo Laboratório.");
        return;
    }

    const id = obterElemento("novo-paciente-id")?.value.trim();
    const nome = obterElemento("novo-paciente-nome")?.value.trim();
    const risco = Number(obterElemento("novo-paciente-risco")?.value);

    if (!id || !nome) {
        mostrarAviso("Informe o ID e o nome do paciente.");
        return;
    }

    if (!Number.isInteger(risco) || risco < 1 || risco > 5) {
        mostrarAviso("O risco deve ser um número inteiro entre 1 e 5.");
        return;
    }

    if (LABORATORIO.tabelaPacientes.contem(id)) {
        mostrarAviso("Já existe um paciente com esse identificador.");
        return;
    }

    const paciente = {
        id,
        nome,
        chegada: dataAtualISO(),
        risco,
        status: "Aguardando"
    };

    try {
        inserirPacienteNasEstruturas(paciente);
        salvarDadosLaboratorio();

        obterElemento("novo-paciente-id").value = "";
        obterElemento("novo-paciente-nome").value = "";
        obterElemento("novo-paciente-risco").value = "3";

        atualizarVisualizacoes();

    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível cadastrar o paciente: " + erro.message);
    }
}

// ======================================================
// REMOÇÃO DE PACIENTES FICTÍCIOS
// ======================================================

function removerPacienteLaboratorio() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("A remoção só está disponível no modo Laboratório.");
        return;
    }

    const id = obterElemento("remover-paciente-id")?.value.trim();

    if (!id) {
        mostrarAviso("Informe o ID do paciente que deseja remover.");
        return;
    }

    const paciente = LABORATORIO.tabelaPacientes.buscar(id);

    if (!paciente) {
        mostrarAviso("Paciente não encontrado.");
        renderizarHistoricoHash();
        return;
    }

    LABORATORIO.tabelaPacientes.remover(id);

    LABORATORIO.arvoreCronologica.remover(
        gerarChaveCronologica(paciente)
    );

    LABORATORIO.filaPrioridade.removerPorId(id);

    salvarDadosLaboratorio();

    obterElemento("remover-paciente-id").value = "";

    atualizarVisualizacoes();
}

// ======================================================
// CADASTRO DE MÉDICOS FICTÍCIOS
// ======================================================

function cadastrarMedicoLaboratorio() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("O cadastro só está disponível no modo Laboratório.");
        return;
    }

    const id = obterElemento("novo-medico-id")?.value.trim();
    const nome = obterElemento("novo-medico-nome")?.value.trim();
    const registro = obterElemento("novo-medico-registro")?.value.trim();

    if (!id || !nome || !registro) {
        mostrarAviso("Preencha o ID, o nome e o registro do médico.");
        return;
    }

    if (LABORATORIO.tabelaMedicos.contem(id)) {
        mostrarAviso("Já existe um médico com esse identificador.");
        return;
    }

    const medico = {
        id,
        nome,
        registro,
        status: "Disponível",
        consultasConcluidas: 0,
        ordemUltimaAtribuicao: 0
    };

    try {
        inserirMedicoNasEstruturas(medico);
        salvarDadosLaboratorio();

        obterElemento("novo-medico-id").value = "";
        obterElemento("novo-medico-nome").value = "";
        obterElemento("novo-medico-registro").value = "";

        atualizarVisualizacoes();

    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível cadastrar o médico: " + erro.message);
    }
}

// ======================================================
// REMOÇÃO DE MÉDICOS FICTÍCIOS
// ======================================================

function removerMedicoLaboratorio() {
    if (LABORATORIO.modo !== "laboratorio") {
        mostrarAviso("A remoção só está disponível no modo Laboratório.");
        return;
    }

    const id = obterElemento("remover-medico-id")?.value.trim();

    if (!id) {
        mostrarAviso("Informe o ID do médico que deseja remover.");
        return;
    }

    const medico = LABORATORIO.tabelaMedicos.buscar(id);

    if (!medico) {
        mostrarAviso("Médico não encontrado.");
        renderizarHistoricoHash();
        return;
    }

    LABORATORIO.tabelaMedicos.remover(id);

    // Esta chamada gera o histórico de remoção no Heap de Médicos.
    LABORATORIO.heapMedicos.removerPorId(id);

    salvarDadosLaboratorio();

    obterElemento("remover-medico-id").value = "";

    atualizarVisualizacoes();
}

// ======================================================
// SELEÇÃO DAS ESTRUTURAS
// ======================================================

function selecionarEstrutura(nome) {
    document.querySelectorAll(".estrutura-btn").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.estrutura === nome
        );
    });

    document.querySelectorAll(".estrutura-painel").forEach(painel => {
        painel.classList.remove("active");
    });

    const painelSelecionado = document.getElementById("estrutura-" + nome);

    if (painelSelecionado) {
        painelSelecionado.classList.add("active");
    }
}

// ======================================================
// ATUALIZAÇÃO GERAL
// ======================================================

function atualizarVisualizacoes() {
    renderizarAVL();
    renderizarHistoricoAVL();

    renderizarHash();
    renderizarHistoricoHash();

    renderizarHeapPacientes();
    renderizarHistoricoHeapPacientes();

    renderizarHeapMedicos();
    renderizarHistoricoHeapMedicos();
}

// ======================================================
// VISUALIZAÇÃO DA ÁRVORE AVL
// ======================================================

function renderizarAVL() {
    const area = obterElemento("visualizacao-avl");

    if (!area) return;

    const raiz = LABORATORIO.arvoreCronologica.raiz;

    if (!raiz) {
        area.innerHTML = '<div class="avl-vazio">Árvore vazia</div>';

        atualizarInformacao("informacoes-avl", "0 nós na árvore.");
        return;
    }

    const nos = [];
    const niveis = [];

    function percorrer(no, nivel = 0) {
        if (!no) return;

        if (!niveis[nivel]) niveis[nivel] = [];

        percorrer(no.esquerda, nivel + 1);

        const item = {
            no,
            nivel,
            indice: nos.length
        };

        nos.push(item);
        niveis[nivel].push(item);

        percorrer(no.direita, nivel + 1);
    }

    percorrer(raiz);

    const largura = Math.max(700, nos.length * 105);
    const altura = Math.max(240, niveis.length * 115);
    const espacamento = largura / (nos.length + 1);

    const posicoes = new Map();

    nos.forEach((item, indice) => {
        posicoes.set(item.no, {
            x: (indice + 1) * espacamento,
            y: 55 + item.nivel * 110
        });
    });

    let linhas = "";
    let circulos = "";

    nos.forEach(item => {
        const no = item.no;
        const posicao = posicoes.get(no);

        [no.esquerda, no.direita].forEach(filho => {
            if (!filho) return;

            const destino = posicoes.get(filho);

            const dx = destino.x - posicao.x;
            const dy = destino.y - posicao.y;
            const distancia = Math.sqrt(dx * dx + dy * dy);
            const raio = 27;

            const inicioX = posicao.x + (dx / distancia) * raio;
            const inicioY = posicao.y + (dy / distancia) * raio;
            const fimX = destino.x - (dx / distancia) * raio;
            const fimY = destino.y - (dy / distancia) * raio;

            linhas += `
                <line
                    class="avl-linha"
                    x1="${inicioX}"
                    y1="${inicioY}"
                    x2="${fimX}"
                    y2="${fimY}"
                />
            `;
        });
    });

    nos.forEach(item => {
        const no = item.no;
        const posicao = posicoes.get(no);
        const paciente = no.valor;

        const id = escaparHTML(paciente?.id ?? no.chave);

        const fb = LABORATORIO.arvoreCronologica.fatorBalanceamento
            ? LABORATORIO.arvoreCronologica.fatorBalanceamento(no)
            : 0;

        circulos += `
            <g>
                <circle
                    cx="${posicao.x}"
                    cy="${posicao.y}"
                    r="27"
                    class="${no === raiz ? "avl-bolinha-raiz" : "avl-bolinha"}"
                />

                <text
                    x="${posicao.x}"
                    y="${posicao.y}"
                    class="avl-texto-id"
                >${id}</text>

                <text
                    x="${posicao.x}"
                    y="${posicao.y + 45}"
                    class="avl-texto-detalhe"
                >FB: ${fb}</text>
            </g>
        `;
    });

    area.innerHTML = `
        <div class="avl-area">
            <svg
                class="avl-svg"
                width="${largura}"
                height="${altura}"
                viewBox="0 0 ${largura} ${altura}"
            >
                ${linhas}
                ${circulos}
            </svg>
        </div>

        <div class="avl-legenda">
            <span>
                <i class="avl-legenda-cor avl-cor-raiz"></i>
                Raiz
            </span>

            <span>
                <i class="avl-legenda-cor avl-cor-no"></i>
                Nó
            </span>

            <span>FB = Fator de balanceamento</span>
        </div>
    `;

    atualizarInformacao(
        "informacoes-avl",
        `${nos.length} nós | Altura da árvore: ${niveis.length}`
    );
}

// ======================================================
// VISUALIZAÇÃO DA TABELA HASH
// ======================================================

function renderizarHash() {
    const area = obterElemento("visualizacao-hash");

    if (!area) return;

    area.innerHTML = `
        <div class="hash-area">
            ${renderizarTabelaHash("Pacientes", LABORATORIO.tabelaPacientes)}
            ${renderizarTabelaHash("Médicos", LABORATORIO.tabelaMedicos)}
        </div>
    `;

    atualizarInformacao(
        "informacoes-hash",
        `Pacientes: ${LABORATORIO.tabelaPacientes.tamanho} registros | ` +
        `Médicos: ${LABORATORIO.tabelaMedicos.tamanho} registros`
    );
}

function renderizarTabelaHash(titulo, tabela) {
    let html = `
        <section class="hash-secao">
            <h3>${titulo}</h3>
            <div class="hash-grade">
    `;

    let totalColisoes = 0;

    tabela.tabela.forEach((bucket, indice) => {
        let conteudo = "";
        let quantidade = 0;
        let atual = bucket;

        while (atual) {
            quantidade++;

            conteudo += `
                <div class="hash-no">
                    <strong>${escaparHTML(atual.chave)}</strong>
                    <span>${escaparHTML(atual.valor.nome || "")}</span>
                </div>
            `;

            if (atual.proximo) {
                conteudo += '<div class="hash-seta">↓</div>';
            }

            atual = atual.proximo;
        }

        if (quantidade > 1) {
            totalColisoes += quantidade - 1;
        }

        html += `
            <div class="hash-bucket">
                <div class="hash-indice">Índice ${indice}</div>

                <div class="hash-conteudo">
                    ${conteudo || '<span class="hash-vazio">Vazio</span>'}
                </div>

                ${quantidade > 1
                    ? `<span class="hash-colisao">${quantidade} elementos</span>`
                    : ""}
            </div>
        `;
    });

    html += `
            </div>

            <div class="hash-resumo">
                Capacidade: ${tabela.capacidade} |
                Registros: ${tabela.tamanho} |
                Colisões: ${totalColisoes}
            </div>
        </section>
    `;

    return html;
}

// ======================================================
// VISUALIZAÇÃO DO HEAP DE PACIENTES
// ======================================================

function renderizarHeapPacientes() {
    const area = obterElemento("visualizacao-heap-pacientes");

    if (!area) return;

    const elementos = LABORATORIO.filaPrioridade.listar();

    if (elementos.length === 0) {
        area.innerHTML = '<div class="avl-vazio">Heap de pacientes vazio</div>';
        atualizarInformacao("informacoes-heap-pacientes", "0 elementos.");
        return;
    }

    area.innerHTML = renderizarHeapComoArvore(elementos, "paciente");

    // Não consultar a heap durante a renderização.
    const prioritario = elementos[0];

    atualizarInformacao(
        "informacoes-heap-pacientes",
        `${elementos.length} pacientes | Prioritário: ${prioritario.id}`
    );
}

// ======================================================
// VISUALIZAÇÃO DO HEAP DE MÉDICOS
// ======================================================

function renderizarHeapMedicos() {
    const area = obterElemento("visualizacao-heap-medicos");

    if (!area) return;

    const elementos = LABORATORIO.heapMedicos.listar();

    if (elementos.length === 0) {
        area.innerHTML = '<div class="avl-vazio">Heap de médicos vazia</div>';
        atualizarInformacao("informacoes-heap-medicos", "0 elementos.");
        return;
    }

    area.innerHTML = renderizarHeapComoArvore(elementos, "medico");

    // Usa o primeiro elemento diretamente.
    // Não chama consultarProximo() para não criar operações artificiais.
    const prioritario = elementos[0];

    atualizarInformacao(
        "informacoes-heap-medicos",
        `${elementos.length} médicos | Próximo: ${prioritario.id}`
    );
}

// ======================================================
// DESENHO GENÉRICO DOS HEAPS
// ======================================================

function renderizarHeapComoArvore(elementos, tipo) {
    const quantidade = elementos.length;

    const totalNiveis = Math.ceil(Math.log2(quantidade + 1));

    const espacamentoVertical = 115;
    const margemSuperior = 55;
    const margemInferior = 65;

    const altura = margemSuperior +
        (totalNiveis - 1) * espacamentoVertical +
        margemInferior;

    const largura = Math.max(750, quantidade * 100);

    const posicoes = [];

    elementos.forEach((elemento, indice) => {
        const nivel = Math.floor(Math.log2(indice + 1));

        const inicioNivel = Math.pow(2, nivel) - 1;
        const posicaoNivel = indice - inicioNivel;
        const quantidadeNivel = Math.pow(2, nivel);

        const x = largura * (posicaoNivel + 1) /
            (quantidadeNivel + 1);

        const y = margemSuperior + nivel * espacamentoVertical;

        posicoes.push({
            x,
            y,
            elemento,
            indice
        });
    });

    let linhas = "";
    let nos = "";

    posicoes.forEach(item => {
        const pai = Math.floor((item.indice - 1) / 2);

        if (item.indice > 0) {
            const posicaoPai = posicoes[pai];

            const dx = item.x - posicaoPai.x;
            const dy = item.y - posicaoPai.y;
            const distancia = Math.sqrt(dx * dx + dy * dy);
            const raio = 29;

            const inicioX = posicaoPai.x + (dx / distancia) * raio;
            const inicioY = posicaoPai.y + (dy / distancia) * raio;
            const fimX = item.x - (dx / distancia) * raio;
            const fimY = item.y - (dy / distancia) * raio;

            linhas += `
                <line
                    class="avl-linha"
                    x1="${inicioX}"
                    y1="${inicioY}"
                    x2="${fimX}"
                    y2="${fimY}"
                />
            `;
        }

        const elemento = item.elemento;

        const detalhe = tipo === "paciente"
            ? `Risco ${elemento.risco}`
            : `${elemento.consultasConcluidas} consultas`;

        nos += `
            <g>
                <circle
                    cx="${item.x}"
                    cy="${item.y}"
                    r="29"
                    class="${item.indice === 0 ? "avl-bolinha-raiz" : "avl-bolinha"}"
                />

                <text
                    x="${item.x}"
                    y="${item.y}"
                    class="avl-texto-id"
                >${escaparHTML(elemento.id)}</text>

                <text
                    x="${item.x}"
                    y="${item.y + 46}"
                    class="avl-texto-detalhe"
                >${escaparHTML(detalhe)}</text>
            </g>
        `;
    });

    return `
        <div class="avl-area">
            <svg
                class="avl-svg"
                width="${largura}"
                height="${altura}"
                viewBox="0 0 ${largura} ${altura}"
            >
                ${linhas}
                ${nos}
            </svg>
        </div>

        <div class="avl-legenda">
            <span>
                <i class="avl-legenda-cor avl-cor-raiz"></i>
                Raiz do Heap
            </span>

            <span>
                <i class="avl-legenda-cor avl-cor-no"></i>
                Elemento
            </span>

            <span>Índice 0 = raiz</span>
        </div>
    `;
}

// ======================================================
// INFORMAÇÕES DAS ESTRUTURAS
// ======================================================

function atualizarInformacao(id, mensagem) {
    const elemento = obterElemento(id);

    if (elemento) {
        elemento.textContent = mensagem;
    }
}

// ======================================================
// BUSCA
// ======================================================

function executarBusca() {
    const tipo = obterElemento("tipo-busca")?.value;
    const valor = obterElemento("valor-busca")?.value.trim();

    const resultado = obterElemento("resultado-busca");

    if (!resultado) return;

    if (!valor) {
        resultado.textContent = "Digite um identificador para pesquisar.";
        return;
    }

    let registro = null;
    let estrutura = "";

    if (tipo === "paciente") {
        registro = LABORATORIO.tabelaPacientes.buscar(valor);
        estrutura = "Tabela Hash de Pacientes";

    } else if (tipo === "medico") {
        registro = LABORATORIO.tabelaMedicos.buscar(valor);
        estrutura = "Tabela Hash de Médicos";
    }

    renderizarHistoricoHash();

    if (!registro) {
        resultado.innerHTML = `
            <div class="busca-nao-encontrado">
                Registro não encontrado.
            </div>
        `;
        return;
    }

    resultado.innerHTML = `
        <div class="busca-encontrado">
            <strong>Registro encontrado!</strong>

            <p>Estrutura: ${estrutura}</p>
            <p>ID: ${escaparHTML(registro.id)}</p>
            <p>Nome: ${escaparHTML(registro.nome)}</p>
            <p>Status: ${escaparHTML(registro.status)}</p>

            ${tipo === "paciente"
                ? `
                    <p>Risco: ${registro.risco}</p>
                    <p>Chegada: ${formatarData(registro.chegada)}</p>
                `
                : `
                    <p>Registro profissional: ${escaparHTML(registro.registro)}</p>
                    <p>Consultas concluídas: ${registro.consultasConcluidas}</p>
                `
            }
        </div>
    `;
}

// ======================================================
// EVENTOS
// ======================================================

function configurarEventosLaboratorio() {
    document.querySelectorAll("[data-modo]").forEach(botao => {
        botao.addEventListener("click", () => {
            alternarModo(botao.dataset.modo);
        });
    });

    document.querySelectorAll("[data-estrutura]").forEach(botao => {
        botao.addEventListener("click", () => {
            selecionarEstrutura(botao.dataset.estrutura);
        });
    });

    obterElemento("btn-cadastrar-paciente")
        ?.addEventListener("click", cadastrarPacienteLaboratorio);

    obterElemento("btn-remover-paciente")
        ?.addEventListener("click", removerPacienteLaboratorio);

    obterElemento("btn-cadastrar-medico")
        ?.addEventListener("click", cadastrarMedicoLaboratorio);

    obterElemento("btn-remover-medico")
        ?.addEventListener("click", removerMedicoLaboratorio);

    obterElemento("btn-executar-busca")
        ?.addEventListener("click", executarBusca);

    obterElemento("btn-limpar-ficticios")
        ?.addEventListener("click", limparDadosFicticios);

    obterElemento("btn-limpar-historico-hash")
        ?.addEventListener("click", limparHistoricoHash);

    obterElemento("btn-limpar-historico-avl")
        ?.addEventListener("click", limparHistoricoOperacoesAVL);

    obterElemento("btn-limpar-historico-heap-pacientes")
        ?.addEventListener("click", limparHistoricoOperacoesHeapPacientes);

    // NOVO EVENTO: LIMPAR HISTÓRICO DO HEAP DE MÉDICOS
    obterElemento("btn-limpar-historico-heap-medicos")
        ?.addEventListener("click", limparHistoricoOperacoesHeapMedicos);
}

// ======================================================
// INICIALIZAÇÃO
// ======================================================

document.addEventListener("DOMContentLoaded", () => {

    criarEstruturasLaboratorio();

    configurarEventosLaboratorio();

    alternarModo("sigae");

    selecionarEstrutura("avl");

});
