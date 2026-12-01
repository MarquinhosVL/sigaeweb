
/*
 * SIGAE WEB
 * Arquivo principal - testes iniciais da Tabela Hash
 *
 * Estes testes são temporários. Depois, este arquivo
 * será utilizado para iniciar as funcionalidades do sistema.
 */

console.log("====================================");
console.log(" SIGAE WEB - TESTE DA TABELA HASH");
console.log("====================================");

function verificar(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error("Teste não aprovado: " + descricao);
    }

    console.log("APROVADO:", descricao);
}

// 1. Criar a tabela.
const tabela = new TabelaHash();

verificar(tabela.tamanho === 0, "Criar tabela vazia");

// 2. Inserir elementos.
verificar(
    tabela.inserir("P001", { nome: "Ana" }),
    "Inserir primeiro registro"
);

verificar(
    tabela.inserir("P002", { nome: "Carlos" }),
    "Inserir segundo registro"
);

verificar(
    tabela.inserir("P003", { nome: "Mariana" }),
    "Inserir terceiro registro"
);

// 3. Consultar elementos.
verificar(
    tabela.buscar("P001").nome === "Ana",
    "Buscar registro existente"
);

verificar(
    tabela.buscar("P999") === null,
    "Buscar registro inexistente"
);

// 4. Impedir chaves duplicadas.
verificar(
    tabela.inserir("P001", { nome: "Outro nome" }) === false,
    "Impedir inserção de chave duplicada"
);

// 5. Atualizar um registro.
verificar(
    tabela.atualizar("P002", { nome: "Carlos atualizado" }),
    "Atualizar registro existente"
);

verificar(
    tabela.buscar("P002").nome === "Carlos atualizado",
    "Conferir atualização do registro"
);

// 6. Verificar existência.
verificar(
    tabela.contem("P003"),
    "Identificar chave existente"
);

verificar(
    !tabela.contem("P999"),
    "Identificar chave inexistente"
);

// 7. Testar colisões.
// Encontramos duas chaves diferentes que geram o mesmo índice.
const tabelaColisoes = new TabelaHash(11);
const chavesPorIndice = [];
let primeiraChave = null;
let segundaChave = null;

for (let i = 0; i < 100; i++) {
    const chave = "C" + i;
    const indice = tabelaColisoes.funcaoHash(chave);

    if (chavesPorIndice[indice] !== undefined) {
        primeiraChave = chavesPorIndice[indice];
        segundaChave = chave;
        break;
    }

    chavesPorIndice[indice] = chave;
}

verificar(
    primeiraChave !== null && segundaChave !== null,
    "Encontrar duas chaves com colisão"
);

tabelaColisoes.inserir(primeiraChave, "Primeiro valor");
tabelaColisoes.inserir(segundaChave, "Segundo valor");

verificar(
    tabelaColisoes.buscar(primeiraChave) === "Primeiro valor" &&
    tabelaColisoes.buscar(segundaChave) === "Segundo valor",
    "Armazenar e consultar elementos com colisão"
);

// 8. Remover elementos.
verificar(
    tabela.remover("P001"),
    "Remover registro existente"
);

verificar(
    !tabela.contem("P001"),
    "Confirmar remoção do registro"
);

verificar(
    !tabela.remover("P999"),
    "Não remover registro inexistente"
);

// 9. Testar redimensionamento.
const tabelaGrande = new TabelaHash(3);

for (let i = 1; i <= 10; i++) {
    tabelaGrande.inserir("ID" + i, { numero: i });
}

verificar(
    tabelaGrande.capacidade > 3,
    "Aumentar capacidade automaticamente"
);

verificar(
    tabelaGrande.tamanho === 10,
    "Manter quantidade de registros após redimensionar"
);

verificar(
    tabelaGrande.buscar("ID7").numero === 7,
    "Consultar registro após redimensionamento"
);

// 10. Listar elementos.
verificar(
    tabela.listar().length === tabela.tamanho,
    "Listar elementos armazenados"
);

// 11. Limpar tabela.
tabela.limpar();

verificar(
    tabela.tamanho === 0,
    "Limpar todos os registros"
);

console.log("====================================");
console.log(" TODOS OS TESTES FORAM CONCLUÍDOS!");
console.log("====================================");



console.log("\n====================================");
console.log(" SIGAE WEB - TESTE DA ÁRVORE AVL");
console.log("====================================");

function verificarAVL(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error("Teste AVL não aprovado: " + descricao);
    }

    console.log("APROVADO:", descricao);
}

// 1. Criar árvore vazia.
const arvore = new ArvoreAVL();

verificarAVL(arvore.tamanho === 0, "Criar árvore vazia");

// 2. Inserir elementos.
verificarAVL(arvore.inserir(30, "Paciente 30"), "Inserir primeiro elemento");
verificarAVL(arvore.inserir(20, "Paciente 20"), "Inserir segundo elemento");
verificarAVL(arvore.inserir(10, "Paciente 10"), "Inserir terceiro elemento");

// 3. Impedir chaves duplicadas.
verificarAVL(!arvore.inserir(20, "Duplicado"), "Impedir chave duplicada");

// 4. Verificar rotação direita.
verificarAVL(arvore.raiz.chave === 20, "Executar rotação direita");
verificarAVL(arvore.fatorBalanceamento(arvore.raiz) >= -1 &&
    arvore.fatorBalanceamento(arvore.raiz) <= 1,
    "Manter árvore balanceada após rotação");

// 5. Buscar elementos.
verificarAVL(arvore.buscar(10) === "Paciente 10", "Buscar elemento existente");
verificarAVL(arvore.buscar(99) === null, "Buscar elemento inexistente");

// 6. Verificar existência.
verificarAVL(arvore.contem(30), "Identificar chave existente");
verificarAVL(!arvore.contem(99), "Identificar chave inexistente");

// 7. Verificar percurso em ordem.
const ordem = arvore.emOrdem().map(item => item.chave);

verificarAVL(
    JSON.stringify(ordem) === JSON.stringify([10, 20, 30]),
    "Percorrer árvore em ordem crescente"
);

// 8. Testar rotação esquerda.
const arvoreDireita = new ArvoreAVL();

arvoreDireita.inserir(10, "A");
arvoreDireita.inserir(20, "B");
arvoreDireita.inserir(30, "C");

verificarAVL(arvoreDireita.raiz.chave === 20, "Executar rotação esquerda");

// 9. Testar rotação esquerda-direita.
const arvoreDupla1 = new ArvoreAVL();

arvoreDupla1.inserir(30, "A");
arvoreDupla1.inserir(10, "B");
arvoreDupla1.inserir(20, "C");

verificarAVL(
    arvoreDupla1.raiz.chave === 20,
    "Executar rotação esquerda-direita"
);

// 10. Testar rotação direita-esquerda.
const arvoreDupla2 = new ArvoreAVL();

arvoreDupla2.inserir(10, "A");
arvoreDupla2.inserir(30, "B");
arvoreDupla2.inserir(20, "C");

verificarAVL(
    arvoreDupla2.raiz.chave === 20,
    "Executar rotação direita-esquerda"
);

// 11. Testar remoção de folha.
verificarAVL(arvore.remover(10), "Remover elemento folha");
verificarAVL(!arvore.contem(10), "Confirmar remoção da folha");

// 12. Testar remoção de nó com dois filhos.
const arvoreRemocao = new ArvoreAVL();

[40, 20, 60, 10, 30, 50, 70].forEach(chave => {
    arvoreRemocao.inserir(chave, "Paciente " + chave);
});

verificarAVL(arvoreRemocao.remover(40), "Remover nó com dois filhos");
verificarAVL(!arvoreRemocao.contem(40), "Confirmar remoção do nó");

// 13. Testar remoção de chave inexistente.
verificarAVL(!arvoreRemocao.remover(999), "Não remover chave inexistente");

// 14. Conferir quantidade de elementos.
verificarAVL(
    arvoreRemocao.tamanho === 6,
    "Atualizar quantidade após remoção"
);

// 15. Testar inserção de muitos elementos.
const arvoreGrande = new ArvoreAVL();

for (let i = 1; i <= 100; i++) {
    arvoreGrande.inserir(i, "Paciente " + i);
}

verificarAVL(
    arvoreGrande.tamanho === 100,
    "Inserir 100 elementos"
);

const ordemGrande = arvoreGrande.emOrdem();

verificarAVL(
    ordemGrande.length === 100 &&
    ordemGrande[0].chave === 1 &&
    ordemGrande[99].chave === 100,
    "Manter percurso crescente com 100 elementos"
);

// 16. Testar balanceamento de todos os nós.
function conferirBalanceamento(no) {
    if (no === null) return true;

    const fator = arvoreGrande.fatorBalanceamento(no);

    return Math.abs(fator) <= 1 &&
        conferirBalanceamento(no.esquerda) &&
        conferirBalanceamento(no.direita);
}

verificarAVL(
    conferirBalanceamento(arvoreGrande.raiz),
    "Manter todos os nós balanceados"
);

// 17. Limpar árvore.
arvoreGrande.limpar();

verificarAVL(
    arvoreGrande.tamanho === 0 &&
    arvoreGrande.raiz === null,
    "Limpar todos os elementos"
);

console.log("====================================");
console.log(" TESTES DA ÁRVORE AVL CONCLUÍDOS!");
console.log("====================================");



console.log("\n====================================");
console.log(" SIGAE WEB - TESTE DO HEAP BINÁRIO");
console.log("====================================");

function verificarHeap(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error("Teste do Heap não aprovado: " + descricao);
    }

    console.log("APROVADO:", descricao);
}

function criarPaciente(id, risco, chegada) {
    return {
        id: id,
        nome: "Paciente " + id,
        risco: risco,
        chegada: chegada,
        status: "Aguardando"
    };
}

// 1. Criar Heap vazio.
const heap = new HeapBinario();

verificarHeap(heap.estaVazio(), "Criar Heap vazio");
verificarHeap(heap.tamanho === 0, "Conferir tamanho inicial");

// 2. Inserir pacientes.
heap.inserir(criarPaciente("P003", 3, "2026-11-28T10:00:00"));
heap.inserir(criarPaciente("P002", 2, "2026-11-28T10:30:00"));
heap.inserir(criarPaciente("P001", 1, "2026-11-28T11:00:00"));

verificarHeap(heap.tamanho === 3, "Inserir três pacientes");

// 3. Conferir prioridade por risco.
verificarHeap(
    heap.consultarPrioritario().id === "P001",
    "Priorizar menor número de risco"
);

// 4. Conferir prioridade por horário de chegada.
const heapChegada = new HeapBinario();

heapChegada.inserir(
    criarPaciente("P001", 2, "2026-11-28T11:00:00")
);

heapChegada.inserir(
    criarPaciente("P002", 2, "2026-11-28T09:00:00")
);

verificarHeap(
    heapChegada.consultarPrioritario().id === "P002",
    "Priorizar chegada mais antiga em caso de empate"
);

// 5. Conferir prioridade por identificador.
const heapId = new HeapBinario();

heapId.inserir(
    criarPaciente("P002", 2, "2026-11-28T09:00:00")
);

heapId.inserir(
    criarPaciente("P001", 2, "2026-11-28T09:00:00")
);

verificarHeap(
    heapId.consultarPrioritario().id === "P001",
    "Priorizar menor identificador em empate completo"
);

// 6. Impedir paciente duplicado.
verificarHeap(
    heap.inserir(criarPaciente("P001", 1, "2026-11-28T11:00:00")) === false,
    "Impedir inserção duplicada"
);

// 7. Remover paciente prioritário.
const primeiro = heap.removerPrioritario();

verificarHeap(
    primeiro.id === "P001",
    "Remover paciente prioritário"
);

verificarHeap(
    heap.tamanho === 2,
    "Atualizar tamanho após remoção"
);

// 8. Atualizar prioridade após reclassificação.
const heapReclassificacao = new HeapBinario();

heapReclassificacao.inserir(
    criarPaciente("P001", 4, "2026-11-28T09:00:00")
);

heapReclassificacao.inserir(
    criarPaciente("P002", 2, "2026-11-28T10:00:00")
);

verificarHeap(
    heapReclassificacao.atualizar("P001", { risco: 1 }),
    "Atualizar classificação de risco"
);

verificarHeap(
    heapReclassificacao.consultarPrioritario().id === "P001",
    "Reposicionar paciente após aumento de prioridade"
);

verificarHeap(
    heapReclassificacao.tamanho === 2,
    "Não duplicar paciente após reclassificação"
);

// 9. Atualizar paciente para uma prioridade menor.
verificarHeap(
    heapReclassificacao.atualizar("P001", { risco: 5 }),
    "Atualizar classificação para menor prioridade"
);

verificarHeap(
    heapReclassificacao.consultarPrioritario().id === "P002",
    "Reposicionar paciente após redução de prioridade"
);

// 10. Remover paciente específico.
const heapRemocao = new HeapBinario();

[5, 3, 4, 1, 2].forEach((risco, indice) => {
    heapRemocao.inserir(
        criarPaciente(
            "P00" + (indice + 1),
            risco,
            "2026-11-28T" + String(8 + indice).padStart(2, "0") + ":00:00"
        )
    );
});

const removido = heapRemocao.removerPorId("P003");

verificarHeap(
    removido !== null && removido.id === "P003",
    "Remover paciente específico pelo identificador"
);

verificarHeap(
    !heapRemocao.contem("P003"),
    "Confirmar remoção do paciente"
);

verificarHeap(
    heapRemocao.tamanho === 4,
    "Manter quantidade correta após remoção específica"
);

// 11. Consultar paciente inexistente.
verificarHeap(
    heapRemocao.buscarIndice("P999") === -1,
    "Identificar paciente inexistente"
);

// 12. Atualizar paciente inexistente.
verificarHeap(
    !heapRemocao.atualizar("P999", { risco: 1 }),
    "Não atualizar paciente inexistente"
);

// 13. Listar pacientes por prioridade.
const heapOrdenado = heapRemocao.listarPorPrioridade();

let ordemCorreta = true;

for (let i = 1; i < heapOrdenado.length; i++) {
    if (
        compararPrioridadePacientes(
            heapOrdenado[i - 1],
            heapOrdenado[i]
        ) > 0
    ) {
        ordemCorreta = false;
        break;
    }
}

verificarHeap(
    ordemCorreta,
    "Listar pacientes em ordem de prioridade"
);

// 14. Confirmar que a listagem não modifica o Heap original.
verificarHeap(
    heapRemocao.tamanho === 4,
    "Preservar Heap original após listagem ordenada"
);

// 15. Testar grande quantidade de pacientes.
const heapGrande = new HeapBinario();

for (let i = 100; i >= 1; i--) {
    heapGrande.inserir(
        criarPaciente(
            "P" + String(i).padStart(3, "0"),
            (i % 5) + 1,
            "2026-11-28T08:00:00"
        )
    );
}

verificarHeap(
    heapGrande.tamanho === 100,
    "Inserir 100 pacientes"
);

// Retirar todos e verificar a ordem.
let anterior = null;
let sequenciaCorreta = true;

while (!heapGrande.estaVazio()) {
    const atual = heapGrande.removerPrioritario();

    if (
        anterior !== null &&
        compararPrioridadePacientes(anterior, atual) > 0
    ) {
        sequenciaCorreta = false;
        break;
    }

    anterior = atual;
}

verificarHeap(
    sequenciaCorreta,
    "Remover 100 pacientes mantendo a ordem de prioridade"
);

verificarHeap(
    heapGrande.estaVazio(),
    "Confirmar Heap vazio após todas as remoções"
);

// 16. Limpar Heap.
heapRemocao.limpar();

verificarHeap(
    heapRemocao.estaVazio(),
    "Limpar todos os pacientes do Heap"
);

console.log("====================================");
console.log(" TESTES DO HEAP BINÁRIO CONCLUÍDOS!");
console.log("====================================");



console.log("\n====================================");
console.log(" SIGAE WEB - TESTE DO HEAP DE MÉDICOS");
console.log("====================================");

function verificarMedicos(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error("Teste de médicos não aprovado: " + descricao);
    }

    console.log("APROVADO:", descricao);
}

function criarMedico(id, consultas, ordem = 0) {
    return {
        id: id,
        nome: "Médico " + id,
        status: "Disponível",
        consultasConcluidas: consultas,
        ordemUltimaAtribuicao: ordem
    };
}

// 1. Criar Heap vazio.
const heapMedicos = new HeapMedicos();

verificarMedicos(
    heapMedicos.estaVazio(),
    "Criar Heap de médicos vazio"
);

// 2. Inserir médicos.
heapMedicos.inserir(criarMedico("M003", 5, 3));
heapMedicos.inserir(criarMedico("M002", 2, 2));
heapMedicos.inserir(criarMedico("M001", 1, 1));

verificarMedicos(
    heapMedicos.tamanho === 3,
    "Inserir três médicos disponíveis"
);

// 3. Priorizar menor número de consultas concluídas.
verificarMedicos(
    heapMedicos.consultarProximo().id === "M001",
    "Priorizar médico com menos consultas concluídas"
);

// 4. Desempatar pela atribuição mais antiga.
const heapDesempateTempo = new HeapMedicos();

heapDesempateTempo.inserir(criarMedico("M001", 3, 8));
heapDesempateTempo.inserir(criarMedico("M002", 3, 2));

verificarMedicos(
    heapDesempateTempo.consultarProximo().id === "M002",
    "Priorizar médico há mais tempo sem atribuição"
);

// 5. Desempatar pelo identificador.
const heapDesempateId = new HeapMedicos();

heapDesempateId.inserir(criarMedico("M002", 3, 5));
heapDesempateId.inserir(criarMedico("M001", 3, 5));

verificarMedicos(
    heapDesempateId.consultarProximo().id === "M001",
    "Priorizar menor identificador em empate completo"
);

// 6. Impedir duplicidade.
verificarMedicos(
    heapMedicos.inserir(criarMedico("M001", 1, 1)) === false,
    "Impedir inserção duplicada de médico"
);

// 7. Impedir entrada de médico ocupado.
let rejeitouOcupado = false;

try {
    heapMedicos.inserir({
        id: "M004",
        nome: "Médico M004",
        status: "Em atendimento",
        consultasConcluidas: 0,
        ordemUltimaAtribuicao: 0
    });
} catch (erro) {
    rejeitouOcupado = true;
}

verificarMedicos(
    rejeitouOcupado,
    "Impedir entrada de médico ocupado"
);

// 8. Remover o médico selecionado.
const selecionado = heapMedicos.removerProximo();

verificarMedicos(
    selecionado.id === "M001",
    "Selecionar e remover médico prioritário"
);

verificarMedicos(
    !heapMedicos.contem("M001"),
    "Impedir nova seleção do médico removido"
);

// 9. Atualizar dados de um médico disponível.
verificarMedicos(
    heapMedicos.atualizar("M002", {
        consultasConcluidas: 10
    }),
    "Atualizar quantidade de consultas"
);

verificarMedicos(
    heapMedicos.consultarProximo().id === "M003",
    "Reorganizar Heap após atualização"
);

// 10. Médico que ficou indisponível deve sair do Heap.
verificarMedicos(
    heapMedicos.atualizar("M002", {
        status: "Indisponível"
    }),
    "Atualizar status para indisponível"
);

verificarMedicos(
    !heapMedicos.contem("M002"),
    "Retirar médico indisponível do Heap"
);

// 11. Médico disponível novamente pode retornar.
verificarMedicos(
    heapMedicos.inserir(criarMedico("M002", 10, 4)),
    "Inserir novamente médico que ficou disponível"
);

// 12. Remover médico específico.
// 12. Diagnóstico da remoção por identificador.
console.log("ANTES DA REMOÇÃO:", heapMedicos.listar());

const medicoRemovido = heapMedicos.removerPorId("M002");

console.log("RESULTADO DA REMOÇÃO:", medicoRemovido);
console.log("DEPOIS DA REMOÇÃO:", heapMedicos.listar());

// 13. Consultar médico inexistente.
verificarMedicos(
    !heapMedicos.contem("M999"),
    "Identificar médico inexistente"
);

// 14. Testar médicos que nunca receberam atribuição.
const heapNovatos = new HeapMedicos();

heapNovatos.inserir(criarMedico("M002", 0, 0));
heapNovatos.inserir(criarMedico("M001", 0, 0));

verificarMedicos(
    heapNovatos.consultarProximo().id === "M001",
    "Desempatar médicos sem atribuições anteriores pelo ID"
);

// 15. Testar grande quantidade de médicos.
const heapGrandeMedicos = new HeapMedicos();

for (let i = 100; i >= 1; i--) {
    heapGrandeMedicos.inserir(
        criarMedico(
            "M" + String(i).padStart(3, "0"),
            i % 5,
            i
        )
    );
}

verificarMedicos(
    heapGrandeMedicos.tamanho === 100,
    "Inserir 100 médicos disponíveis"
);

// Verificar a ordem de todos os médicos.
const medicosOrdenados = heapGrandeMedicos.listarPorPrioridade();

let ordemMedicosCorreta = true;

for (let i = 1; i < medicosOrdenados.length; i++) {
    if (
        compararPrioridadeMedicos(
            medicosOrdenados[i - 1],
            medicosOrdenados[i]
        ) > 0
    ) {
        ordemMedicosCorreta = false;
        break;
    }
}

verificarMedicos(
    ordemMedicosCorreta,
    "Listar 100 médicos em ordem de prioridade"
);

// 16. Confirmar que a listagem não altera o Heap original.
verificarMedicos(
    heapGrandeMedicos.tamanho === 100,
    "Preservar Heap original após listagem"
);

// 17. Remover todos os médicos.
let remocoesCorretas = true;

while (!heapGrandeMedicos.estaVazio()) {
    const medico = heapGrandeMedicos.removerProximo();

    if (medico === null) {
        remocoesCorretas = false;
        break;
    }
}

verificarMedicos(
    remocoesCorretas && heapGrandeMedicos.estaVazio(),
    "Remover todos os médicos mantendo a estrutura válida"
);

// 18. Limpar Heap.
heapMedicos.limpar();

verificarMedicos(
    heapMedicos.estaVazio(),
    "Limpar Heap de médicos"
);

console.log("====================================");
console.log(" TESTES DO HEAP DE MÉDICOS CONCLUÍDOS!");
console.log("====================================");



(function testarModelosSIGAE() {
    console.log("\n====================================");
    console.log(" SIGAE WEB - TESTE DOS MODELOS");
    console.log("====================================");

    function verificarModelo(condicao, descricao) {
        if (!condicao) {
            console.error("FALHOU:", descricao);
            throw new Error("Teste de modelo não aprovado: " + descricao);
        }

        console.log("APROVADO:", descricao);
    }

    // Teste do paciente.
    const pacienteTeste = new Paciente(
        "P001",
        "João da Silva",
        new Date().toISOString(),
        2
    );

    verificarModelo(
        pacienteTeste.status === "Aguardando",
        "Criar paciente com status inicial aguardando"
    );

    verificarModelo(
        pacienteTeste.risco === 2,
        "Registrar classificação de risco"
    );

    pacienteTeste.reclassificar(1);

    verificarModelo(
        pacienteTeste.risco === 1,
        "Reclassificar paciente"
    );

    pacienteTeste.alterarStatus("Em atendimento");

    verificarModelo(
        pacienteTeste.status === "Em atendimento",
        "Alterar status do paciente"
    );

    // Teste do médico.
    const medicoTeste = new Medico(
        "M001",
        "Maria Oliveira",
        "CRM-FICTICIO-001"
    );

    verificarModelo(
        medicoTeste.status === "Disponível",
        "Criar médico disponível"
    );

    verificarModelo(
        medicoTeste.consultasConcluidas === 0,
        "Inicializar contador de consultas"
    );

    medicoTeste.registrarAtribuicao(1);

    verificarModelo(
        medicoTeste.status === "Em atendimento",
        "Registrar atribuição ao médico"
    );

    medicoTeste.concluirConsulta();

    verificarModelo(
        medicoTeste.consultasConcluidas === 1,
        "Incrementar consultas após conclusão"
    );

    verificarModelo(
        medicoTeste.status === "Disponível",
        "Liberar médico após conclusão"
    );

    // Teste do atendimento.
    const atendimentoTeste = new Atendimento(
        "A001",
        "P001",
        "M001"
    );

    verificarModelo(
        atendimentoTeste.status === "Em atendimento",
        "Criar atendimento em andamento"
    );

    verificarModelo(
        atendimentoTeste.pacienteId === "P001" &&
        atendimentoTeste.medicoId === "M001",
        "Relacionar atendimento com paciente e médico"
    );

    atendimentoTeste.concluir();

    verificarModelo(
        atendimentoTeste.status === "Concluído" &&
        atendimentoTeste.fim !== null,
        "Concluir atendimento e registrar horário final"
    );

    const atendimentoCancelado = new Atendimento(
        "A002",
        "P002",
        "M002"
    );

    atendimentoCancelado.cancelar();

    verificarModelo(
        atendimentoCancelado.status === "Cancelado",
        "Cancelar atendimento"
    );

    console.log("====================================");
    console.log(" TESTES DOS MODELOS CONCLUÍDOS!");
    console.log("====================================");
})();



(function testarServicosSIGAE() {
    console.log("\n====================================");
    console.log(" SIGAE WEB - TESTE DOS SERVIÇOS");
    console.log("====================================");

    function verificarServico(condicao, descricao) {
        if (!condicao) {
            console.error("FALHOU:", descricao);
            throw new Error(
                "Teste de serviço não aprovado: " + descricao
            );
        }

        console.log("APROVADO:", descricao);
    }

    // ====================================
    // TESTES DO PACIENTE SERVICE
    // ====================================

    const hashPacientesTeste = new TabelaHash();
    const arvorePacientesTeste = new ArvoreAVL();
    const heapPacientesTeste = new HeapBinario();

    const pacienteServiceTeste = new PacienteService(
        hashPacientesTeste,
        arvorePacientesTeste,
        heapPacientesTeste
    );

    // Cadastro.
    const pacienteA = pacienteServiceTeste.cadastrar(
        "Carlos Silva",
        3,
        "2026-11-28T10:00:00"
    );

    verificarServico(
        pacienteA.id === "P001",
        "Cadastrar paciente com identificador automático"
    );

    verificarServico(
        hashPacientesTeste.buscar("P001") !== null,
        "Armazenar paciente na Tabela Hash"
    );

    verificarServico(
        arvorePacientesTeste.emOrdem().length === 1,
        "Registrar paciente na Árvore AVL"
    );

    verificarServico(
        heapPacientesTeste.contem("P001"),
        "Inserir paciente aguardando no Heap"
    );

    // Cadastro de mais pacientes.
    const pacienteB = pacienteServiceTeste.cadastrar(
        "Ana Souza",
        1,
        "2026-11-28T10:10:00"
    );

    const pacienteC = pacienteServiceTeste.cadastrar(
        "Pedro Costa",
        2,
        "2026-11-28T10:05:00"
    );

    verificarServico(
        pacienteServiceTeste.quantidade() === 3,
        "Manter quantidade correta de pacientes cadastrados"
    );

    // Consulta por ID.
    verificarServico(
        pacienteServiceTeste.buscarPorId("P002").nome === "Ana Souza",
        "Consultar paciente pelo identificador"
    );

    // Prioridade.
    verificarServico(
        heapPacientesTeste.consultarPrioritario().id === pacienteB.id,
        "Priorizar paciente de maior risco"
    );

    // Ordem cronológica.
    const cronologiaTeste =
        pacienteServiceTeste.listarCronologicamente();

    verificarServico(
        cronologiaTeste[0].id === pacienteA.id &&
        cronologiaTeste[1].id === pacienteC.id &&
        cronologiaTeste[2].id === pacienteB.id,
        "Listar pacientes por ordem de chegada"
    );

    // Reclassificação.
    pacienteServiceTeste.reclassificar("P001", 1);

    verificarServico(
        pacienteServiceTeste.buscarPorId("P001").risco === 1,
        "Atualizar classificação na Tabela Hash"
    );

    verificarServico(
        heapPacientesTeste.contem("P001"),
        "Manter paciente reclassificado na fila sem duplicidade"
    );

    verificarServico(
        heapPacientesTeste.listarPorPrioridade()
            .filter(p => p.id === "P001").length === 1,
        "Evitar duplicidade após reclassificação"
    );

    // Mudança de status.
    pacienteServiceTeste.alterarStatus("P001", "Em atendimento");

    verificarServico(
        !heapPacientesTeste.contem("P001"),
        "Retirar paciente da fila ao iniciar atendimento"
    );

    verificarServico(
        pacienteServiceTeste.buscarPorId("P001").status ===
            "Em atendimento",
        "Atualizar status do paciente cadastrado"
    );

    // Histórico continua preservado.
    verificarServico(
        pacienteServiceTeste.listarCronologicamente().length === 3,
        "Preservar histórico cronológico após mudança de status"
    );

    // ====================================
    // TESTES DO MEDICO SERVICE
    // ====================================

    const hashMedicosTeste = new TabelaHash();
    const heapMedicosTeste = new HeapMedicos();

    const medicoServiceTeste = new MedicoService(
        hashMedicosTeste,
        heapMedicosTeste
    );

    const medicoA = medicoServiceTeste.cadastrar(
        "Maria Oliveira",
        "CRM-FICTICIO-001"
    );

    const medicoB = medicoServiceTeste.cadastrar(
        "João Santos",
        "CRM-FICTICIO-002"
    );

    verificarServico(
        medicoA.id === "M001" && medicoB.id === "M002",
        "Cadastrar médicos com identificadores automáticos"
    );

    verificarServico(
        medicoServiceTeste.buscarPorId("M001").nome ===
            "Maria Oliveira",
        "Consultar médico pela Tabela Hash"
    );

    verificarServico(
        heapMedicosTeste.tamanho === 2,
        "Inserir médicos disponíveis no Heap"
    );

    // Indisponibilidade.
    medicoServiceTeste.alterarDisponibilidade(
        "M001",
        "Indisponível"
    );

    verificarServico(
        !heapMedicosTeste.contem("M001"),
        "Retirar médico indisponível do Heap"
    );

    // Disponibilidade novamente.
    medicoServiceTeste.alterarDisponibilidade(
        "M001",
        "Disponível"
    );

    verificarServico(
        heapMedicosTeste.contem("M001"),
        "Reinserir médico quando voltar a ficar disponível"
    );

    // Consulta do próximo médico.
    verificarServico(
        medicoServiceTeste.consultarProximoDisponivel() !== null,
        "Consultar próximo médico disponível"
    );

    console.log("====================================");
    console.log(" TESTES DOS SERVIÇOS CONCLUÍDOS!");
    console.log("====================================");
})();



(function testarAtendimentosSIGAE() {
    console.log("\n====================================");
    console.log(" SIGAE WEB - TESTE DOS ATENDIMENTOS");
    console.log("====================================");

    function verificarAtendimento(condicao, descricao) {
        if (!condicao) {
            console.error("FALHOU:", descricao);
            throw new Error(
                "Teste de atendimento não aprovado: " + descricao
            );
        }

        console.log("APROVADO:", descricao);
    }

    // Estruturas e serviços independentes para os testes.
    const hashPacientes = new TabelaHash();
    const arvorePacientes = new ArvoreAVL();
    const heapPacientes = new HeapBinario();

    const hashMedicos = new TabelaHash();
    const heapMedicos = new HeapMedicos();

    const hashAtendimentos = new TabelaHash();

    const pacientes = new PacienteService(
        hashPacientes,
        arvorePacientes,
        heapPacientes
    );

    const medicos = new MedicoService(
        hashMedicos,
        heapMedicos
    );

    const fila = new FilaService(pacientes);

    const atendimentos = new AtendimentoService(
        pacientes,
        medicos,
        fila,
        hashAtendimentos
    );

    // 1. Cadastrar pacientes.
    const p1 = pacientes.cadastrar(
        "Paciente Emergência",
        1,
        "2026-11-28T10:00:00"
    );

    const p2 = pacientes.cadastrar(
        "Paciente Urgente",
        3,
        "2026-11-28T10:05:00"
    );

    verificarAtendimento(
        pacientes.quantidade() === 2,
        "Cadastrar pacientes para atendimento"
    );

    // 2. Cadastrar médicos.
    const m1 = medicos.cadastrar(
        "Médica Maria",
        "CRM-FICTICIO-101"
    );

    const m2 = medicos.cadastrar(
        "Médico João",
        "CRM-FICTICIO-102"
    );

    verificarAtendimento(
        medicos.quantidade() === 2,
        "Cadastrar médicos para atendimento"
    );

    // 3. Iniciar atendimento prioritário.
    const resultado1 = atendimentos.iniciarProximoAtendimento();

    verificarAtendimento(
        resultado1.sucesso === true,
        "Iniciar atendimento automaticamente"
    );

    verificarAtendimento(
        resultado1.paciente.id === p1.id,
        "Selecionar paciente de maior prioridade"
    );

    verificarAtendimento(
        resultado1.medico.id === m1.id,
        "Selecionar médico com menor número de consultas"
    );

    verificarAtendimento(
        !heapPacientes.contem(p1.id),
        "Retirar paciente chamado da fila"
    );

    verificarAtendimento(
        !heapMedicos.contem(m1.id),
        "Retirar médico ocupado do Heap"
    );

    verificarAtendimento(
        atendimentos.buscarPorId("A001") !== null,
        "Registrar atendimento na Tabela Hash"
    );

    // 4. Não permitir que o mesmo médico receba outro paciente.
    const resultado2 = atendimentos.iniciarProximoAtendimento();

    verificarAtendimento(
        resultado2.sucesso === true,
        "Iniciar atendimento do segundo paciente"
    );

    verificarAtendimento(
        resultado2.medico.id === m2.id,
        "Não selecionar médico que já está ocupado"
    );

    // 5. Concluir o primeiro atendimento.
    atendimentos.concluirAtendimento("A001");

    verificarAtendimento(
        atendimentos.buscarPorId("A001").status === "Concluído",
        "Concluir atendimento"
    );

    verificarAtendimento(
        pacientes.buscarPorId(p1.id).status === "Concluído",
        "Atualizar status do paciente após conclusão"
    );

    verificarAtendimento(
        medicos.buscarPorId(m1.id).consultasConcluidas === 1,
        "Incrementar contador de consultas concluídas"
    );

    verificarAtendimento(
        heapMedicos.contem(m1.id),
        "Retornar médico disponível ao Heap"
    );

    // 6. Cancelar o segundo atendimento.
    atendimentos.cancelarAtendimento("A002");

    verificarAtendimento(
        atendimentos.buscarPorId("A002").status === "Cancelado",
        "Cancelar atendimento em andamento"
    );

    verificarAtendimento(
        pacientes.buscarPorId(p2.id).status === "Cancelado",
        "Atualizar status do paciente após cancelamento"
    );

    verificarAtendimento(
        medicos.buscarPorId(m2.id).consultasConcluidas === 0,
        "Não incrementar consultas após cancelamento"
    );

    verificarAtendimento(
        heapMedicos.contem(m2.id),
        "Liberar médico após cancelamento"
    );

    // 7. Não permitir conclusão duplicada.
    let bloqueouConclusaoDuplicada = false;

    try {
        atendimentos.concluirAtendimento("A001");
    } catch (erro) {
        bloqueouConclusaoDuplicada = true;
    }

    verificarAtendimento(
        bloqueouConclusaoDuplicada,
        "Impedir conclusão duplicada"
    );

    // 8. Não permitir cancelamento duplicado.
    let bloqueouCancelamentoDuplicado = false;

    try {
        atendimentos.cancelarAtendimento("A002");
    } catch (erro) {
        bloqueouCancelamentoDuplicado = true;
    }

    verificarAtendimento(
        bloqueouCancelamentoDuplicado,
        "Impedir cancelamento duplicado"
    );

    // 9. Não permitir iniciar atendimento sem pacientes.
    const resultadoSemPaciente =
        atendimentos.iniciarProximoAtendimento();

    verificarAtendimento(
        resultadoSemPaciente.sucesso === false,
        "Identificar fila sem pacientes aguardando"
    );

    // 10. Não permitir atendimento com médico indisponível.
    const hashP2 = new TabelaHash();
    const arvoreP2 = new ArvoreAVL();
    const heapP2 = new HeapBinario();

    const hashM2 = new TabelaHash();
    const heapM2 = new HeapMedicos();
    const hashA2 = new TabelaHash();

    const pacientes2 = new PacienteService(hashP2, arvoreP2, heapP2);
    const medicos2 = new MedicoService(hashM2, heapM2);
    const fila2 = new FilaService(pacientes2);

    const atendimentos2 = new AtendimentoService(
        pacientes2,
        medicos2,
        fila2,
        hashA2
    );

    pacientes2.cadastrar("Paciente Teste", 1);
    medicos2.cadastrar("Médico Teste", "CRM-FICTICIO-103");

    medicos2.alterarDisponibilidade("M001", "Indisponível");

    const resultadoSemMedico =
        atendimentos2.iniciarProximoAtendimento();

    verificarAtendimento(
        resultadoSemMedico.sucesso === false,
        "Manter paciente aguardando quando não há médico disponível"
    );

    verificarAtendimento(
        heapP2.contem("P001"),
        "Preservar paciente na fila sem médico disponível"
    );

    console.log("====================================");
    console.log(" TESTES DOS ATENDIMENTOS CONCLUÍDOS!");
    console.log("====================================");
})();



console.log("====================================");
console.log("TESTES DE DESFAZER ATENDIMENTOS");
console.log("====================================");

function verificarDesfazer(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error("Teste de desfazer não aprovado: " + descricao);
    }

    console.log("APROVADO:", descricao);
}

// Cria estruturas isoladas para os testes.
const hashPacientesDesfazer = new TabelaHash();
const arvoreDesfazer = new ArvoreAVL();
const heapPacientesDesfazer = new HeapBinario();

const hashMedicosDesfazer = new TabelaHash();
const heapMedicosDesfazer = new HeapMedicos();

const hashAtendimentosDesfazer = new TabelaHash();

const pacientesDesfazer = new PacienteService(
    hashPacientesDesfazer,
    arvoreDesfazer,
    heapPacientesDesfazer
);

const medicosDesfazer = new MedicoService(
    hashMedicosDesfazer,
    heapMedicosDesfazer
);

const filaDesfazer = new FilaService(pacientesDesfazer);

const atendimentosDesfazer = new AtendimentoService(
    pacientesDesfazer,
    medicosDesfazer,
    filaDesfazer,
    hashAtendimentosDesfazer
);

// Cadastros iniciais.
const pDesfazer1 = pacientesDesfazer.cadastrar(
    "Paciente Teste 1",
    2
);

const pDesfazer2 = pacientesDesfazer.cadastrar(
    "Paciente Teste 2",
    3
);

const mDesfazer1 = medicosDesfazer.cadastrar(
    "Medico Teste 1",
    "CRM-TESTE-001"
);

const mDesfazer2 = medicosDesfazer.cadastrar(
    "Medico Teste 2",
    "CRM-TESTE-002"
);

// TESTE 1 — Desfazer início.
const inicioDesfazer =
    atendimentosDesfazer.iniciarProximoAtendimento();

verificarDesfazer(
    inicioDesfazer.sucesso === true,
    "Iniciar atendimento para testar desfazer"
);

const idPrimeiroAtendimento =
    inicioDesfazer.atendimento.id;

const idPrimeiroPaciente =
    inicioDesfazer.paciente.id;

const idPrimeiroMedico =
    inicioDesfazer.medico.id;

const resultadoDesfazerInicio =
    atendimentosDesfazer.desfazerUltimaOperacao();

verificarDesfazer(
    resultadoDesfazerInicio.sucesso === true,
    "Desfazer início do atendimento"
);

verificarDesfazer(
    pacientesDesfazer.buscarPorId(idPrimeiroPaciente).status === "Aguardando",
    "Paciente retorna para Aguardando"
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idPrimeiroMedico).status === "Disponível",
    "Médico retorna para Disponível"
);

verificarDesfazer(
    atendimentosDesfazer.buscarPorId(idPrimeiroAtendimento) === null,
    "Atendimento iniciado é removido do registro"
);

// TESTE 2 — Desfazer conclusão.
const inicioConclusao =
    atendimentosDesfazer.iniciarProximoAtendimento();

const idAtendimentoConclusao =
    inicioConclusao.atendimento.id;

const idPacienteConclusao =
    inicioConclusao.paciente.id;

const idMedicoConclusao =
    inicioConclusao.medico.id;

atendimentosDesfazer.concluirAtendimento(
    idAtendimentoConclusao
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idMedicoConclusao).consultasConcluidas === 1,
    "Conclusão incrementa o contador do médico"
);

atendimentosDesfazer.desfazerUltimaOperacao();

verificarDesfazer(
    atendimentosDesfazer.buscarPorId(idAtendimentoConclusao).status === "Em atendimento",
    "Desfazer conclusão restaura o atendimento"
);

verificarDesfazer(
    pacientesDesfazer.buscarPorId(idPacienteConclusao).status === "Em atendimento",
    "Desfazer conclusão restaura o paciente"
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idMedicoConclusao).status === "Em atendimento",
    "Desfazer conclusão restaura o médico ocupado"
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idMedicoConclusao).consultasConcluidas === 0,
    "Desfazer conclusão restaura o contador"
);

// TESTE 3 — Desfazer cancelamento.
const inicioCancelamento =
    atendimentosDesfazer.iniciarProximoAtendimento();

const idAtendimentoCancelamento =
    inicioCancelamento.atendimento.id;

const idPacienteCancelamento =
    inicioCancelamento.paciente.id;

const idMedicoCancelamento =
    inicioCancelamento.medico.id;

atendimentosDesfazer.cancelarAtendimento(
    idAtendimentoCancelamento
);

atendimentosDesfazer.desfazerUltimaOperacao();

verificarDesfazer(
    atendimentosDesfazer.buscarPorId(idAtendimentoCancelamento).status === "Em atendimento",
    "Desfazer cancelamento restaura o atendimento"
);

verificarDesfazer(
    pacientesDesfazer.buscarPorId(idPacienteCancelamento).status === "Em atendimento",
    "Desfazer cancelamento restaura o paciente"
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idMedicoCancelamento).status === "Em atendimento",
    "Desfazer cancelamento restaura o médico ocupado"
);

verificarDesfazer(
    medicosDesfazer.buscarPorId(idMedicoCancelamento).consultasConcluidas === 0,
    "Cancelamento desfeito não altera consultas concluídas"
);

// TESTE 4 — Histórico vazio.
const atendimentoSemHistorico = new AtendimentoService(
    pacientesDesfazer,
    medicosDesfazer,
    filaDesfazer,
    hashAtendimentosDesfazer
);

const resultadoSemHistorico =
    atendimentoSemHistorico.desfazerUltimaOperacao();

verificarDesfazer(
    resultadoSemHistorico.sucesso === false,
    "Impede desfazer quando não existem operações"
);



console.log("====================================");
console.log("TESTES DO HISTÓRICO");
console.log("====================================");

function verificarHistorico(condicao, descricao) {
    if (!condicao) {
        console.error("FALHOU:", descricao);
        throw new Error(
            "Teste do histórico não aprovado: " + descricao
        );
    }

    console.log("APROVADO:", descricao);
}

// Cria estruturas independentes para os testes.
const hashPacientesHistorico = new TabelaHash();
const arvoreHistorico = new ArvoreAVL();
const heapPacientesHistorico = new HeapBinario();

const hashMedicosHistorico = new TabelaHash();
const heapMedicosHistorico = new HeapMedicos();

const hashAtendimentosHistorico = new TabelaHash();

const pacientesHistorico = new PacienteService(
    hashPacientesHistorico,
    arvoreHistorico,
    heapPacientesHistorico
);

const medicosHistorico = new MedicoService(
    hashMedicosHistorico,
    heapMedicosHistorico
);

const filaHistorico = new FilaService(
    pacientesHistorico
);

const atendimentosHistorico = new AtendimentoService(
    pacientesHistorico,
    medicosHistorico,
    filaHistorico,
    hashAtendimentosHistorico
);

const historico = new HistoricoService(
    pacientesHistorico,
    medicosHistorico,
    atendimentosHistorico
);

// Cadastra pacientes e médicos.
const pacienteHistorico1 =
    pacientesHistorico.cadastrar("Paciente Histórico 1", 2);

const pacienteHistorico2 =
    pacientesHistorico.cadastrar("Paciente Histórico 2", 3);

const medicoHistorico1 =
    medicosHistorico.cadastrar(
        "Médico Histórico 1",
        "CRM-HIST-001"
    );

const medicoHistorico2 =
    medicosHistorico.cadastrar(
        "Médico Histórico 2",
        "CRM-HIST-002"
    );

// TESTE 1 — Consulta por ID.
const inicioHistorico1 =
    atendimentosHistorico.iniciarProximoAtendimento();

verificarHistorico(
    inicioHistorico1.sucesso,
    "Iniciar atendimento para consulta no histórico"
);

const idHistorico1 = inicioHistorico1.atendimento.id;

const consultaHistorico =
    historico.buscarAtendimentoPorId(idHistorico1);

verificarHistorico(
    consultaHistorico !== null,
    "Buscar atendimento pelo ID"
);

verificarHistorico(
    consultaHistorico.atendimento.id === idHistorico1,
    "Retornar o atendimento correto"
);

verificarHistorico(
    consultaHistorico.paciente !== null &&
    consultaHistorico.medico !== null,
    "Retornar paciente e médico vinculados"
);

verificarHistorico(
    historico.buscarAtendimentoPorId("A999") === null,
    "Retornar null para atendimento inexistente"
);

// TESTE 2 — Conclusão e histórico de concluídos.
atendimentosHistorico.concluirAtendimento(idHistorico1);

const concluidosHistorico =
    historico.listarAtendimentosConcluidos();

verificarHistorico(
    concluidosHistorico.length === 1,
    "Listar atendimentos concluídos"
);

verificarHistorico(
    concluidosHistorico[0].id === idHistorico1,
    "Identificar corretamente o atendimento concluído"
);

// TESTE 3 — Consulta cronológica dos pacientes.
const pacientesEmOrdem =
    historico.listarPacientesCronologicamente();

verificarHistorico(
    pacientesEmOrdem.length === 2,
    "Listar todos os pacientes cronologicamente"
);

let ordemCronologicaCorreta = true;

for (let i = 1; i < pacientesEmOrdem.length; i++) {
    if (
        pacientesEmOrdem[i - 1].chegada >
        pacientesEmOrdem[i].chegada
    ) {
        ordemCronologicaCorreta = false;
    }
}

verificarHistorico(
    ordemCronologicaCorreta,
    "Manter pacientes em ordem de chegada"
);

// TESTE 4 — Consultas por médico.
const consultasPorMedico =
    historico.listarConsultasPorMedico();

verificarHistorico(
    consultasPorMedico.length === 2,
    "Listar os médicos cadastrados"
);

const medicoComConsulta =
    consultasPorMedico.find(
        medico => medico.id === medicoHistorico1.id
    );

verificarHistorico(
    medicoComConsulta !== undefined,
    "Localizar médico no relatório"
);

verificarHistorico(
    medicoComConsulta.consultasConcluidas === 1,
    "Contabilizar consulta concluída por médico"
);

// TESTE 5 — Quantidades.
verificarHistorico(
    historico.quantidadeAtendimentos() === 1,
    "Consultar quantidade total de atendimentos"
);

verificarHistorico(
    historico.quantidadeAtendimentosConcluidos() === 1,
    "Consultar quantidade de atendimentos concluídos"
);

// TESTE 6 — Cancelamento não entra nos concluídos.
const inicioHistorico2 =
    atendimentosHistorico.iniciarProximoAtendimento();

atendimentosHistorico.cancelarAtendimento(
    inicioHistorico2.atendimento.id
);

verificarHistorico(
    historico.listarAtendimentosConcluidos().length === 1,
    "Não incluir atendimentos cancelados na lista de concluídos"
);

verificarHistorico(
    historico.quantidadeAtendimentos() === 2,
    "Contabilizar também atendimentos cancelados no total"
);

console.log("====================================");
console.log("TESTES DO HISTÓRICO CONCLUÍDOS!");
console.log("====================================");
