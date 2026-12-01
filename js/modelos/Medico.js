
/*
 * SIGAE WEB
 * Modelo de Médico
 */

class Medico {
    constructor(id, nome, registro) {
        if (id === undefined || id === null || String(id).trim() === "") {
            throw new Error("O médico precisa de um identificador.");
        }

        if (typeof nome !== "string" || nome.trim() === "") {
            throw new Error("O nome do médico é obrigatório.");
        }

        if (
            typeof registro !== "string" ||
            registro.trim() === ""
        ) {
            throw new Error("O registro profissional é obrigatório.");
        }

        this.id = String(id);
        this.nome = nome.trim();
        this.registro = registro.trim();

        this.status = "Disponível";
        this.consultasConcluidas = 0;

        // Zero representa que o médico ainda não recebeu atribuições.
        this.ordemUltimaAtribuicao = 0;
        this.ultimaAtribuicao = null;
    }

    alterarStatus(novoStatus) {
        const statusValidos = [
            "Disponível",
            "Em atendimento",
            "Indisponível"
        ];

        if (!statusValidos.includes(novoStatus)) {
            throw new Error("Status de médico inválido.");
        }

        // Não permite liberar um médico que ainda está atendendo.
        if (
            this.status === "Em atendimento" &&
            novoStatus === "Disponível"
        ) {
            throw new Error(
                "O médico ainda possui um atendimento em andamento."
            );
        }

        this.status = novoStatus;
    }

    registrarAtribuicao(ordem) {
        if (this.status !== "Disponível") {
            throw new Error(
                "Somente médicos disponíveis podem receber atribuições."
            );
        }

        if (!Number.isInteger(ordem) || ordem < 1) {
            throw new Error("A ordem de atribuição é inválida.");
        }

        this.ordemUltimaAtribuicao = ordem;
        this.ultimaAtribuicao = new Date().toISOString();
        this.status = "Em atendimento";
    }

    concluirConsulta() {
        if (this.status !== "Em atendimento") {
            throw new Error(
                "O médico não possui atendimento em andamento."
            );
        }

        this.consultasConcluidas++;
        this.status = "Disponível";
    }


    liberarAposCancelamento() {
        if (this.status !== "Em atendimento") {
            throw new Error(
                "O médico não possui atendimento em andamento."
            );
        }

        this.status = "Disponível";
    }

}
