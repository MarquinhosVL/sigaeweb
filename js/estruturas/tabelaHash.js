
/*
 * SIGAE WEB
 * Estrutura de Dados: Tabela Hash
 *
 * Implementação própria utilizando:
 * - Função hash;
 * - Tratamento de colisões por encadeamento;
 * - Redimensionamento automático;
 * - Inserção, busca, atualização e remoção;
 * - Histórico explicativo das operações.
 */

class NoHash {
    constructor(chave, valor) {
        this.chave = String(chave);
        this.valor = valor;
        this.proximo = null;
    }
}

class TabelaHash {
    constructor(capacidadeInicial = 11) {
        if (!Number.isInteger(capacidadeInicial) || capacidadeInicial < 1) {
            throw new Error("A capacidade inicial deve ser um número inteiro positivo.");
        }

        this.capacidade = capacidadeInicial;
        this.tabela = new Array(this.capacidade).fill(null);
        this.tamanho = 0;
        this.fatorCargaMaximo = 0.75;

        // Histórico das operações da tabela.
        this.historicoOperacoes = [];
        this.limiteHistorico = 30;
    }

    // ==========================================
    // REGISTRO DO HISTÓRICO
    // ==========================================

    registrarOperacao(tipo, detalhes = {}) {
        const operacao = {
            tipo,
            detalhes,
            data: new Date().toLocaleTimeString("pt-BR")
        };

        this.historicoOperacoes.unshift(operacao);

        if (this.historicoOperacoes.length > this.limiteHistorico) {
            this.historicoOperacoes.pop();
        }
    }

    obterHistorico() {
        return this.historicoOperacoes.map(operacao => ({
            ...operacao,
            detalhes: { ...operacao.detalhes }
        }));
    }

    limparHistorico() {
        this.historicoOperacoes = [];
    }

    // ==========================================
    // FUNÇÃO HASH
    // ==========================================

    funcaoHash(chave) {
        const texto = String(chave);
        let hash = 0;

        for (let i = 0; i < texto.length; i++) {
            hash = (hash * 31 + texto.charCodeAt(i)) % this.capacidade;
        }

        return hash;
    }

    // ==========================================
    // INSERÇÃO
    // ==========================================

    inserir(chave, valor) {
        if (chave === undefined || chave === null || String(chave).length === 0) {
            throw new Error("A chave não pode ser vazia.");
        }

        const chaveTexto = String(chave);

        if (this.contem(chaveTexto)) {
            this.registrarOperacao("Inserção recusada", {
                chave: chaveTexto,
                motivo: "A chave já existe na tabela."
            });

            return false;
        }

        // Verifica necessidade de redimensionamento.
        if ((this.tamanho + 1) / this.capacidade > this.fatorCargaMaximo) {
            this.redimensionar(this.capacidade * 2);
        }

        const indice = this.funcaoHash(chaveTexto);

        let quantidadeColisoes = 0;
        let atual = this.tabela[indice];

        if (atual !== null) {
            while (atual !== null) {
                quantidadeColisoes++;
                atual = atual.proximo;
            }
        }

        const novoNo = new NoHash(chaveTexto, valor);

        if (this.tabela[indice] === null) {
            this.tabela[indice] = novoNo;
        } else {
            atual = this.tabela[indice];

            while (atual.proximo !== null) {
                atual = atual.proximo;
            }

            atual.proximo = novoNo;
        }

        this.tamanho++;

        this.registrarOperacao("Inserção", {
            chave: chaveTexto,
            indice,
            colisao: quantidadeColisoes > 0,
            quantidadeColisoes,
            tamanho: this.tamanho,
            capacidade: this.capacidade,
            mensagem: quantidadeColisoes > 0
                ? "Colisão detectada. Elemento adicionado ao encadeamento."
                : "Elemento inserido diretamente na posição."
        });

        return true;
    }

    // ==========================================
    // BUSCA
    // ==========================================

    buscar(chave) {
        if (chave === undefined || chave === null) {
            return null;
        }

        const chaveTexto = String(chave);
        const indice = this.funcaoHash(chaveTexto);

        let atual = this.tabela[indice];
        let elementosVerificados = 0;

        while (atual !== null) {
            elementosVerificados++;

            if (atual.chave === chaveTexto) {
                this.registrarOperacao("Busca", {
                    chave: chaveTexto,
                    indice,
                    encontrado: true,
                    elementosVerificados,
                    mensagem: "Chave encontrada na tabela."
                });

                return atual.valor;
            }

            atual = atual.proximo;
        }

        this.registrarOperacao("Busca", {
            chave: chaveTexto,
            indice,
            encontrado: false,
            elementosVerificados,
            mensagem: "Chave não encontrada na tabela."
        });

        return null;
    }

    // ==========================================
    // VERIFICAR EXISTÊNCIA
    // ==========================================

    contem(chave) {
        if (chave === undefined || chave === null) {
            return false;
        }

        const chaveTexto = String(chave);
        const indice = this.funcaoHash(chaveTexto);
        let atual = this.tabela[indice];

        while (atual !== null) {
            if (atual.chave === chaveTexto) {
                return true;
            }

            atual = atual.proximo;
        }

        return false;
    }

    // ==========================================
    // ATUALIZAÇÃO
    // ==========================================

    atualizar(chave, novoValor) {
        if (chave === undefined || chave === null) {
            return false;
        }

        const chaveTexto = String(chave);
        const indice = this.funcaoHash(chaveTexto);
        let atual = this.tabela[indice];
        let elementosVerificados = 0;

        while (atual !== null) {
            elementosVerificados++;

            if (atual.chave === chaveTexto) {
                atual.valor = novoValor;

                this.registrarOperacao("Atualização", {
                    chave: chaveTexto,
                    indice,
                    elementosVerificados,
                    mensagem: "Valor atualizado com sucesso."
                });

                return true;
            }

            atual = atual.proximo;
        }

        this.registrarOperacao("Atualização recusada", {
            chave: chaveTexto,
            indice,
            elementosVerificados,
            mensagem: "Chave não encontrada."
        });

        return false;
    }

    // ==========================================
    // REMOÇÃO
    // ==========================================

    remover(chave) {
        if (chave === undefined || chave === null) {
            return false;
        }

        const chaveTexto = String(chave);
        const indice = this.funcaoHash(chaveTexto);

        let atual = this.tabela[indice];
        let anterior = null;
        let elementosVerificados = 0;

        while (atual !== null) {
            elementosVerificados++;

            if (atual.chave === chaveTexto) {
                if (anterior === null) {
                    this.tabela[indice] = atual.proximo;
                } else {
                    anterior.proximo = atual.proximo;
                }

                this.tamanho--;

                this.registrarOperacao("Remoção", {
                    chave: chaveTexto,
                    indice,
                    elementosVerificados,
                    tamanho: this.tamanho,
                    mensagem: "Elemento removido do encadeamento."
                });

                return true;
            }

            anterior = atual;
            atual = atual.proximo;
        }

        this.registrarOperacao("Remoção recusada", {
            chave: chaveTexto,
            indice,
            elementosVerificados,
            mensagem: "Chave não encontrada."
        });

        return false;
    }

    // ==========================================
    // REDIMENSIONAMENTO
    // ==========================================

    redimensionar(novaCapacidade) {
        const tabelaAntiga = this.tabela;
        const capacidadeAnterior = this.capacidade;

        this.capacidade = novaCapacidade;
        this.tabela = new Array(this.capacidade).fill(null);

        const tamanhoAnterior = this.tamanho;
        this.tamanho = 0;

        let elementosRedistribuidos = 0;

        for (let i = 0; i < tabelaAntiga.length; i++) {
            let atual = tabelaAntiga[i];

            while (atual !== null) {
                this.inserirSemRedimensionar(atual.chave, atual.valor);

                elementosRedistribuidos++;
                atual = atual.proximo;
            }
        }

        this.tamanho = tamanhoAnterior;

        this.registrarOperacao("Redimensionamento", {
            capacidadeAnterior,
            novaCapacidade,
            elementosRedistribuidos,
            mensagem: "Elementos redistribuídos conforme a nova capacidade."
        });
    }

    inserirSemRedimensionar(chave, valor) {
        const indice = this.funcaoHash(chave);
        const novoNo = new NoHash(chave, valor);

        if (this.tabela[indice] === null) {
            this.tabela[indice] = novoNo;
        } else {
            let atual = this.tabela[indice];

            while (atual.proximo !== null) {
                atual = atual.proximo;
            }

            atual.proximo = novoNo;
        }
    }

    // ==========================================
    // LISTAGEM
    // ==========================================

    listar() {
        const elementos = [];

        for (let i = 0; i < this.capacidade; i++) {
            let atual = this.tabela[i];

            while (atual !== null) {
                elementos.push({
                    chave: atual.chave,
                    valor: atual.valor
                });

                atual = atual.proximo;
            }
        }

        return elementos;
    }

    // ==========================================
    // LIMPEZA
    // ==========================================

    limpar() {
        this.tabela = new Array(this.capacidade).fill(null);
        this.tamanho = 0;
    }
}
