# SIGAE WEB — Sistema de Gestão de Emergências

## 1. Sobre o projeto

O **SIGAE WEB** é um projeto acadêmico desenvolvido com o objetivo de aplicar conceitos de Estruturas de Dados na organização e no gerenciamento de pacientes, médicos, filas de espera e atendimentos em um ambiente de gestão de emergências.

A aplicação permite cadastrar pacientes e médicos, organizar a fila de espera conforme a classificação de risco, gerenciar atendimentos e consultar históricos.

O sistema foi desenvolvido utilizando HTML, CSS e JavaScript puro, sem dependência de bibliotecas externas, com funcionamento local e armazenamento de dados no navegador.

## 2. Objetivos

- Aplicar estruturas de dados em um cenário prático.
- Organizar pacientes conforme critérios de prioridade.
- Gerenciar a disponibilidade dos médicos.
- Demonstrar a integração entre diferentes estruturas de dados.
- Permitir a visualização e experimentação dos algoritmos implementados.

## 3. Tecnologias utilizadas

- **HTML5:** estrutura das páginas.
- **CSS3:** estilização e organização visual.
- **JavaScript:** implementação das funcionalidades e estruturas de dados.
- **localStorage:** armazenamento local das informações.
- **Visual Studio Code:** ambiente de desenvolvimento.

Não são necessárias bibliotecas externas ou conexão com a internet para executar o sistema.

## 4. Estruturas de dados implementadas

O projeto utiliza quatro estruturas principais:

| Estrutura | Aplicação no sistema |
|---|---|
| Tabela Hash | Armazenamento e busca de pacientes, médicos e atendimentos por identificador. Tratamento de colisões por encadeamento separado |
| Árvore AVL | Organização cronológica dos pacientes. |
| Heap Binário de Pacientes | Organização da fila conforme a prioridade de atendimento. |
| Heap Binário de Médicos | Organização dos médicos disponíveis para receber atendimentos. |

### 4.1. Critérios de prioridade

**Pacientes:**
1. Menor número de risco primeiro.
2. Chegada mais antiga em caso de empate.
3. Menor identificador como último critério.

**Médicos:**
1. Menor quantidade de consultas concluídas.
2. Maior tempo desde a última atribuição em caso de empate.
3. Menor identificador como último critério.

## 5. Funcionalidades

O sistema principal possui:

- Dashboard com indicadores gerais.
- Cadastro e gerenciamento de pacientes.
- Classificação de risco de pacientes.
- Cadastro e gerenciamento de médicos.
- Fila de espera organizada por prioridade.
- Gerenciamento de atendimentos.
- Conclusão e cancelamento de atendimentos.
- Histórico de operações.
- Armazenamento local dos dados.

## 6. Laboratório de Estruturas de Dados

O projeto também possui um laboratório específico para visualizar e experimentar as estruturas implementadas.

O laboratório apresenta dois modos:

**Modo Dados do SIGAE**
- Exibe uma cópia dos dados existentes no sistema principal.
- Permite visualizar as estruturas sem alterar os registros reais.

**Modo Laboratório Independente**
- Utiliza dados fictícios.
- Permite cadastrar e remover pacientes e médicos.
- Atualiza as visualizações das estruturas em tempo real.
- Apresenta históricos de operações.

As estruturas disponíveis para visualização são:
- Tabela Hash;
- Árvore AVL;
- Heap de Pacientes;
- Heap de Médicos.

## 7. Organização do projeto

```text
SIGAE WEB/
│
├── index.html
├── laboratorio.html
├── testes.html
├── README.md
│
├── css/
│   ├── style.css
│   └── laboratorio.css
│
└── js/
    ├── app.js
    ├── laboratorio.js
    ├── testes.js
    │
    ├── estruturas/
    │   ├── tabelaHash.js
    │   ├── arvoreAVL.js
    │   ├── heapBinario.js
    │   └── heapMedicos.js
    │
    ├── modelos/
    │   ├── Paciente.js
    │   ├── Medico.js
    │   └── Atendimento.js
    │
    └── servicos/
        ├── pacienteService.js
        ├── medicoService.js
        ├── filaService.js
        ├── atendimentoService.js
        ├── historicoService.js
        └── armazenamentoService.js
```

## 8. Como executar

O SIGAE WEB funciona localmente, sem necessidade de instalação de dependências.

**Passo a passo:**

1. Baixe ou extraia os arquivos do projeto.
2. Mantenha a organização original das pastas e arquivos.
3. Abra a pasta do projeto no Visual Studio Code ou em outro editor.
4. Localize o arquivo `index.html`.
5. Abra o arquivo em um navegador, como Google Chrome, Microsoft Edge ou Firefox.

Para acessar o laboratório, abra o arquivo `laboratorio.html`. Para executar a suíte de testes automatizados, abra `testes.html` e consulte o Console do navegador (F12).

**Importante:** mantenha os arquivos JavaScript e CSS nos diretórios originais, pois as páginas dependem desses caminhos para funcionar corretamente.

**OBS:** a persistência do localStorage pode depender da origem utilizada para abrir os arquivos. Se houver algum problema ao abrir diretamente pelo arquivo HTML, pode ser necessário utilizar um servidor local.

## 9. Armazenamento dos dados

O sistema utiliza o `localStorage` do navegador para armazenar os registros.

Isso permite que os dados permaneçam disponíveis após atualizar ou fechar a página, desde que o armazenamento do navegador não seja apagado.

O armazenamento é local, portanto os dados não são compartilhados automaticamente entre computadores ou navegadores diferentes.

## 10. Requisitos

- Computador com navegador moderno.
- Google Chrome, Microsoft Edge ou Firefox.
- Arquivos do projeto extraídos e organizados corretamente.
- JavaScript habilitado no navegador.

Não é necessário:
- Banco de dados externo.
- Servidor remoto.
- Instalação de bibliotecas.
- Conexão com a internet para o funcionamento local.

## 11. Finalidade acadêmica

Este projeto foi desenvolvido com finalidade acadêmica, buscando demonstrar a aplicação de estruturas de dados e algoritmos em um sistema de gerenciamento de emergências.

Os registros e dados utilizados são destinados à demonstração das funcionalidades do sistema. A aplicação não deve ser utilizada para gerenciamento de emergências reais.

## 12. Autoria

**Projeto:** SIGAE WEB — Sistema de Gestão de Emergências.

**Desenvolvimento:** Danyel Damazio Ramos, Marcos Vinícius Leão da Costa e Matheus Jales Gomes Martins.

**Natureza:** Projeto acadêmico.

---

**SIGAE WEB — Organização, prioridade e gerenciamento de emergências por meio de estruturas de dados.**
