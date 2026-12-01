
/*
 * SIGAE WEB
 * Serviço de persistência de dados com localStorage
 */

class ArmazenamentoService {
    constructor() {
        this.chave = "SIGAE_WEB_DADOS";
    }

    // Salva os dados das estruturas no navegador.
    salvar(app) {
        try {
            const dados = {
                versao: 1,

                pacientes: app.tabelaPacientes.listar()
                    .map(registro => registro.valor),

                medicos: app.tabelaMedicos.listar()
                    .map(registro => registro.valor),

                atendimentos: app.tabelaAtendimentos.listar()
                    .map(registro => registro.valor),

                contadorPacientes: app.pacienteService.contadorIds,
                contadorMedicos: app.medicoService.contadorIds,
                contadorAtendimentos: app.atendimentoService.contadorIds,
                contadorAtribuicoes: app.atendimentoService.contadorAtribuicoes
            };

            localStorage.setItem(
                this.chave,
                JSON.stringify(dados)
            );

            return true;

        } catch (erro) {
            throw new Error(
                "Não foi possível salvar os dados: " + erro.message
            );
        }
    }

    // Recupera os dados e reconstrói as estruturas.
    carregar(app) {
        const conteudo = localStorage.getItem(this.chave);

        if (!conteudo) {
            return false;
        }

        try {
            const dados = JSON.parse(conteudo);

            if (!dados || dados.versao !== 1) {
                throw new Error("Formato de dados incompatível.");
            }

            // Limpa as estruturas antes de reconstruí-las.
            app.tabelaPacientes.limpar();
            app.arvoreCronologica.limpar();
            app.filaPrioridade.limpar();

            app.tabelaMedicos.limpar();
            app.heapMedicos.limpar();

            app.tabelaAtendimentos.limpar();

            // Recupera os pacientes.
            (dados.pacientes || []).forEach(registro => {
                const paciente = Object.assign(
                    Object.create(Paciente.prototype),
                    registro
                );

                app.tabelaPacientes.inserir(
                    paciente.id,
                    paciente
                );

                const chaveCronologica =
                    paciente.chegada + "|" + paciente.id;

                app.arvoreCronologica.inserir(
                    chaveCronologica,
                    paciente
                );

                if (paciente.status === "Aguardando") {
                    app.filaPrioridade.inserir(paciente);
                }
            });

            // Recupera os médicos.
            (dados.medicos || []).forEach(registro => {
                const medico = Object.assign(
                    Object.create(Medico.prototype),
                    registro
                );

                app.tabelaMedicos.inserir(
                    medico.id,
                    medico
                );

                if (medico.status === "Disponível") {
                    app.heapMedicos.inserir(medico);
                }
            });

            // Recupera os atendimentos.
            (dados.atendimentos || []).forEach(registro => {
                const atendimento = Object.assign(
                    Object.create(Atendimento.prototype),
                    registro
                );

                app.tabelaAtendimentos.inserir(
                    atendimento.id,
                    atendimento
                );
            });

            // Recupera os contadores.
            app.pacienteService.contadorIds =
                dados.contadorPacientes || 0;

            app.medicoService.contadorIds =
                dados.contadorMedicos || 0;

            app.atendimentoService.contadorIds =
                dados.contadorAtendimentos || 0;

            app.atendimentoService.contadorAtribuicoes =
                dados.contadorAtribuicoes || 0;

            return true;

        } catch (erro) {
            throw new Error(
                "Não foi possível recuperar os dados: " + erro.message
            );
        }
    }

    // Apaga os dados salvos no navegador.
    limpar() {
        localStorage.removeItem(this.chave);
    }
}

