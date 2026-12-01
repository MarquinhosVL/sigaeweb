
/*
 * SIGAE WEB
 * Serviço de gerenciamento da fila de pacientes
 */

class FilaService {
    constructor(pacienteService) {
        this.pacienteService = pacienteService;
    }

    consultarProximo() {
        return this.pacienteService.filaPrioridade.consultarPrioritario();
    }

    listarPorPrioridade() {
        return this.pacienteService.listarPorPrioridade();
    }

    quantidadeAguardando() {
        return this.pacienteService.filaPrioridade.tamanho;
    }

    estaVazia() {
        return this.pacienteService.filaPrioridade.estaVazio();
    }
}
