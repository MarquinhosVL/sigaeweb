
/*
 * SIGAE WEB
 * Modelo de Paciente
 */

class Paciente {
    constructor(id, nome, chegada, risco) {
        if (id === undefined || id === null || String(id).trim() === "") {
            throw new Error("O paciente precisa de um identificador.");
        }

        if (typeof nome !== "string" || nome.trim() === "") {
            throw new Error("O nome do paciente é obrigatório.");
        }

        if (!Number.isInteger(risco) || risco < 1 || risco > 5) {
            throw new Error("A classificação de risco deve ser de 1 a 5.");
        }

        const dataChegada = new Date(chegada);

        if (Number.isNaN(dataChegada.getTime())) {
            throw new Error("O horário de chegada é inválido.");
        }

        this.id = String(id);
        this.nome = nome.trim();
        this.chegada = dataChegada.toISOString();
        this.risco = risco;
        this.status = "Aguardando";
    }

    reclassificar(novoRisco) {
        if (
            !Number.isInteger(novoRisco) ||
            novoRisco < 1 ||
            novoRisco > 5
        ) {
            throw new Error("A classificação de risco deve ser de 1 a 5.");
        }

        if (this.status !== "Aguardando") {
            throw new Error(
                "Somente pacientes aguardando podem ser reclassificados."
            );
        }

        this.risco = novoRisco;
    }

    alterarStatus(novoStatus) {
        const statusValidos = [
            "Aguardando",
            "Em atendimento",
            "Concluído",
            "Cancelado"
        ];

        if (!statusValidos.includes(novoStatus)) {
            throw new Error("Status de paciente inválido.");
        }

        this.status = novoStatus;
    }
}
