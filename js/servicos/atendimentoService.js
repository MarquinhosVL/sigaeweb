
/*
 * SIGAE WEB
 * Serviço de gerenciamento de atendimentos
 */

class AtendimentoService {
    constructor(
        pacienteService,
        medicoService,
        filaService,
        tabelaAtendimentos
    ) {
        this.pacienteService = pacienteService;
        this.medicoService = medicoService;
        this.filaService = filaService;
        this.tabelaAtendimentos = tabelaAtendimentos;

        this.contadorIds = 0;
        this.contadorAtribuicoes = 0;

        // Histórico das operações que podem ser desfeitas.
        this.historicoOperacoes = [];
    }

    gerarId() {
        this.contadorIds++;

        return "A" + String(this.contadorIds).padStart(3, "0");
    }

    // Guarda os dados anteriores do médico.
    capturarEstadoMedico(medico) {
        return {
            status: medico.status,
            consultasConcluidas: medico.consultasConcluidas,
            ordemUltimaAtribuicao: medico.ordemUltimaAtribuicao,
            ultimaAtribuicao: medico.ultimaAtribuicao
        };
    }

    // Restaura o médico e sua posição nas estruturas.
    restaurarMedico(medico, estado) {
        this.medicoService.heapDisponibilidade.removerPorId(
            medico.id
        );

        medico.status = estado.status;
        medico.consultasConcluidas = estado.consultasConcluidas;
        medico.ordemUltimaAtribuicao = estado.ordemUltimaAtribuicao;
        medico.ultimaAtribuicao = estado.ultimaAtribuicao;

        this.medicoService.tabelaMedicos.atualizar(
            medico.id,
            medico
        );

        if (medico.status === "Disponível") {
            this.medicoService.heapDisponibilidade.inserir(medico);
        }
    }

    iniciarProximoAtendimento() {
        const paciente = this.filaService.consultarProximo();

        if (!paciente) {
            return {
                sucesso: false,
                mensagem: "Não existem pacientes aguardando."
            };
        }

        const medico = this.medicoService.consultarProximoDisponivel();

        if (!medico) {
            return {
                sucesso: false,
                mensagem: "Não existem médicos disponíveis."
            };
        }

        const pacienteCompleto =
            this.pacienteService.buscarPorId(paciente.id);

        const medicoCompleto =
            this.medicoService.buscarPorId(medico.id);

        if (!pacienteCompleto || !medicoCompleto) {
            throw new Error(
                "Não foi possível localizar os dados do paciente ou médico."
            );
        }

        if (
            pacienteCompleto.status !== "Aguardando" ||
            medicoCompleto.status !== "Disponível"
        ) {
            throw new Error(
                "Os dados de disponibilidade estão inconsistentes."
            );
        }

        // Guarda os estados anteriores.
        const estadoMedicoAnterior =
            this.capturarEstadoMedico(medicoCompleto);

        const contadorAtribuicoesAnterior =
            this.contadorAtribuicoes;

        const idAtendimento = this.gerarId();
        const novaOrdem = this.contadorAtribuicoes + 1;

        const atendimento = new Atendimento(
            idAtendimento,
            pacienteCompleto.id,
            medicoCompleto.id
        );

        this.pacienteService.alterarStatus(
            pacienteCompleto.id,
            "Em atendimento"
        );

        this.medicoService.heapDisponibilidade.removerPorId(
            medicoCompleto.id
        );

        medicoCompleto.registrarAtribuicao(novaOrdem);

        this.medicoService.tabelaMedicos.atualizar(
            medicoCompleto.id,
            medicoCompleto
        );

        const inserido = this.tabelaAtendimentos.inserir(
            atendimento.id,
            atendimento
        );

        if (!inserido) {
            throw new Error(
                "Não foi possível registrar o atendimento."
            );
        }

        this.contadorAtribuicoes = novaOrdem;

        // Registra a operação para permitir desfazer.
        this.historicoOperacoes.push({
            tipo: "iniciar",
            atendimentoId: atendimento.id,
            pacienteId: pacienteCompleto.id,
            medicoId: medicoCompleto.id,
            estadoMedicoAnterior,
            contadorAtribuicoesAnterior
        });

        return {
            sucesso: true,
            mensagem: "Atendimento iniciado com sucesso.",
            atendimento: atendimento,
            paciente: pacienteCompleto,
            medico: medicoCompleto
        };
    }

    buscarPorId(id) {
        return this.tabelaAtendimentos.buscar(id);
    }

    concluirAtendimento(id) {
        const atendimento = this.buscarPorId(id);

        if (!atendimento) {
            throw new Error("Atendimento não encontrado.");
        }

        if (atendimento.status !== "Em atendimento") {
            throw new Error(
                "Este atendimento não está em andamento."
            );
        }

        const paciente = this.pacienteService.buscarPorId(
            atendimento.pacienteId
        );

        const medico = this.medicoService.buscarPorId(
            atendimento.medicoId
        );

        if (!paciente || !medico) {
            throw new Error(
                "Paciente ou médico vinculado não encontrado."
            );
        }

        // Guarda os estados anteriores.
        const estadoMedicoAnterior =
            this.capturarEstadoMedico(medico);

        const estadoAtendimentoAnterior = {
            status: atendimento.status,
            fim: atendimento.fim
        };

        this.historicoOperacoes.push({
            tipo: "concluir",
            atendimentoId: atendimento.id,
            pacienteId: paciente.id,
            medicoId: medico.id,
            estadoMedicoAnterior,
            estadoAtendimentoAnterior
        });

        atendimento.concluir();

        this.pacienteService.alterarStatus(
            paciente.id,
            "Concluído"
        );

        medico.concluirConsulta();

        this.medicoService.tabelaMedicos.atualizar(
            medico.id,
            medico
        );

        this.medicoService.heapDisponibilidade.inserir(medico);

        this.tabelaAtendimentos.atualizar(
            atendimento.id,
            atendimento
        );

        return atendimento;
    }

    cancelarAtendimento(id) {
        const atendimento = this.buscarPorId(id);

        if (!atendimento) {
            throw new Error("Atendimento não encontrado.");
        }

        if (atendimento.status !== "Em atendimento") {
            throw new Error(
                "Este atendimento não está em andamento."
            );
        }

        const paciente = this.pacienteService.buscarPorId(
            atendimento.pacienteId
        );

        const medico = this.medicoService.buscarPorId(
            atendimento.medicoId
        );

        if (!paciente || !medico) {
            throw new Error(
                "Paciente ou médico vinculado não encontrado."
            );
        }

        // Guarda os estados anteriores.
        const estadoMedicoAnterior =
            this.capturarEstadoMedico(medico);

        const estadoAtendimentoAnterior = {
            status: atendimento.status,
            fim: atendimento.fim
        };

        this.historicoOperacoes.push({
            tipo: "cancelar",
            atendimentoId: atendimento.id,
            pacienteId: paciente.id,
            medicoId: medico.id,
            estadoMedicoAnterior,
            estadoAtendimentoAnterior
        });

        atendimento.cancelar();

        this.pacienteService.alterarStatus(
            paciente.id,
            "Cancelado"
        );

        medico.liberarAposCancelamento();

        this.medicoService.tabelaMedicos.atualizar(
            medico.id,
            medico
        );

        this.medicoService.heapDisponibilidade.inserir(medico);

        this.tabelaAtendimentos.atualizar(
            atendimento.id,
            atendimento
        );

        return atendimento;
    }

    // Desfaz a última operação registrada.
    desfazerUltimaOperacao() {
        if (this.historicoOperacoes.length === 0) {
            return {
                sucesso: false,
                mensagem: "Não existem operações para desfazer."
            };
        }

        const operacao =
            this.historicoOperacoes[
                this.historicoOperacoes.length - 1
            ];

        const paciente = this.pacienteService.buscarPorId(
            operacao.pacienteId
        );

        const medico = this.medicoService.buscarPorId(
            operacao.medicoId
        );

        const atendimento = this.buscarPorId(
            operacao.atendimentoId
        );

        if (!paciente || !medico) {
            throw new Error(
                "Não foi possível localizar o paciente ou médico."
            );
        }

        if (operacao.tipo === "iniciar") {
            // Paciente volta para a fila de espera.
            this.pacienteService.alterarStatus(
                paciente.id,
                "Aguardando"
            );

            // Médico retorna ao estado anterior.
            this.restaurarMedico(
                medico,
                operacao.estadoMedicoAnterior
            );

            // Remove o atendimento que acabou de ser criado.
            this.tabelaAtendimentos.remover(
                operacao.atendimentoId
            );

            this.contadorAtribuicoes =
                operacao.contadorAtribuicoesAnterior;
        }

        else if (
            operacao.tipo === "concluir" ||
            operacao.tipo === "cancelar"
        ) {
            if (!atendimento) {
                throw new Error("Atendimento não encontrado.");
            }

            // Paciente volta para Em atendimento.
            this.pacienteService.alterarStatus(
                paciente.id,
                "Em atendimento"
            );

            // Médico volta ao estado anterior.
            this.restaurarMedico(
                medico,
                operacao.estadoMedicoAnterior
            );

            // Atendimento volta ao estado anterior.
            atendimento.status =
                operacao.estadoAtendimentoAnterior.status;

            atendimento.fim =
                operacao.estadoAtendimentoAnterior.fim;

            this.tabelaAtendimentos.atualizar(
                atendimento.id,
                atendimento
            );
        }

        this.historicoOperacoes.pop();

        return {
            sucesso: true,
            mensagem: "Última operação desfeita com sucesso.",
            operacao: operacao.tipo
        };
    }

    listarTodos() {
        return this.tabelaAtendimentos.listar();
    }

    quantidade() {
        return this.tabelaAtendimentos.tamanho;
    }
}

