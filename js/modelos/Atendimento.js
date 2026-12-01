
/*
 * SIGAE WEB
 * Modelo de Atendimento
 */

class Atendimento {
    constructor(id, pacienteId, medicoId) {
        if (id === undefined || id === null || String(id).trim() === "") {
            throw new Error("O atendimento precisa de um identificador.");
        }

        if (
            pacienteId === undefined ||
            pacienteId === null ||
            String(pacienteId).trim() === ""
        ) {
            throw new Error("O atendimento precisa de um paciente.");
        }

        if (
            medicoId === undefined ||
            medicoId === null ||
            String(medicoId).trim() === ""
        ) {
            throw new Error("O atendimento precisa de um médico.");
        }

        this.id = String(id);
        this.pacienteId = String(pacienteId);
        this.medicoId = String(medicoId);

        this.inicio = new Date().toISOString();
        this.fim = null;
        this.status = "Em atendimento";
    }

    concluir() {
        if (this.status !== "Em atendimento") {
            throw new Error(
                "Somente atendimentos em andamento podem ser concluídos."
            );
        }

        this.fim = new Date().toISOString();
        this.status = "Concluído";
    }

    cancelar() {
        if (this.status !== "Em atendimento") {
            throw new Error(
                "Somente atendimentos em andamento podem ser cancelados."
            );
        }

        this.fim = new Date().toISOString();
        this.status = "Cancelado";
    }
}
