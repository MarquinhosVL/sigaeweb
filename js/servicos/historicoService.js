
/*
 * SIGAE WEB
 * Serviço de consulta ao histórico
 */

class HistoricoService {
    constructor(
        pacienteService,
        medicoService,
        atendimentoService
    ) {
        this.pacienteService = pacienteService;
        this.medicoService = medicoService;
        this.atendimentoService = atendimentoService;
    }

    // Consulta um atendimento pelo seu identificador.
    buscarAtendimentoPorId(id) {
        const atendimento =
            this.atendimentoService.buscarPorId(id);

        if (!atendimento) {
            return null;
        }

        const paciente =
            this.pacienteService.buscarPorId(
                atendimento.pacienteId
            );

        const medico =
            this.medicoService.buscarPorId(
                atendimento.medicoId
            );

        return {
            atendimento: atendimento,
            paciente: paciente,
            medico: medico
        };
    }

    // Lista pacientes pela ordem cronológica de chegada.
    listarPacientesCronologicamente() {
        return this.pacienteService.listarCronologicamente();
    }

    // Lista somente os atendimentos concluídos.
    listarAtendimentosConcluidos() {
        const registros =
            this.atendimentoService.listarTodos();

        return registros
            .map(registro => registro.valor)
            .filter(atendimento =>
                atendimento.status === "Concluído"
            )
            .sort((a, b) =>
                a.inicio.localeCompare(b.inicio)
            );
    }

    // Apresenta a quantidade de consultas concluídas por médico.
    listarConsultasPorMedico() {
        const registros =
            this.medicoService.listarTodos();

        return registros
            .map(registro => {
                const medico = registro.valor;

                return {
                    id: medico.id,
                    nome: medico.nome,
                    consultasConcluidas:
                        medico.consultasConcluidas
                };
            })
            .sort((a, b) =>
                a.id.localeCompare(b.id)
            );
    }

    // Retorna a quantidade total de atendimentos registrados.
    quantidadeAtendimentos() {
        return this.atendimentoService.quantidade();
    }

    // Retorna a quantidade de atendimentos concluídos.
    quantidadeAtendimentosConcluidos() {
        return this.listarAtendimentosConcluidos().length;
    }
}
