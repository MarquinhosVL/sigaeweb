
/*
 * SIGAE WEB
 * Estrutura de Dados: Heap Binário de Médicos
 *
 * Critérios de seleção:
 * 1. Menor quantidade de consultas concluídas;
 * 2. Maior tempo desde a última atribuição;
 * 3. Menor identificador.
 *
 * Somente médicos com status "Disponível"
 * podem permanecer nesta estrutura.
 *
 * Histórico:
 * - Inserções;
 * - Remoções;
 * - Atualizações;
 * - Comparações;
 * - Trocas;
 * - Movimentos;
 * - Limite de 30 operações.
 */

// ======================================================
// COMPARAÇÃO DE PRIORIDADE
// ======================================================

function compararPrioridadeMedicos(medicoA, medicoB) {

    // Primeiro critério: menor número de consultas.
    if (
        medicoA.consultasConcluidas !==
        medicoB.consultasConcluidas
    ) {
        return (
            medicoA.consultasConcluidas -
            medicoB.consultasConcluidas
        );
    }

    // Segundo critério: atribuição mais antiga.
    const ordemA = medicoA.ordemUltimaAtribuicao ?? 0;
    const ordemB = medicoB.ordemUltimaAtribuicao ?? 0;

    if (ordemA !== ordemB) {
        return ordemA - ordemB;
    }

    // Terceiro critério: menor identificador.
    return compararIdentificadores(
        medicoA.id,
        medicoB.id
    );
}


// ======================================================
// CLASSE HEAP DE MÉDICOS
// ======================================================

class HeapMedicos {

    constructor() {
        this.elementos = [];

        // Histórico das operações.
        this.historico = [];

        // Operação atualmente em execução.
        this.operacaoAtual = null;

        // Limite de registros.
        this.limiteHistorico = 30;
    }

    get tamanho() {
        return this.elementos.length;
    }

    estaVazio() {
        return this.tamanho === 0;
    }

    indicePai(indice) {
        return Math.floor((indice - 1) / 2);
    }

    indiceFilhoEsquerdo(indice) {
        return 2 * indice + 1;
    }

    indiceFilhoDireito(indice) {
        return 2 * indice + 2;
    }


    // ==================================================
    // HISTÓRICO
    // ==================================================

    iniciarHistorico(tipo, chave) {

        this.operacaoAtual = {
            tipo,
            chave: String(chave ?? "-"),
            comparacoes: [],
            trocas: [],
            movimentos: [],
            detalhes: [],
            resultado: "Em andamento",
            data: new Date().toLocaleTimeString("pt-BR")
        };
    }

    finalizarHistorico(resultado) {

        if (!this.operacaoAtual) {
            return;
        }

        this.operacaoAtual.resultado = resultado;

        this.historico.unshift(
            this.operacaoAtual
        );

        // Mantém somente as 30 operações mais recentes.
        if (
            this.historico.length >
            this.limiteHistorico
        ) {
            this.historico.length =
                this.limiteHistorico;
        }

        this.operacaoAtual = null;
    }

    adicionarDetalhe(descricao) {

        if (!this.operacaoAtual) {
            return;
        }

        this.operacaoAtual.detalhes.push(
            descricao
        );
    }

    obterHistorico() {

        return this.historico.map(registro => ({
            ...registro,

            comparacoes: registro.comparacoes.map(
                item => ({ ...item })
            ),

            trocas: registro.trocas.map(
                item => ({ ...item })
            ),

            movimentos: registro.movimentos.map(
                item => ({ ...item })
            ),

            detalhes: [...registro.detalhes]
        }));
    }

    limparHistorico() {
        this.historico = [];
        this.operacaoAtual = null;
    }


    // ==================================================
    // REGISTRO DE COMPARAÇÕES
    // ==================================================

    compararRegistrando(medicoA, medicoB, indiceA, indiceB) {

        const resultado = compararPrioridadeMedicos(
            medicoA,
            medicoB
        );

        if (this.operacaoAtual) {

            let criterio = "";

            if (
                medicoA.consultasConcluidas !==
                medicoB.consultasConcluidas
            ) {
                criterio = "Quantidade de consultas";

            } else if (
                (medicoA.ordemUltimaAtribuicao ?? 0) !==
                (medicoB.ordemUltimaAtribuicao ?? 0)
            ) {
                criterio = "Última atribuição";

            } else {
                criterio = "Identificador";
            }

            this.operacaoAtual.comparacoes.push({
                idA: medicoA.id,
                idB: medicoB.id,

                indiceA,
                indiceB,

                criterio,
                resultado,

                vencedor:
                    resultado < 0
                        ? medicoA.id
                        : resultado > 0
                            ? medicoB.id
                            : "Empate"
            });
        }

        return resultado;
    }


    // ==================================================
    // REGISTRO DE TROCAS
    // ==================================================

    trocar(indiceA, indiceB) {

        const medicoA = this.elementos[indiceA];
        const medicoB = this.elementos[indiceB];

        if (this.operacaoAtual) {

            this.operacaoAtual.trocas.push({
                indiceA,
                indiceB,
                idA: medicoA.id,
                idB: medicoB.id
            });

            this.operacaoAtual.movimentos.push({
                tipo: "Troca",
                elemento: medicoA.id,
                de: indiceA,
                para: indiceB
            });

            this.operacaoAtual.movimentos.push({
                tipo: "Troca",
                elemento: medicoB.id,
                de: indiceB,
                para: indiceA
            });
        }

        const temporario = this.elementos[indiceA];

        this.elementos[indiceA] =
            this.elementos[indiceB];

        this.elementos[indiceB] =
            temporario;
    }


    // ==================================================
    // VALIDAÇÃO
    // ==================================================

    validarMedico(medico) {

        if (
            medico === null ||
            typeof medico !== "object"
        ) {
            throw new Error(
                "O médico deve ser um objeto válido."
            );
        }

        if (
            medico.id === undefined ||
            medico.id === null ||
            String(medico.id).trim() === ""
        ) {
            throw new Error(
                "O médico precisa possuir um identificador."
            );
        }

        if (medico.status !== "Disponível") {
            throw new Error(
                "Somente médicos disponíveis podem entrar no Heap."
            );
        }

        if (
            !Number.isInteger(medico.consultasConcluidas) ||
            medico.consultasConcluidas < 0
        ) {
            throw new Error(
                "A quantidade de consultas concluídas deve ser um inteiro não negativo."
            );
        }

        const ordem =
            medico.ordemUltimaAtribuicao ?? 0;

        if (
            !Number.isInteger(ordem) ||
            ordem < 0
        ) {
            throw new Error(
                "A ordem da última atribuição deve ser um inteiro não negativo."
            );
        }
    }


    // ==================================================
    // INSERÇÃO
    // ==================================================

    inserir(medico) {

        this.validarMedico(medico);

        this.iniciarHistorico(
            "Inserção",
            medico.id
        );

        if (this.contem(medico.id)) {

            this.finalizarHistorico(
                "Não inserido: médico já existe"
            );

            return false;
        }

        const copia = { ...medico };

        if (
            copia.ordemUltimaAtribuicao === undefined
        ) {
            copia.ordemUltimaAtribuicao = 0;
        }

        const indiceInicial = this.tamanho;

        this.elementos.push(copia);

        this.adicionarDetalhe(
            `Médico inserido na posição ${indiceInicial}.`
        );

        this.subir(indiceInicial);

        this.finalizarHistorico("Inserido");

        return true;
    }


    // ==================================================
    // SUBIDA
    // ==================================================

    subir(indice) {

        while (indice > 0) {

            const pai = this.indicePai(indice);

            const resultado = this.compararRegistrando(
                this.elementos[indice],
                this.elementos[pai],
                indice,
                pai
            );

            if (resultado >= 0) {
                break;
            }

            this.trocar(indice, pai);

            indice = pai;
        }
    }


    // ==================================================
    // DESCIDA
    // ==================================================

    descer(indice) {

        while (true) {

            let melhor = indice;

            const esquerdo =
                this.indiceFilhoEsquerdo(indice);

            const direito =
                this.indiceFilhoDireito(indice);

            if (esquerdo < this.tamanho) {

                const resultadoEsquerdo =
                    this.compararRegistrando(
                        this.elementos[esquerdo],
                        this.elementos[melhor],
                        esquerdo,
                        melhor
                    );

                if (resultadoEsquerdo < 0) {
                    melhor = esquerdo;
                }
            }

            if (direito < this.tamanho) {

                const resultadoDireito =
                    this.compararRegistrando(
                        this.elementos[direito],
                        this.elementos[melhor],
                        direito,
                        melhor
                    );

                if (resultadoDireito < 0) {
                    melhor = direito;
                }
            }

            if (melhor === indice) {
                break;
            }

            this.trocar(indice, melhor);

            indice = melhor;
        }
    }


    // ==================================================
    // CONSULTA
    // ==================================================

    consultarProximo() {

        if (this.estaVazio()) {
            return null;
        }

        return {
            ...this.elementos[0]
        };
    }


    // ==================================================
    // REMOÇÃO DO PRÓXIMO MÉDICO
    // ==================================================

    removerProximo() {

        if (this.estaVazio()) {
            return null;
        }

        const escolhido = this.elementos[0];

        this.iniciarHistorico(
            "Remoção do próximo médico",
            escolhido.id
        );

        const ultimo = this.elementos.pop();

        if (!this.estaVazio()) {

            this.elementos[0] = ultimo;

            this.adicionarDetalhe(
                `Médico ${ultimo.id} movido para a raiz do Heap.`
            );

            this.descer(0);
        }

        this.adicionarDetalhe(
            `Médico ${escolhido.id} removido da estrutura.`
        );

        this.finalizarHistorico("Removido");

        return { ...escolhido };
    }


    // ==================================================
    // BUSCA
    // ==================================================

    buscarIndice(id) {

        for (let i = 0; i < this.tamanho; i++) {

            if (
                String(this.elementos[i].id) ===
                String(id)
            ) {
                return i;
            }
        }

        return -1;
    }

    contem(id) {
        return this.buscarIndice(id) !== -1;
    }


    // ==================================================
    // ATUALIZAÇÃO
    // ==================================================

    atualizar(id, novosDados) {

        const indice = this.buscarIndice(id);

        if (indice === -1) {
            return false;
        }

        this.iniciarHistorico(
            "Atualização",
            id
        );

        const anterior = {
            ...this.elementos[indice]
        };

        const atualizado = {
            ...this.elementos[indice],
            ...novosDados,
            id: this.elementos[indice].id
        };

        // Se deixou de estar disponível, remove do Heap.
        if (atualizado.status !== "Disponível") {

            const removido = this.removerIndiceInterno(
                indice
            );

            this.adicionarDetalhe(
                `Médico deixou de estar disponível e foi removido do Heap.`
            );

            this.finalizarHistorico(
                "Removido por indisponibilidade"
            );

            return true;
        }

        this.validarMedico(atualizado);

        this.elementos[indice] = atualizado;

        this.adicionarDetalhe(
            `Dados do médico ${id} foram atualizados.`
        );

        this.subir(indice);

        const novoIndice = this.buscarIndice(id);

        if (novoIndice !== -1) {
            this.descer(novoIndice);
        }

        this.adicionarDetalhe(
            `Prioridade reorganizada após a atualização.`
        );

        this.finalizarHistorico("Atualizado");

        return true;
    }


    // ==================================================
    // REMOÇÃO INTERNA
    // ==================================================

    removerIndiceInterno(indice) {

        if (indice < 0 || indice >= this.tamanho) {
            return null;
        }

        const removido = this.elementos[indice];

        const ultimo = this.elementos.pop();

        if (indice < this.tamanho) {

            this.elementos[indice] = ultimo;

            this.subir(indice);

            const indiceAtual =
                this.buscarIndice(ultimo.id);

            if (indiceAtual !== -1) {
                this.descer(indiceAtual);
            }
        }

        return { ...removido };
    }


    // ==================================================
    // REMOÇÃO POR IDENTIFICADOR
    // ==================================================

    removerPorId(id) {

        const indice = this.buscarIndice(id);

        if (indice === -1) {
            return null;
        }

        this.iniciarHistorico(
            "Remoção por identificador",
            id
        );

        const removido =
            this.removerIndiceInterno(indice);

        this.adicionarDetalhe(
            `Médico ${id} removido do Heap.`
        );

        this.finalizarHistorico("Removido");

        return removido;
    }


    // ==================================================
    // LISTAGEM
    // ==================================================

    listar() {

        return this.elementos.map(
            medico => ({ ...medico })
        );
    }

    listarPorPrioridade() {

        const copia = new HeapMedicos();

        for (const medico of this.elementos) {
            copia.inserir(medico);
        }

        const resultado = [];

        while (!copia.estaVazio()) {
            resultado.push(
                copia.removerProximo()
            );
        }

        return resultado;
    }


    // ==================================================
    // LIMPEZA
    // ==================================================

    limpar() {

        const quantidade = this.tamanho;

        this.iniciarHistorico(
            "Limpeza",
            "Todos os médicos"
        );

        this.elementos = [];

        this.adicionarDetalhe(
            `${quantidade} médico(s) removido(s) da estrutura.`
        );

        this.finalizarHistorico("Heap limpo");
    }
}

