
/*
 * SIGAE WEB
 * Serviço de gerenciamento de pacientes
 */

class PacienteService {
    constructor(tabelaPacientes, arvoreCronologica, filaPrioridade) {
        this.tabelaPacientes = tabelaPacientes;
        this.arvoreCronologica = arvoreCronologica;
        this.filaPrioridade = filaPrioridade;

        this.contadorIds = 0;
    }

    gerarId() {
        this.contadorIds++;

        return "P" + String(this.contadorIds).padStart(3, "0");
    }

    // Chave composta: horário de chegada + identificador.
    // Assim, chegadas no mesmo instante também possuem ordem definida.
    gerarChaveCronologica(paciente) {
        return paciente.chegada + "|" + paciente.id;
    }

    sincronizarArvore(paciente) {
        const chave = this.gerarChaveCronologica(paciente);

        this.arvoreCronologica.remover(chave);

        const inserido = this.arvoreCronologica.inserir(
            chave,
            paciente
        );

        if (!inserido) {
            throw new Error(
                "Não foi possível atualizar a ordem cronológica do paciente."
            );
        }
    }

    cadastrar(nome, risco, chegada = new Date()) {
        const id = this.gerarId();

        const paciente = new Paciente(
            id,
            nome,
            chegada,
            risco
        );

        const chaveCronologica = this.gerarChaveCronologica(paciente);

        // Primeiro registra na Tabela Hash.
        if (!this.tabelaPacientes.inserir(id, paciente)) {
            throw new Error("Não foi possível cadastrar o paciente.");
        }

        try {
            // Depois registra na Árvore AVL.
            if (
                !this.arvoreCronologica.inserir(
                    chaveCronologica,
                    paciente
                )
            ) {
                throw new Error(
                    "Não foi possível registrar a chegada do paciente."
                );
            }

            // Por fim, coloca o paciente na fila de prioridade.
            if (!this.filaPrioridade.inserir(paciente)) {
                throw new Error(
                    "Não foi possível inserir o paciente na fila."
                );
            }

            return paciente;

        } catch (erro) {
            // Desfaz os registros para evitar inconsistências.
            this.tabelaPacientes.remover(id);
            this.arvoreCronologica.remover(chaveCronologica);
            this.filaPrioridade.removerPorId(id);

            throw erro;
        }
    }

    buscarPorId(id) {
        return this.tabelaPacientes.buscar(id);
    }

    reclassificar(id, novoRisco) {
        const paciente = this.buscarPorId(id);

        if (!paciente) {
            throw new Error("Paciente não encontrado.");
        }

        // O próprio modelo valida o risco e o status.
        paciente.reclassificar(novoRisco);

        // Atualiza a prioridade na fila sem duplicar o paciente.
        if (
            !this.filaPrioridade.atualizar(id, {
                risco: paciente.risco
            })
        ) {
            throw new Error(
                "Não foi possível atualizar a prioridade na fila."
            );
        }

        this.tabelaPacientes.atualizar(id, paciente);
        this.sincronizarArvore(paciente);

        return paciente;
    }

    alterarStatus(id, novoStatus) {
        const paciente = this.buscarPorId(id);

        if (!paciente) {
            throw new Error("Paciente não encontrado.");
        }

        paciente.alterarStatus(novoStatus);

        if (novoStatus === "Aguardando") {
            if (!this.filaPrioridade.contem(id)) {
                this.filaPrioridade.inserir(paciente);
            }
        } else {
            this.filaPrioridade.removerPorId(id);
        }

        this.tabelaPacientes.atualizar(id, paciente);
        this.sincronizarArvore(paciente);

        return paciente;
    }

    listarCronologicamente() {
        return this.arvoreCronologica
            .emOrdem()
            .map(item => item.valor);
    }

    listarPorPrioridade() {
        return this.filaPrioridade.listarPorPrioridade();
    }

    listarTodos() {
        return this.tabelaPacientes.listar();
    }

    quantidade() {
        return this.tabelaPacientes.tamanho;
    }
}
