
/*
 * SIGAE WEB
 * Estrutura de Dados: Heap Binário de Mínimo
 *
 * Utilização:
 * - Organizar pacientes por prioridade;
 * - Menor risco numérico primeiro;
 * - Chegada mais antiga em caso de empate;
 * - Menor identificador como último critério;
 * - Atualizar prioridade sem duplicar pacientes;
 * - Remover pacientes da fila;
 * - Registrar histórico das operações.
 */

// ======================================================
// FUNÇÕES AUXILIARES
// ======================================================

// Compara identificadores.
function compararIdentificadores(idA, idB) {
    const textoA = String(idA);
    const textoB = String(idB);

    const numeroA = Number(textoA);
    const numeroB = Number(textoB);

    if (
        textoA.trim() !== "" &&
        textoB.trim() !== "" &&
        Number.isFinite(numeroA) &&
        Number.isFinite(numeroB)
    ) {
        return numeroA - numeroB;
    }

    return textoA.localeCompare(textoB, "pt-BR", {
        numeric: true,
        sensitivity: "base"
    });
}

// Converte o horário de chegada.
function converterHorario(horario) {
    if (horario instanceof Date) {
        return horario.getTime();
    }

    if (typeof horario === "number") {
        return horario;
    }

    const convertido = new Date(horario).getTime();

    if (!Number.isFinite(convertido)) {
        throw new Error("Horário de chegada inválido.");
    }

    return convertido;
}

// Compara dois pacientes segundo as regras do SIGAE.
function compararPrioridadePacientes(pacienteA, pacienteB) {

    if (pacienteA.risco !== pacienteB.risco) {
        return pacienteA.risco - pacienteB.risco;
    }

    const chegadaA = converterHorario(pacienteA.chegada);
    const chegadaB = converterHorario(pacienteB.chegada);

    if (chegadaA !== chegadaB) {
        return chegadaA - chegadaB;
    }

    return compararIdentificadores(
        pacienteA.id,
        pacienteB.id
    );
}

// ======================================================
// CLASSE HEAP BINÁRIO
// ======================================================

class HeapBinario {

    constructor(comparador = compararPrioridadePacientes) {

        if (typeof comparador !== "function") {
            throw new Error("O comparador deve ser uma função.");
        }

        this.elementos = [];
        this.comparador = comparador;

        // Histórico das operações.
        this.historico = [];

        // Operação atualmente em execução.
        this.operacaoAtual = null;

        // Limite do histórico.
        this.limiteHistorico = 30;
    }

    // ==================================================
    // HISTÓRICO DE OPERAÇÕES
    // ==================================================

    iniciarOperacao(tipo, chave = null) {

        this.operacaoAtual = {
            tipo,
            chave,
            comparacoes: [],
            trocas: [],
            movimentos: [],
            detalhes: []
        };
    }

    finalizarOperacao(resultado, detalhes = "") {

        if (!this.operacaoAtual) {
            return;
        }

        const registro = {
            tipo: this.operacaoAtual.tipo,
            chave: this.operacaoAtual.chave,

            comparacoes: this.operacaoAtual.comparacoes,
            trocas: this.operacaoAtual.trocas,
            movimentos: this.operacaoAtual.movimentos,

            detalhes: [
                ...this.operacaoAtual.detalhes,
                detalhes
            ].filter(Boolean),

            resultado,
            data: new Date().toLocaleTimeString("pt-BR")
        };

        this.historico.unshift(registro);

        if (this.historico.length > this.limiteHistorico) {
            this.historico.pop();
        }

        this.operacaoAtual = null;
    }

    // Retorna uma cópia do histórico.
    obterHistorico() {

        return this.historico.map(registro => ({
            ...registro,
            comparacoes: registro.comparacoes.map(item => ({ ...item })),
            trocas: registro.trocas.map(item => ({ ...item })),
            movimentos: registro.movimentos.map(item => ({ ...item })),
            detalhes: [...registro.detalhes]
        }));
    }

    // Limpa o histórico.
    limparHistorico() {
        this.historico = [];
    }

    // Registra uma comparação entre dois pacientes.
    compararElementos(indiceA, indiceB) {

        const elementoA = this.elementos[indiceA];
        const elementoB = this.elementos[indiceB];

        const resultado = this.comparador(elementoA, elementoB);

        if (this.operacaoAtual) {

            this.operacaoAtual.comparacoes.push({
                idA: elementoA.id,
                idB: elementoB.id,
                indiceA,
                indiceB,
                resultado,
                vencedor: resultado < 0
                    ? elementoA.id
                    : resultado > 0
                        ? elementoB.id
                        : "Empate"
            });
        }

        return resultado;
    }

    // ==================================================
    // PROPRIEDADES E ÍNDICES
    // ==================================================

    get tamanho() {
        return this.elementos.length;
    }

    estaVazio() {
        return this.elementos.length === 0;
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
    // TROCA DE ELEMENTOS
    // ==================================================

    trocar(indiceA, indiceB) {

        const idA = this.elementos[indiceA].id;
        const idB = this.elementos[indiceB].id;

        const temporario = this.elementos[indiceA];

        this.elementos[indiceA] = this.elementos[indiceB];
        this.elementos[indiceB] = temporario;

        if (this.operacaoAtual) {

            this.operacaoAtual.trocas.push({
                indiceA,
                indiceB,
                idA,
                idB
            });
        }
    }

    // ==================================================
    // VALIDAÇÃO
    // ==================================================

    validarElemento(elemento) {

        if (elemento === null || typeof elemento !== "object") {
            throw new Error("O paciente deve ser um objeto válido.");
        }

        if (
            elemento.id === undefined ||
            elemento.id === null ||
            String(elemento.id).trim() === ""
        ) {
            throw new Error("O paciente precisa possuir um identificador.");
        }

        if (
            !Number.isInteger(elemento.risco) ||
            elemento.risco < 1 ||
            elemento.risco > 5
        ) {
            throw new Error("O risco deve ser um número inteiro entre 1 e 5.");
        }

        if (elemento.chegada === undefined || elemento.chegada === null) {
            throw new Error("O paciente precisa possuir horário de chegada.");
        }

        converterHorario(elemento.chegada);
    }

    // ==================================================
    // BUSCA INTERNA
    // ==================================================

    localizarIndice(id) {

        for (let i = 0; i < this.tamanho; i++) {

            if (String(this.elementos[i].id) === String(id)) {
                return i;
            }
        }

        return -1;
    }

    // Busca pública com registro no histórico.
    buscarIndice(id) {

        this.iniciarOperacao("Busca", id);

        const indice = this.localizarIndice(id);

        this.finalizarOperacao(
            indice !== -1
                ? "Encontrado"
                : "Não encontrado",
            indice !== -1
                ? `Paciente encontrado na posição ${indice}.`
                : "Paciente não encontrado no Heap."
        );

        return indice;
    }

    contem(id) {
        return this.buscarIndice(id) !== -1;
    }

    // ==================================================
    // OPERAÇÃO DE SUBIDA (SIFT-UP)
    // ==================================================

    subir(indice) {

        const indiceInicial = indice;

        while (indice > 0) {

            const pai = this.indicePai(indice);

            const comparacao = this.compararElementos(
                indice,
                pai
            );

            if (comparacao >= 0) {
                break;
            }

            if (this.operacaoAtual) {

                this.operacaoAtual.movimentos.push({
                    tipo: "Subida",
                    elemento: this.elementos[indice].id,
                    de: indice,
                    para: pai
                });
            }

            this.trocar(indice, pai);

            indice = pai;
        }

        if (this.operacaoAtual) {

            this.operacaoAtual.detalhes.push(
                indiceInicial === indice
                    ? "O elemento permaneceu na posição original."
                    : `O elemento subiu da posição ${indiceInicial} para ${indice}.`
            );
        }
    }

    // ==================================================
    // OPERAÇÃO DE DESCIDA (SIFT-DOWN)
    // ==================================================

    descer(indice) {

        const indiceInicial = indice;

        while (true) {

            let menor = indice;

            const esquerdo = this.indiceFilhoEsquerdo(indice);
            const direito = this.indiceFilhoDireito(indice);

            if (esquerdo < this.tamanho) {

                if (
                    this.compararElementos(esquerdo, menor) < 0
                ) {
                    menor = esquerdo;
                }
            }

            if (direito < this.tamanho) {

                if (
                    this.compararElementos(direito, menor) < 0
                ) {
                    menor = direito;
                }
            }

            if (menor === indice) {
                break;
            }

            if (this.operacaoAtual) {

                this.operacaoAtual.movimentos.push({
                    tipo: "Descida",
                    elemento: this.elementos[indice].id,
                    de: indice,
                    para: menor
                });
            }

            this.trocar(indice, menor);

            indice = menor;
        }

        if (this.operacaoAtual) {

            this.operacaoAtual.detalhes.push(
                indiceInicial === indice
                    ? "O elemento permaneceu na posição original."
                    : `O elemento desceu da posição ${indiceInicial} para ${indice}.`
            );
        }
    }

    // ==================================================
    // INSERÇÃO
    // ==================================================

    inserir(elemento) {

        this.validarElemento(elemento);

        this.iniciarOperacao("Inserção", elemento.id);

        if (this.localizarIndice(elemento.id) !== -1) {

            this.finalizarOperacao(
                "Não inserido",
                "O paciente já existe no Heap."
            );

            return false;
        }

        this.elementos.push(elemento);

        const indiceInserido = this.tamanho - 1;

        this.subir(indiceInserido);

        this.finalizarOperacao(
            "Inserido",
            `Paciente inserido na posição ${indiceInserido} e reorganizado conforme sua prioridade.`
        );

        return true;
    }

    // ==================================================
    // CONSULTA DO PRIORITÁRIO
    // ==================================================

    consultarPrioritario() {

        this.iniciarOperacao("Consulta do prioritário");

        if (this.estaVazio()) {

            this.finalizarOperacao(
                "Heap vazio",
                "Não existe paciente para consultar."
            );

            return null;
        }

        const prioritario = this.elementos[0];

        this.finalizarOperacao(
            "Encontrado",
            `Paciente ${prioritario.id} é o primeiro da fila.`
        );

        return prioritario;
    }

    // ==================================================
    // REMOÇÃO DO PRIORITÁRIO
    // ==================================================

    removerPrioritario() {

        this.iniciarOperacao("Remoção do prioritário");

        if (this.estaVazio()) {

            this.finalizarOperacao(
                "Heap vazio",
                "Não existe paciente para remover."
            );

            return null;
        }

        const prioritario = this.elementos[0];

        const ultimo = this.elementos.pop();

        if (!this.estaVazio()) {

            this.elementos[0] = ultimo;

            this.operacaoAtual.detalhes.push(
                `O último elemento (${ultimo.id}) foi colocado na raiz.`
            );

            this.descer(0);
        }

        this.finalizarOperacao(
            "Removido",
            `Paciente ${prioritario.id} removido da fila.`
        );

        return prioritario;
    }

    // ==================================================
    // ATUALIZAÇÃO
    // ==================================================

    atualizar(id, novosDados) {

        this.iniciarOperacao("Atualização", id);

        const indice = this.localizarIndice(id);

        if (indice === -1) {

            this.finalizarOperacao(
                "Não encontrado",
                "Não foi possível atualizar: paciente inexistente."
            );

            return false;
        }

        const pacienteAtualizado = {
            ...this.elementos[indice],
            ...novosDados,
            id: this.elementos[indice].id
        };

        this.validarElemento(pacienteAtualizado);

        this.elementos[indice] = pacienteAtualizado;

        this.operacaoAtual.detalhes.push(
            "Dados do paciente atualizados."
        );

        this.subir(indice);

        const novoIndice = this.localizarIndice(id);

        if (novoIndice !== -1) {
            this.descer(novoIndice);
        }

        this.finalizarOperacao(
            "Atualizado",
            `Paciente ${id} atualizado e Heap reorganizado.`
        );

        return true;
    }

    // ==================================================
    // REMOÇÃO POR IDENTIFICADOR
    // ==================================================

    removerPorId(id) {

        this.iniciarOperacao("Remoção por identificador", id);

        const indice = this.localizarIndice(id);

        if (indice === -1) {

            this.finalizarOperacao(
                "Não encontrado",
                "Paciente inexistente no Heap."
            );

            return null;
        }

        const removido = this.elementos[indice];

        const ultimo = this.elementos.pop();

        if (indice < this.tamanho) {

            this.elementos[indice] = ultimo;

            this.operacaoAtual.detalhes.push(
                `Paciente ${ultimo.id} ocupou a posição ${indice}.`
            );

            this.subir(indice);

            const indiceSubstituto = this.localizarIndice(ultimo.id);

            if (indiceSubstituto !== -1) {
                this.descer(indiceSubstituto);
            }
        }

        this.finalizarOperacao(
            "Removido",
            `Paciente ${removido.id} removido da posição ${indice}.`
        );

        return removido;
    }

    // ==================================================
    // LISTAGEM
    // ==================================================

    listar() {
        return this.elementos.slice();
    }

    // Retorna os elementos ordenados sem modificar o Heap original.
    listarPorPrioridade() {

        const copia = new HeapBinario(this.comparador);

        for (const elemento of this.elementos) {
            copia.inserir(elemento);
        }

        const resultado = [];

        while (!copia.estaVazio()) {
            resultado.push(copia.removerPrioritario());
        }

        return resultado;
    }

    // ==================================================
    // LIMPEZA
    // ==================================================

    limpar() {

        this.iniciarOperacao("Limpeza");

        const quantidade = this.tamanho;

        this.elementos = [];

        this.finalizarOperacao(
            "Limpo",
            `${quantidade} paciente(s) removido(s) do Heap.`
        );
    }
}
