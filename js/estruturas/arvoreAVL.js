
/*
 * SIGAE WEB
 * Estrutura de Dados: Árvore AVL
 *
 * Implementação própria com:
 * - Inserção;
 * - Busca;
 * - Remoção;
 * - Rotações simples e duplas;
 * - Percurso em ordem;
 * - Controle automático de balanceamento;
 * - Histórico das últimas 30 operações;
 * - Registro dos nós visitados;
 * - Registro das rotações realizadas.
 */

// ======================================================
// NÓ DA ÁRVORE AVL
// ======================================================

class NoAVL {

    constructor(chave, valor) {
        this.chave = chave;
        this.valor = valor;
        this.esquerda = null;
        this.direita = null;
        this.altura = 1;
    }

}


// ======================================================
// ÁRVORE AVL
// ======================================================

class ArvoreAVL {

    constructor() {
        this.raiz = null;
        this.tamanho = 0;

        // Histórico das operações.
        this.historico = [];

        // Operação atualmente em execução.
        this.operacaoAtual = null;

        // Limite de registros do histórico.
        this.limiteHistorico = 30;
    }


    // ==================================================
    // CONTROLE DE ALTURA
    // ==================================================

    altura(no) {
        return no === null ? 0 : no.altura;
    }


    atualizarAltura(no) {

        no.altura = 1 + Math.max(
            this.altura(no.esquerda),
            this.altura(no.direita)
        );

    }


    fatorBalanceamento(no) {

        if (no === null) return 0;

        return this.altura(no.esquerda) -
               this.altura(no.direita);

    }


    // ==================================================
    // HISTÓRICO
    // ==================================================

    iniciarOperacao(tipo, chave) {

        this.operacaoAtual = {
            tipo,
            chave,
            caminho: [],
            rotacoes: [],
            resultado: null,
            detalhes: "",
            data: new Date().toLocaleTimeString("pt-BR")
        };

    }


    registrarVisita(no, direcao = "encontrado") {

        if (!this.operacaoAtual || !no) return;

        this.operacaoAtual.caminho.push({
            chave: no.chave,
            direcao
        });

    }


    registrarRotacao(tipo, chave) {

        if (!this.operacaoAtual) return;

        this.operacaoAtual.rotacoes.push({
            tipo,
            chave
        });

    }


    finalizarOperacao(resultado, detalhes = "") {

        if (!this.operacaoAtual) return;

        this.operacaoAtual.resultado = resultado;
        this.operacaoAtual.detalhes = detalhes;

        this.historico.unshift({
            ...this.operacaoAtual,
            caminho: [...this.operacaoAtual.caminho],
            rotacoes: [...this.operacaoAtual.rotacoes]
        });

        // Mantém somente as últimas 30 operações.
        if (this.historico.length > this.limiteHistorico) {
            this.historico.pop();
        }

        this.operacaoAtual = null;

    }


    obterHistorico() {

        return this.historico.map(operacao => ({
            ...operacao,
            caminho: operacao.caminho.map(no => ({ ...no })),
            rotacoes: operacao.rotacoes.map(rotacao => ({ ...rotacao }))
        }));

    }


    limparHistorico() {

        this.historico = [];
        this.operacaoAtual = null;

    }


    // ==================================================
    // ROTAÇÕES
    // ==================================================

    rotacaoDireita(y) {

        const x = y.esquerda;
        const subArvore = x.direita;

        x.direita = y;
        y.esquerda = subArvore;

        this.atualizarAltura(y);
        this.atualizarAltura(x);

        this.registrarRotacao("Rotação à direita", y.chave);

        return x;

    }


    rotacaoEsquerda(x) {

        const y = x.direita;
        const subArvore = y.esquerda;

        y.esquerda = x;
        x.direita = subArvore;

        this.atualizarAltura(x);
        this.atualizarAltura(y);

        this.registrarRotacao("Rotação à esquerda", x.chave);

        return y;

    }


    // ==================================================
    // BALANCEAMENTO
    // ==================================================

    balancear(no) {

        if (no === null) return null;

        this.atualizarAltura(no);

        const fator = this.fatorBalanceamento(no);


        // CASO ESQUERDA-ESQUERDA (LL)
        if (fator > 1) {

            if (this.fatorBalanceamento(no.esquerda) < 0) {

                // CASO ESQUERDA-DIREITA (LR)
                this.registrarRotacao("Caso LR", no.chave);

                no.esquerda = this.rotacaoEsquerda(no.esquerda);

            } else {

                this.registrarRotacao("Caso LL", no.chave);

            }

            return this.rotacaoDireita(no);

        }


        // CASO DIREITA-DIREITA (RR)
        if (fator < -1) {

            if (this.fatorBalanceamento(no.direita) > 0) {

                // CASO DIREITA-ESQUERDA (RL)
                this.registrarRotacao("Caso RL", no.chave);

                no.direita = this.rotacaoDireita(no.direita);

            } else {

                this.registrarRotacao("Caso RR", no.chave);

            }

            return this.rotacaoEsquerda(no);

        }

        return no;

    }


    // ==================================================
    // INSERÇÃO
    // ==================================================

    inserir(chave, valor) {

        if (chave === null || chave === undefined) {
            throw new Error("A chave não pode ser vazia.");
        }

        this.iniciarOperacao("Inserção", chave);

        const resultado = { inserido: false };

        this.raiz = this.inserirNo(
            this.raiz,
            chave,
            valor,
            resultado
        );

        if (resultado.inserido) {

            this.tamanho++;

            this.finalizarOperacao(
                "Sucesso",
                "Registro inserido na árvore."
            );

        } else {

            this.finalizarOperacao(
                "Não realizado",
                "Já existe um registro com essa chave."
            );

        }

        return resultado.inserido;

    }


    inserirNo(no, chave, valor, resultado) {

        if (no === null) {

            resultado.inserido = true;

            return new NoAVL(chave, valor);

        }


        if (chave < no.chave) {

            this.registrarVisita(no, "esquerda");

            no.esquerda = this.inserirNo(
                no.esquerda,
                chave,
                valor,
                resultado
            );

        } else if (chave > no.chave) {

            this.registrarVisita(no, "direita");

            no.direita = this.inserirNo(
                no.direita,
                chave,
                valor,
                resultado
            );

        } else {

            this.registrarVisita(no, "chave duplicada");

            return no;

        }

        return this.balancear(no);

    }


    // ==================================================
    // BUSCA
    // ==================================================

    buscar(chave) {

        this.iniciarOperacao("Busca", chave);

        let atual = this.raiz;

        while (atual !== null) {

            if (chave === atual.chave) {

                this.registrarVisita(atual, "encontrado");

                this.finalizarOperacao(
                    "Encontrado",
                    "Registro localizado na árvore."
                );

                return atual.valor;

            }


            if (chave < atual.chave) {

                this.registrarVisita(atual, "esquerda");

                atual = atual.esquerda;

            } else {

                this.registrarVisita(atual, "direita");

                atual = atual.direita;

            }

        }


        this.finalizarOperacao(
            "Não encontrado",
            "Nenhum registro possui essa chave."
        );

        return null;

    }


    // ==================================================
    // VERIFICAÇÃO DE EXISTÊNCIA
    // ==================================================

    contem(chave) {

        let atual = this.raiz;

        while (atual !== null) {

            if (chave === atual.chave) {
                return true;
            }

            atual = chave < atual.chave
                ? atual.esquerda
                : atual.direita;

        }

        return false;

    }


    // ==================================================
    // REMOÇÃO
    // ==================================================

    remover(chave) {

        this.iniciarOperacao("Remoção", chave);

        const resultado = { removido: false };

        this.raiz = this.removerNo(
            this.raiz,
            chave,
            resultado
        );


        if (resultado.removido) {

            this.tamanho--;

            this.finalizarOperacao(
                "Sucesso",
                "Registro removido da árvore."
            );

        } else {

            this.finalizarOperacao(
                "Não encontrado",
                "Não foi possível remover: chave inexistente."
            );

        }

        return resultado.removido;

    }


    removerNo(no, chave, resultado) {

        if (no === null) {
            return null;
        }


        if (chave < no.chave) {

            this.registrarVisita(no, "esquerda");

            no.esquerda = this.removerNo(
                no.esquerda,
                chave,
                resultado
            );

        } else if (chave > no.chave) {

            this.registrarVisita(no, "direita");

            no.direita = this.removerNo(
                no.direita,
                chave,
                resultado
            );

        } else {

            this.registrarVisita(no, "encontrado");

            resultado.removido = true;


            // Nó sem filho à esquerda.
            if (no.esquerda === null) {
                return no.direita;
            }


            // Nó sem filho à direita.
            if (no.direita === null) {
                return no.esquerda;
            }


            // Nó com dois filhos:
            // encontra o menor nó da subárvore direita.
            const sucessor = this.menorNo(no.direita);

            no.chave = sucessor.chave;
            no.valor = sucessor.valor;


            // Remove o sucessor sem alterar o contador novamente.
            no.direita = this.removerSucessor(
                no.direita,
                sucessor.chave
            );

        }

        return this.balancear(no);

    }


    // ==================================================
    // MENOR NÓ
    // ==================================================

    menorNo(no) {

        let atual = no;

        while (atual.esquerda !== null) {

            this.registrarVisita(atual, "esquerda");

            atual = atual.esquerda;

        }

        return atual;

    }


    // ==================================================
    // REMOÇÃO DO SUCESSOR
    // ==================================================

    removerSucessor(no, chave) {

        if (no === null) return null;


        if (chave < no.chave) {

            no.esquerda = this.removerSucessor(
                no.esquerda,
                chave
            );

        } else if (chave > no.chave) {

            no.direita = this.removerSucessor(
                no.direita,
                chave
            );

        } else {

            return no.direita;

        }

        return this.balancear(no);

    }


    // ==================================================
    // PERCURSO EM ORDEM
    // ==================================================

    emOrdem() {

        const resultado = [];

        this.percorrerEmOrdem(this.raiz, resultado);

        return resultado;

    }


    percorrerEmOrdem(no, resultado) {

        if (no === null) return;

        this.percorrerEmOrdem(no.esquerda, resultado);

        resultado.push({
            chave: no.chave,
            valor: no.valor
        });

        this.percorrerEmOrdem(no.direita, resultado);

    }


    // ==================================================
    // LIMPEZA DA ÁRVORE
    // ==================================================

    limpar() {

        this.raiz = null;
        this.tamanho = 0;

    }

}
