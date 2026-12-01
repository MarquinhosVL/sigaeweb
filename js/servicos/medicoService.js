
/*
 * SIGAE WEB
 * Serviço de gerenciamento de médicos
 */

class MedicoService {
    constructor(tabelaMedicos, heapDisponibilidade) {
        this.tabelaMedicos = tabelaMedicos;
        this.heapDisponibilidade = heapDisponibilidade;

        this.contadorIds = 0;
    }

    gerarId() {
        this.contadorIds++;

        return "M" + String(this.contadorIds).padStart(3, "0");
    }

    cadastrar(nome, registro) {
        const id = this.gerarId();

        const medico = new Medico(
            id,
            nome,
            registro
        );

        if (!this.tabelaMedicos.inserir(id, medico)) {
            throw new Error("Não foi possível cadastrar o médico.");
        }

        try {
            if (!this.heapDisponibilidade.inserir(medico)) {
                throw new Error(
                    "Não foi possível inserir o médico no Heap."
                );
            }

            return medico;

        } catch (erro) {
            this.tabelaMedicos.remover(id);
            this.heapDisponibilidade.removerPorId(id);

            throw erro;
        }
    }

    buscarPorId(id) {
        return this.tabelaMedicos.buscar(id);
    }

    alterarDisponibilidade(id, novoStatus) {
        const medico = this.buscarPorId(id);

        if (!medico) {
            throw new Error("Médico não encontrado.");
        }

        if (
            novoStatus !== "Disponível" &&
            novoStatus !== "Indisponível"
        ) {
            throw new Error(
                "A alteração de disponibilidade deve ser para Disponível ou Indisponível."
            );
        }

        // Não permite modificar a disponibilidade durante atendimento.
        if (medico.status === "Em atendimento") {
            throw new Error(
                "Não é possível alterar a disponibilidade de um médico durante um atendimento."
            );
        }

        medico.alterarStatus(novoStatus);

        if (novoStatus === "Disponível") {
            if (!this.heapDisponibilidade.contem(id)) {
                this.heapDisponibilidade.inserir(medico);
            }
        } else {
            this.heapDisponibilidade.removerPorId(id);
        }

        this.tabelaMedicos.atualizar(id, medico);

        return medico;
    }

    consultarProximoDisponivel() {
        return this.heapDisponibilidade.consultarProximo();
    }

    listarTodos() {
        return this.tabelaMedicos.listar();
    }

    listarDisponiveisPorPrioridade() {
        return this.heapDisponibilidade.listarPorPrioridade();
    }

    quantidade() {
        return this.tabelaMedicos.tamanho;
    }
}
