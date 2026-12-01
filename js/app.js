
/*
 * SIGAE WEB
 * Funções da interface
 */

// ==========================================
// INICIALIZAÇÃO DAS ESTRUTURAS E SERVIÇOS
// ==========================================

var SIGAE_APP = {
    tabelaPacientes: new TabelaHash(),
    arvoreCronologica: new ArvoreAVL(),
    filaPrioridade: new HeapBinario(),

    tabelaMedicos: new TabelaHash(),
    heapMedicos: new HeapMedicos(),

    tabelaAtendimentos: new TabelaHash()
};

// Serviços
SIGAE_APP.pacienteService = new PacienteService(
    SIGAE_APP.tabelaPacientes,
    SIGAE_APP.arvoreCronologica,
    SIGAE_APP.filaPrioridade
);

SIGAE_APP.medicoService = new MedicoService(
    SIGAE_APP.tabelaMedicos,
    SIGAE_APP.heapMedicos
);

SIGAE_APP.filaService = new FilaService(
    SIGAE_APP.pacienteService
);

SIGAE_APP.atendimentoService = new AtendimentoService(
    SIGAE_APP.pacienteService,
    SIGAE_APP.medicoService,
    SIGAE_APP.filaService,
    SIGAE_APP.tabelaAtendimentos
);

SIGAE_APP.historicoService = new HistoricoService(
    SIGAE_APP.pacienteService,
    SIGAE_APP.medicoService,
    SIGAE_APP.atendimentoService
);

// Serviço de armazenamento
SIGAE_APP.armazenamentoService = new ArmazenamentoService();


// ==========================================
// DASHBOARD
// ==========================================

function atualizarDashboard() {
    const pacientes = SIGAE_APP.pacienteService.listarTodos();
    const medicos = SIGAE_APP.medicoService.listarTodos();
    const atendimentos = SIGAE_APP.atendimentoService.listarTodos();

    const status = {
        "Aguardando": 0,
        "Em atendimento": 0,
        "Concluído": 0,
        "Cancelado": 0
    };

    pacientes.forEach(registro => {
        const paciente = registro.valor;

        if (status[paciente.status] !== undefined) {
            status[paciente.status]++;
        }
    });

    const disponiveis = medicos.filter(
        registro => registro.valor.status === "Disponível"
    ).length;

    const ocupados = medicos.filter(
        registro => registro.valor.status === "Em atendimento"
    ).length;

    document.getElementById("total-pacientes").textContent =
        pacientes.length;

    document.getElementById("total-espera").textContent =
        status["Aguardando"];

    document.getElementById("total-medicos-disponiveis").textContent =
        disponiveis;

    document.getElementById("total-medicos-ocupados").textContent =
        ocupados;

    document.getElementById("total-atendimentos").textContent =
        status["Em atendimento"];

    document.getElementById("status-aguardando").textContent =
        status["Aguardando"];

    document.getElementById("status-em-atendimento").textContent =
        status["Em atendimento"];

    document.getElementById("status-concluidos").textContent =
        status["Concluído"];

    document.getElementById("status-cancelados").textContent =
        status["Cancelado"];

    document.getElementById("resumo-medicos").textContent =
        medicos.length;

    document.getElementById("resumo-atendimentos").textContent =
        atendimentos.length;

    document.getElementById("resumo-concluidos").textContent =
        status["Concluído"];
}


// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

// MODAL DE CONFIRMAÇÃO PERSONALIZADO

function confirmarAcao(configuracao) {
    return new Promise(resolve => {
        const modal = document.getElementById("modal-confirmacao");
        const titulo = document.getElementById("modal-titulo");
        const mensagem = document.getElementById("modal-mensagem");
        const icone = document.getElementById("modal-icone");

        const botaoVoltar = document.getElementById("modal-btn-voltar");
        const botaoConfirmar = document.getElementById("modal-btn-confirmar");

        titulo.textContent = configuracao.titulo || "Confirmar ação";
        mensagem.textContent = configuracao.mensagem || "Deseja continuar?";
        icone.textContent = configuracao.icone || "?";

        icone.className = "modal-icone";
        botaoConfirmar.className = "modal-btn modal-btn-confirmar";

        if (configuracao.tipo === "perigo") {
            icone.classList.add("perigo");
            botaoConfirmar.classList.add("perigo");
        }

        if (configuracao.tipo === "sucesso") {
            icone.classList.add("sucesso");
        }

        botaoConfirmar.textContent =
            configuracao.textoConfirmar || "Confirmar";

        botaoVoltar.textContent =
            configuracao.textoCancelar || "Voltar";

        modal.hidden = false;

        function finalizar(resultado) {
            modal.hidden = true;

            botaoConfirmar.removeEventListener("click", confirmar);
            botaoVoltar.removeEventListener("click", voltar);
            modal.removeEventListener("click", clicarFora);
            document.removeEventListener("keydown", pressionarTecla);

            resolve(resultado);
        }

        function confirmar() {
            finalizar(true);
        }

        function voltar() {
            finalizar(false);
        }

        function clicarFora(evento) {
            if (evento.target === modal) {
                voltar();
            }
        }

        function pressionarTecla(evento) {
            if (evento.key === "Escape") {
                voltar();
            }
        }

        botaoConfirmar.addEventListener("click", confirmar);
        botaoVoltar.addEventListener("click", voltar);
        modal.addEventListener("click", clicarFora);
        document.addEventListener("keydown", pressionarTecla);

        botaoVoltar.focus();
    });
}


// Formata a classificação de risco.
function nomeRisco(risco) {
    const classificacoes = {
        1: "Emergência",
        2: "Muito urgente",
        3: "Urgente",
        4: "Pouco urgente",
        5: "Não urgente"
    };

    return classificacoes[risco] || "Não definido";
}


// Formata a data de chegada.
function formatarChegada(data) {
    return new Date(data).toLocaleString("pt-BR");
}


// Cria elementos de texto sem interpretar HTML fornecido pelo usuário.
function criarTexto(tag, texto, classe) {
    const elemento = document.createElement(tag);
    elemento.textContent = texto;

    if (classe) {
        elemento.className = classe;
    }

    return elemento;
}


// ==========================================
// LISTA DE PACIENTES
// ==========================================

function atualizarListaPacientes() {
    const corpo = document.getElementById("lista-pacientes");

    const pacientes =
        SIGAE_APP.pacienteService.listarCronologicamente();

    corpo.replaceChildren();

    document.getElementById("contador-pacientes").textContent =
        pacientes.length +
        (pacientes.length === 1 ? " paciente" : " pacientes");

    if (pacientes.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Nenhum paciente cadastrado.",
            "empty-state"
        );

        celula.colSpan = 5;
        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    pacientes.forEach(paciente => {
        const linha = document.createElement("tr");

        linha.appendChild(criarTexto("td", paciente.id));
        linha.appendChild(criarTexto("td", paciente.nome));

        linha.appendChild(criarTexto(
            "td",
            formatarChegada(paciente.chegada)
        ));

        const risco = criarTexto(
            "td",
            paciente.risco + " - " + nomeRisco(paciente.risco),
            "risk-label risk-" + paciente.risco
        );

        linha.appendChild(risco);

        const classeStatus = {
            "Aguardando": "aguardando",
            "Em atendimento": "em-atendimento",
            "Concluído": "concluido",
            "Cancelado": "cancelado"
        };

        linha.appendChild(criarTexto(
            "td",
            paciente.status,
            "patient-status " + (classeStatus[paciente.status] || "")
        ));

        corpo.appendChild(linha);
    });
}


// ==========================================
// CONSULTA E RECLASSIFICAÇÃO DE PACIENTES
// ==========================================

function mostrarConsultaPaciente(paciente) {
    const resultado = document.getElementById(
        "resultado-consulta-paciente"
    );

    resultado.replaceChildren();

    if (!paciente) {
        resultado.appendChild(criarTexto(
            "p",
            "Paciente não encontrado.",
            "form-message error"
        ));

        return;
    }

    const painel = document.createElement("div");
    painel.className = "patient-result";

    painel.appendChild(criarTexto("strong", paciente.nome));
    painel.appendChild(criarTexto("p", "ID: " + paciente.id));

    painel.appendChild(criarTexto(
        "p",
        "Chegada: " + formatarChegada(paciente.chegada)
    ));

    painel.appendChild(criarTexto(
        "p",
        "Risco: " + paciente.risco + " - " + nomeRisco(paciente.risco)
    ));

    painel.appendChild(criarTexto(
        "p",
        "Status: " + paciente.status
    ));

    if (paciente.status === "Aguardando") {
        const rotulo = criarTexto(
            "label",
            "Nova classificação de risco"
        );

        const seletor = document.createElement("select");

        seletor.id = "nova-classificacao-risco";

        [
            ["1", "1 - Emergência"],
            ["2", "2 - Muito urgente"],
            ["3", "3 - Urgente"],
            ["4", "4 - Pouco urgente"],
            ["5", "5 - Não urgente"]
        ].forEach(opcao => {
            const elemento = document.createElement("option");

            elemento.value = opcao[0];
            elemento.textContent = opcao[1];

            seletor.appendChild(elemento);
        });

        seletor.value = String(paciente.risco);

        const botao = criarTexto(
            "button",
            "Atualizar classificação"
        );

        botao.type = "button";
        botao.className = "btn-primary";

        botao.addEventListener("click", () => {
            try {
                const novoRisco = Number(seletor.value);

                SIGAE_APP.pacienteService.reclassificar(
                    paciente.id,
                    novoRisco
                );

                SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

                mostrarConsultaPaciente(
                    SIGAE_APP.pacienteService.buscarPorId(paciente.id)
                );

                atualizarListaPacientes();
                atualizarDashboard();

            } catch (erro) {
                alert(erro.message);
            }
        });

        painel.appendChild(rotulo);
        painel.appendChild(seletor);
        painel.appendChild(botao);
    }

    resultado.appendChild(painel);
}


// ==========================================
// CADASTRO DE PACIENTES
// ==========================================

function configurarCadastroPaciente() {
    const formulario = document.getElementById("form-paciente");

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const nome = document.getElementById("paciente-nome")
            .value.trim();

        const risco = Number(
            document.getElementById("paciente-risco").value
        );

        const mensagem = document.getElementById("mensagem-paciente");

        try {
            if (!nome) {
                throw new Error("Informe o nome do paciente.");
            }

            if (!Number.isInteger(risco) || risco < 1 || risco > 5) {
                throw new Error("Selecione uma classificação válida.");
            }

            const paciente = SIGAE_APP.pacienteService.cadastrar(
                nome,
                risco
            );

            SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

            mensagem.textContent =
                "Paciente " + paciente.id + " cadastrado com sucesso.";

            mensagem.className = "form-message success";

            formulario.reset();

            atualizarListaPacientes();
            atualizarDashboard();

        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = "form-message error";
        }
    });
}


// ==========================================
// CONSULTA DE PACIENTES POR ID
// ==========================================

function configurarConsultaPaciente() {
    const formulario = document.getElementById(
        "form-consulta-paciente"
    );

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const id = document.getElementById(
            "consulta-paciente-id"
        ).value.trim().toUpperCase();

        const paciente = SIGAE_APP.pacienteService.buscarPorId(id);

        mostrarConsultaPaciente(paciente);
    });
}


// ==========================================
// NAVEGAÇÃO
// ==========================================

function configurarNavegacao() {
    const botoes = document.querySelectorAll(".nav-item");

    botoes.forEach(botao => {
        botao.addEventListener("click", () => {
            const pagina = botao.dataset.page;

            document.querySelectorAll(".nav-item").forEach(item => {
                item.classList.remove("active");
            });

            botao.classList.add("active");

            document.querySelectorAll(".page-section").forEach(secao => {
                secao.classList.remove("active");
            });

            document.getElementById("page-" + pagina)
                .classList.add("active");

            const nomes = {
                dashboard: "Dashboard",
                pacientes: "Pacientes",
                medicos: "Médicos",
                fila: "Fila de espera",
                atendimentos: "Atendimentos",
                historico: "Histórico"
            };

            document.getElementById("page-title").textContent =
                nomes[pagina];

            document.getElementById("page-breadcrumb").textContent =
                nomes[pagina];

            atualizarDashboard();

            if (pagina === "pacientes") {
                atualizarListaPacientes();
            }

            if (pagina === "medicos") {
                atualizarListaMedicos();
            }

            if (pagina === "fila") {
                atualizarListaFila();
            }

            if (pagina === "atendimentos") {
                atualizarListaAtendimentos();
            }

            if (pagina === "historico") {
                atualizarHistorico();
            }
        });
    });
}


// ==========================================
// MÓDULO DE MÉDICOS
// ==========================================

// Atualiza a tabela de médicos.
function atualizarListaMedicos() {
    const corpo = document.getElementById("lista-medicos");

    const medicos = SIGAE_APP.medicoService.listarTodos();

    corpo.replaceChildren();

    document.getElementById("contador-medicos").textContent =
        medicos.length +
        (medicos.length === 1 ? " médico" : " médicos");

    if (medicos.length === 0) {
        const linha = document.createElement("tr");
        const celula = criarTexto(
            "td",
            "Nenhum médico cadastrado.",
            "empty-state"
        );

        celula.colSpan = 6;
        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    medicos.forEach(registro => {
        const medico = registro.valor;
        const linha = document.createElement("tr");

        linha.appendChild(criarTexto("td", medico.id));
        linha.appendChild(criarTexto("td", medico.nome));
        linha.appendChild(criarTexto("td", medico.registro));

        linha.appendChild(
            criarTexto("td", medico.status)
        );

        linha.appendChild(
            criarTexto("td", String(medico.consultasConcluidas))
        );

        const celulaAcao = document.createElement("td");
        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "btn-primary";

        if (medico.status === "Disponível") {
            botao.textContent = "Indisponibilizar";
        } else if (medico.status === "Indisponível") {
            botao.textContent = "Disponibilizar";
        } else {
            botao.textContent = "Em atendimento";
            botao.disabled = true;
        }

        if (medico.status !== "Em atendimento") {
            botao.addEventListener("click", () => {
                alterarStatusMedico(medico.id);
            });
        }

        celulaAcao.appendChild(botao);
        linha.appendChild(celulaAcao);

        corpo.appendChild(linha);
    });
}


// Cadastra um médico.
function configurarCadastroMedico() {
    const formulario = document.getElementById("form-medico");

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const nome = document.getElementById("medico-nome")
            .value.trim();

        const registro = document.getElementById("medico-registro")
            .value.trim();

        const mensagem = document.getElementById("mensagem-medico");

        try {
            if (!nome) {
                throw new Error("Informe o nome do médico.");
            }

            if (!registro) {
                throw new Error("Informe o registro profissional fictício.");
            }

            const medico = SIGAE_APP.medicoService.cadastrar(
                nome,
                registro
            );

            SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

            mensagem.textContent =
                "Médico " + medico.id + " cadastrado com sucesso.";

            mensagem.className = "form-message success";

            formulario.reset();

            atualizarListaMedicos();
            atualizarDashboard();

        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = "form-message error";
        }
    });
}


// Consulta um médico pelo ID.
function configurarConsultaMedico() {
    const formulario = document.getElementById(
        "form-consulta-medico"
    );

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const id = document.getElementById(
            "consulta-medico-id"
        ).value.trim().toUpperCase();

        const resultado = document.getElementById(
            "resultado-consulta-medico"
        );

        resultado.replaceChildren();

        const medico = SIGAE_APP.medicoService.buscarPorId(id);

        if (!medico) {
            resultado.appendChild(criarTexto(
                "p",
                "Médico não encontrado.",
                "form-message error"
            ));

            return;
        }

        const painel = document.createElement("div");
        painel.className = "patient-result";

        painel.appendChild(
            criarTexto("strong", medico.nome)
        );

        painel.appendChild(
            criarTexto("p", "ID: " + medico.id)
        );

        painel.appendChild(
            criarTexto("p", "Registro: " + medico.registro)
        );

        painel.appendChild(
            criarTexto("p", "Status: " + medico.status)
        );

        painel.appendChild(
            criarTexto(
                "p",
                "Consultas concluídas: " + medico.consultasConcluidas
            )
        );

        resultado.appendChild(painel);
    });
}


// Altera a disponibilidade de um médico.
async function alterarStatusMedico(id) {
    const medico = SIGAE_APP.medicoService.buscarPorId(id);

    if (!medico) {
        alert("Médico não encontrado.");
        return;
    }

    if (medico.status === "Em atendimento") {
        alert("Não é possível alterar a disponibilidade de um médico em atendimento.");
        return;
    }

    const novoStatus =
        medico.status === "Disponível"
            ? "Indisponível"
            : "Disponível";

    const confirmar = await confirmarAcao({
        titulo: "Alterar disponibilidade",
        mensagem:
            "Deseja alterar a disponibilidade do médico " +
            medico.nome +
            " para " +
            novoStatus +
            "?",
        icone: "⚕",
        textoConfirmar: "Confirmar alteração",
        tipo: novoStatus === "Indisponível" ? "perigo" : "sucesso"
    });

    if (!confirmar) {
        return;
    }

    try {
        SIGAE_APP.medicoService.alterarDisponibilidade(
            id,
            novoStatus
        );

        SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

        atualizarListaMedicos();
        atualizarDashboard();

    } catch (erro) {
        alert(erro.message);
    }
}


// ==========================================
// MÓDULO DE FILA DE ESPERA
// ==========================================

// Atualiza a lista de pacientes aguardando.
function atualizarListaFila() {
    const corpo = document.getElementById("lista-fila");

    const pacientes =
        SIGAE_APP.pacienteService.listarPorPrioridade();

    corpo.replaceChildren();

    document.getElementById("contador-fila").textContent =
        pacientes.length +
        (pacientes.length === 1 ? " paciente" : " pacientes");

    const botaoChamar = document.getElementById(
        "btn-chamar-proximo"
    );

    botaoChamar.disabled = pacientes.length === 0;

    if (pacientes.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Não existem pacientes aguardando atendimento.",
            "empty-state"
        );

        celula.colSpan = 5;

        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    pacientes.forEach((paciente, indice) => {
        const linha = document.createElement("tr");

        linha.appendChild(
            criarTexto("td", String(indice + 1))
        );

        linha.appendChild(
            criarTexto("td", paciente.id)
        );

        linha.appendChild(
            criarTexto("td", paciente.nome)
        );

        linha.appendChild(
            criarTexto("td", formatarChegada(paciente.chegada))
        );

        const risco = criarTexto(
            "td",
            paciente.risco + " - " + nomeRisco(paciente.risco),
            "risk-label risk-" + paciente.risco
        );

        linha.appendChild(risco);

        corpo.appendChild(linha);
    });
}


// Configura o botão de chamada do próximo paciente.
function configurarChamadaFila() {
    const botao = document.getElementById(
        "btn-chamar-proximo"
    );

    botao.addEventListener("click", async () => {
        const pacientes =
            SIGAE_APP.pacienteService.listarPorPrioridade();

        if (pacientes.length === 0) {
            alert("Não existem pacientes aguardando atendimento.");

            atualizarListaFila();

            return;
        }

        const paciente = pacientes[0];

        const confirmar = await confirmarAcao({
            titulo: "Chamar próximo paciente",
            mensagem:
                "Deseja iniciar o atendimento deste paciente?\n\n" +
                "Paciente: " + paciente.nome + "\n" +
                "ID: " + paciente.id + "\n" +
                "Risco: " + paciente.risco + " - " +
                nomeRisco(paciente.risco),
            icone: "♙",
            textoConfirmar: "Chamar paciente",
            tipo: "sucesso"
        });

        if (!confirmar) {
            return;
        }

        try {
            const resultado =
                SIGAE_APP.atendimentoService.iniciarProximoAtendimento();

            const mensagem = document.getElementById(
                "mensagem-fila"
            );

            if (!resultado || !resultado.sucesso) {
                mensagem.textContent =
                    resultado && resultado.mensagem
                        ? resultado.mensagem
                        : "Não foi possível iniciar o atendimento.";

                mensagem.className = "form-message error";

                atualizarListaFila();
                atualizarDashboard();

                return;
            }

            SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

            mensagem.textContent =
                resultado.mensagem ||
                "Paciente chamado e atendimento iniciado com sucesso.";

            mensagem.className = "form-message success";

            atualizarListaFila();
            atualizarListaPacientes();
            atualizarListaMedicos();
            atualizarDashboard();

        } catch (erro) {
            const mensagem = document.getElementById(
                "mensagem-fila"
            );

            mensagem.textContent = erro.message;
            mensagem.className = "form-message error";

            console.error("Erro ao chamar paciente:", erro);
        }
    });
}


// ==========================================
// MÓDULO DE ATENDIMENTOS
// ==========================================

// Atualiza a tabela de atendimentos.
function atualizarListaAtendimentos() {
    const corpo = document.getElementById(
        "lista-atendimentos"
    );

    const registros =
        SIGAE_APP.atendimentoService.listarTodos();

    corpo.replaceChildren();

    document.getElementById(
        "contador-atendimentos"
    ).textContent =
        registros.length +
        (registros.length === 1
            ? " atendimento"
            : " atendimentos");

    if (registros.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Nenhum atendimento registrado.",
            "empty-state"
        );

        celula.colSpan = 7;

        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    registros.forEach(registro => {
        const atendimento = registro.valor;

        const paciente =
            SIGAE_APP.pacienteService.buscarPorId(
                atendimento.pacienteId
            );

        const medico =
            SIGAE_APP.medicoService.buscarPorId(
                atendimento.medicoId
            );

        const linha = document.createElement("tr");

        linha.appendChild(
            criarTexto("td", atendimento.id)
        );

        linha.appendChild(
            criarTexto(
                "td",
                paciente ? paciente.nome : "Não encontrado"
            )
        );

        linha.appendChild(
            criarTexto(
                "td",
                medico ? medico.nome : "Não encontrado"
            )
        );

        linha.appendChild(
            criarTexto(
                "td",
                formatarChegada(atendimento.inicio)
            )
        );

        linha.appendChild(
            criarTexto(
                "td",
                atendimento.fim
                    ? formatarChegada(atendimento.fim)
                    : "-"
            )
        );

        const classeStatus = {
            "Em atendimento": "em-atendimento",
            "Concluído": "concluido",
            "Cancelado": "cancelado"
        };

        linha.appendChild(
            criarTexto(
                "td",
                atendimento.status,
                "patient-status " +
                (classeStatus[atendimento.status] || "")
            )
        );

        const celulaAcoes = document.createElement("td");

        if (atendimento.status === "Em atendimento") {
            const botaoConcluir =
                document.createElement("button");

            botaoConcluir.type = "button";
            botaoConcluir.className = "btn-primary";
            botaoConcluir.textContent = "Concluir";

            botaoConcluir.addEventListener("click", () => {
                concluirAtendimentoInterface(atendimento.id);
            });

            const botaoCancelar =
                document.createElement("button");

            botaoCancelar.type = "button";
            botaoCancelar.className = "btn-secondary";
            botaoCancelar.textContent = "Cancelar";

            botaoCancelar.addEventListener("click", () => {
                cancelarAtendimentoInterface(atendimento.id);
            });

            celulaAcoes.appendChild(botaoConcluir);
            celulaAcoes.appendChild(botaoCancelar);

        } else {
            celulaAcoes.textContent = "-";
        }

        linha.appendChild(celulaAcoes);

        corpo.appendChild(linha);
    });
}


// Conclui um atendimento.
async function concluirAtendimentoInterface(id) {
    const confirmar = await confirmarAcao({
        titulo: "Concluir atendimento",
        mensagem:
            "Deseja realmente concluir este atendimento?\n\n" +
            "O atendimento será marcado como concluído e o médico ficará disponível novamente.",
        icone: "✓",
        textoConfirmar: "Concluir atendimento",
        tipo: "sucesso"
    });

    if (!confirmar) {
        return;
    }

    try {
        SIGAE_APP.atendimentoService.concluirAtendimento(id);

        SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

        mostrarMensagemAtendimento(
            "Atendimento " + id + " concluído com sucesso.",
            "success"
        );

        atualizarInterfaceAtendimentos();

    } catch (erro) {
        mostrarMensagemAtendimento(
            erro.message,
            "error"
        );

        console.error("Erro ao concluir atendimento:", erro);
    }
}


// Cancela um atendimento.
async function cancelarAtendimentoInterface(id) {
    const confirmar = await confirmarAcao({
        titulo: "Cancelar atendimento",
        mensagem:
            "Deseja realmente cancelar este atendimento?\n\n" +
            "O paciente será marcado como Cancelado e o médico será liberado novamente.\n\n" +
            "Esta operação poderá ser desfeita pela opção de desfazer.",
        icone: "!",
        textoConfirmar: "Confirmar cancelamento",
        tipo: "perigo"
    });

    if (!confirmar) {
        return;
    }

    try {
        SIGAE_APP.atendimentoService.cancelarAtendimento(id);

        SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

        mostrarMensagemAtendimento(
            "Atendimento " + id + " cancelado com sucesso.",
            "success"
        );

        atualizarInterfaceAtendimentos();

    } catch (erro) {
        mostrarMensagemAtendimento(
            erro.message,
            "error"
        );

        console.error("Erro ao cancelar atendimento:", erro);
    }
}


// Desfaz a última operação realizada.
function configurarDesfazerAtendimento() {
    const botao = document.getElementById(
        "btn-desfazer-atendimento"
    );

    botao.addEventListener("click", async () => {
        const confirmar = await confirmarAcao({
            titulo: "Desfazer última operação",
            mensagem:
                "Deseja realmente desfazer a última operação realizada no sistema?",
            icone: "↶",
            textoConfirmar: "Desfazer operação",
            tipo: "perigo"
        });

        if (!confirmar) {
            return;
        }

        try {
            const resultado =
                SIGAE_APP.atendimentoService.desfazerUltimaOperacao();

            if (!resultado.sucesso) {
                mostrarMensagemAtendimento(
                    resultado.mensagem,
                    "error"
                );

                return;
            }

            SIGAE_APP.armazenamentoService.salvar(SIGAE_APP);

            mostrarMensagemAtendimento(
                resultado.mensagem,
                "success"
            );

            atualizarInterfaceAtendimentos();

        } catch (erro) {
            mostrarMensagemAtendimento(
                erro.message,
                "error"
            );

            console.error("Erro ao desfazer operação:", erro);
        }
    });
}


// Exibe mensagens na tela.
function mostrarMensagemAtendimento(texto, tipo) {
    const mensagem = document.getElementById(
        "mensagem-atendimentos"
    );

    mensagem.textContent = texto;
    mensagem.className = "form-message " + tipo;
}


// Atualiza as telas que podem ter sido afetadas.
function atualizarInterfaceAtendimentos() {
    atualizarListaAtendimentos();
    atualizarListaFila();
    atualizarListaPacientes();
    atualizarListaMedicos();
    atualizarDashboard();
}


// ==========================================
// MÓDULO DE HISTÓRICO
// ==========================================

// Consulta um atendimento pelo ID.
function configurarConsultaHistorico() {
    const formulario = document.getElementById(
        "form-consulta-historico"
    );

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const id = document.getElementById(
            "historico-atendimento-id"
        ).value.trim().toUpperCase();

        const resultado = SIGAE_APP.historicoService
            .buscarAtendimentoPorId(id);

        mostrarResultadoHistorico(resultado);
    });
}


// Exibe os dados encontrados na consulta.
function mostrarResultadoHistorico(registro) {
    const resultado = document.getElementById(
        "resultado-historico"
    );

    resultado.replaceChildren();

    if (!registro) {
        resultado.appendChild(criarTexto(
            "p",
            "Atendimento não encontrado.",
            "form-message error"
        ));

        return;
    }

    const painel = document.createElement("div");
    painel.className = "patient-result";

    const atendimento = registro.atendimento;
    const paciente = registro.paciente;
    const medico = registro.medico;

    painel.appendChild(
        criarTexto("strong", "Atendimento " + atendimento.id)
    );

    painel.appendChild(
        criarTexto(
            "p",
            "Paciente: " +
            (paciente ? paciente.nome : "Não encontrado")
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "ID do paciente: " +
            (paciente ? paciente.id : "Não encontrado")
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "Médico: " +
            (medico ? medico.nome : "Não encontrado")
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "ID do médico: " +
            (medico ? medico.id : "Não encontrado")
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "Início: " + formatarChegada(atendimento.inicio)
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "Fim: " +
            (atendimento.fim
                ? formatarChegada(atendimento.fim)
                : "Ainda não finalizado")
        )
    );

    painel.appendChild(
        criarTexto(
            "p",
            "Status: " + atendimento.status
        )
    );

    resultado.appendChild(painel);
}


// Atualiza a listagem cronológica dos pacientes.
function atualizarHistoricoPacientes() {
    const corpo = document.getElementById(
        "lista-historico-pacientes"
    );

    const pacientes = SIGAE_APP.historicoService
        .listarPacientesCronologicamente();

    corpo.replaceChildren();

    document.getElementById(
        "contador-historico-pacientes"
    ).textContent =
        pacientes.length +
        (pacientes.length === 1 ? " paciente" : " pacientes");

    if (pacientes.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Nenhum paciente registrado.",
            "empty-state"
        );

        celula.colSpan = 5;

        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    pacientes.forEach(paciente => {
        const linha = document.createElement("tr");

        linha.appendChild(
            criarTexto("td", paciente.id)
        );

        linha.appendChild(
            criarTexto("td", paciente.nome)
        );

        linha.appendChild(
            criarTexto("td", formatarChegada(paciente.chegada))
        );

        linha.appendChild(
            criarTexto(
                "td",
                paciente.risco + " - " + nomeRisco(paciente.risco),
                "risk-label risk-" + paciente.risco
            )
        );

        linha.appendChild(
            criarTexto("td", paciente.status)
        );

        corpo.appendChild(linha);
    });
}


// Atualiza a listagem de atendimentos concluídos.
function atualizarHistoricoConcluidos() {
    const corpo = document.getElementById(
        "lista-historico-concluidos"
    );

    const atendimentos = SIGAE_APP.historicoService
        .listarAtendimentosConcluidos();

    corpo.replaceChildren();

    document.getElementById(
        "contador-historico-concluidos"
    ).textContent =
        atendimentos.length +
        (atendimentos.length === 1
            ? " atendimento"
            : " atendimentos");

    if (atendimentos.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Nenhum atendimento concluído.",
            "empty-state"
        );

        celula.colSpan = 5;

        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    atendimentos.forEach(atendimento => {
        const paciente = SIGAE_APP.pacienteService
            .buscarPorId(atendimento.pacienteId);

        const medico = SIGAE_APP.medicoService
            .buscarPorId(atendimento.medicoId);

        const linha = document.createElement("tr");

        linha.appendChild(
            criarTexto("td", atendimento.id)
        );

        linha.appendChild(
            criarTexto(
                "td",
                paciente ? paciente.nome : "Não encontrado"
            )
        );

        linha.appendChild(
            criarTexto(
                "td",
                medico ? medico.nome : "Não encontrado"
            )
        );

        linha.appendChild(
            criarTexto("td", formatarChegada(atendimento.inicio))
        );

        linha.appendChild(
            criarTexto(
                "td",
                atendimento.fim
                    ? formatarChegada(atendimento.fim)
                    : "-"
            )
        );

        corpo.appendChild(linha);
    });
}


// Atualiza a quantidade de consultas concluídas por médico.
function atualizarHistoricoMedicos() {
    const corpo = document.getElementById(
        "lista-consultas-medicos"
    );

    const medicos = SIGAE_APP.historicoService
        .listarConsultasPorMedico();

    corpo.replaceChildren();

    if (medicos.length === 0) {
        const linha = document.createElement("tr");

        const celula = criarTexto(
            "td",
            "Nenhum médico cadastrado.",
            "empty-state"
        );

        celula.colSpan = 3;

        linha.appendChild(celula);
        corpo.appendChild(linha);

        return;
    }

    medicos.forEach(medico => {
        const linha = document.createElement("tr");

        linha.appendChild(
            criarTexto("td", medico.id)
        );

        linha.appendChild(
            criarTexto("td", medico.nome)
        );

        linha.appendChild(
            criarTexto(
                "td",
                String(medico.consultasConcluidas)
            )
        );

        corpo.appendChild(linha);
    });
}


// Atualiza todas as informações do histórico.
function atualizarHistorico() {
    atualizarHistoricoPacientes();
    atualizarHistoricoConcluidos();
    atualizarHistoricoMedicos();
}



// ==========================================
// LIMPEZA COMPLETA DOS DADOS
// ==========================================

async function limparTodosDados() {

    const confirmar = await confirmarAcao({
        titulo: "Limpar todos os dados",
        mensagem:
            "ATENÇÃO: esta ação apagará permanentemente todos os pacientes, médicos, atendimentos e históricos cadastrados.\n\n" +
            "Os contadores também serão zerados e não será possível desfazer essa operação.\n\n" +
            "Deseja realmente continuar?",
        icone: "⚠",
        textoConfirmar: "Sim, limpar tudo",
        tipo: "perigo"
    });

    if (!confirmar) {
        return;
    }

    try {

        // 1. Limpa todas as estruturas de dados.
        SIGAE_APP.tabelaPacientes.limpar();
        SIGAE_APP.arvoreCronologica.limpar();
        SIGAE_APP.filaPrioridade.limpar();

        SIGAE_APP.tabelaMedicos.limpar();
        SIGAE_APP.heapMedicos.limpar();

        SIGAE_APP.tabelaAtendimentos.limpar();

        // 2. Zera os contadores de identificação.
        SIGAE_APP.pacienteService.contadorIds = 0;
        SIGAE_APP.medicoService.contadorIds = 0;

        SIGAE_APP.atendimentoService.contadorIds = 0;
        SIGAE_APP.atendimentoService.contadorAtribuicoes = 0;

        // 3. Apaga o histórico de operações que podem ser desfeitas.
        SIGAE_APP.atendimentoService.historicoOperacoes.length = 0;

        // 4. Remove os dados salvos no navegador.
        SIGAE_APP.armazenamentoService.limpar();

        // 5. Limpa os formulários.
        document.querySelectorAll("form").forEach(formulario => {
            formulario.reset();
        });

        // 6. Limpa resultados e mensagens anteriores.
        [
            "resultado-consulta-paciente",
            "resultado-consulta-medico",
            "resultado-historico",
            "mensagem-paciente",
            "mensagem-medico",
            "mensagem-fila",
            "mensagem-atendimentos"
        ].forEach(id => {
            const elemento = document.getElementById(id);

            if (elemento) {
                elemento.replaceChildren();
                elemento.className = "";
            }
        });

        // 7. Atualiza todas as telas.
        atualizarDashboard();
        atualizarListaPacientes();
        atualizarListaMedicos();
        atualizarListaFila();
        atualizarListaAtendimentos();
        atualizarHistorico();

        alert("Todos os dados foram apagados com sucesso!");

        console.log("SIGAE WEB: todos os dados foram apagados.");

    } catch (erro) {

        console.error("Erro ao limpar os dados:", erro);

        alert(
            "Ocorreu um erro ao limpar os dados: " + erro.message
        );
    }
}


// Configura o botão de limpeza.
function configurarLimpezaDados() {

    const botao = document.getElementById("btn-limpar-dados");

    if (!botao) {
        console.error("Botão de limpeza não encontrado.");
        return;
    }

    botao.addEventListener("click", limparTodosDados);
}



// ==========================================
// INICIALIZAÇÃO DO SISTEMA
// ==========================================

function iniciarSIGAE() {
    // Recupera os dados salvos antes de atualizar a interface.
    try {
        const recuperou =
            SIGAE_APP.armazenamentoService.carregar(SIGAE_APP);

        if (recuperou) {
            console.log("Dados recuperados com sucesso.");
        } else {
            console.log("Nenhum dado salvo anteriormente.");
        }

    } catch (erro) {
        console.error("Erro ao recuperar os dados:", erro);
        alert(erro.message);
    }

    document.getElementById("current-date").textContent =
        new Date().toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

    configurarNavegacao();
    configurarCadastroPaciente();
    configurarConsultaPaciente();
    configurarCadastroMedico();
    configurarConsultaMedico();
    configurarChamadaFila();
    configurarDesfazerAtendimento();
    configurarConsultaHistorico();
    configurarLimpezaDados();
    
    atualizarDashboard();
    atualizarListaPacientes();
    atualizarListaMedicos();
    atualizarListaFila();
    atualizarListaAtendimentos();
    atualizarHistorico();

    console.log("SIGAE WEB: interface inicializada.");
}

document.addEventListener("DOMContentLoaded", iniciarSIGAE);
