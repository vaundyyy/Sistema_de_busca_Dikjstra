# SISTEMA DE BUSCA - DIJKSTRA
=========================================
/ \------------------------------------,
\_,|                                   |
   |  Simulador de Rotas Interativo    |
   |  (Algoritmo de Dijkstra)          |
   |  ,---------------------------------
\_/____________________________________/

## Sobre o Projeto

Este projeto é um simulador de rotas projetado para visualizar e interagir com grafos em tempo real. O sistema aplica o algoritmo de Dijkstra para encontrar o menor caminho entre dois pontos (nós) de um mapa, levando em consideração variáveis como distância e tempo. 

Desenvolvido com foco em performance e usabilidade, o simulador serve como uma excelente ferramenta de demonstração para Matemática Computacional e Teoria dos Grafos.

## Funcionalidades Principais

* Interatividade Avançada: Nós e arestas renderizados em um canvas interativo. Os pontos do mapa podem ser arrastados livremente para ajustar a geometria do grafo.
* Dijkstra Otimizado: O cálculo do caminho mínimo é processado instantaneamente utilizando uma estrutura de Fila de Prioridade (Min-Heap), reduzindo a complexidade de O(V^2) para O((V+E) log V).
* Edição de Mapa em Tempo Real:
  - Ferramentas de Construção: Modo de inserção para adicionar novas interseções (nós) e conectar ruas (arestas).
  - Remoção de Elementos: Exclusão de rotas e nós existentes.
  - Edição de Pesos: Alteração inline (com duplo clique) dos valores de distância (km) e tempo (min) das arestas.
  - Interdições e Obstáculos: Clique em uma rua para bloqueá-la (indicada por um tracejado vermelho), forçando o algoritmo a recalcular uma rota alternativa imediatamente.
* Feedback Visual: Animação de traçado ao encontrar o caminho ideal e efeitos visuais (hover) nos elementos interativos.
* UI/UX Premium: Interface com tema "Liquid Glass" (estilo Apple), painéis translúcidos, esquema de cores escuro com destaques em verde esmeralda e azul.
* Responsividade: Layout inteiramente adaptado para dispositivos móveis, com prevenção de scroll acidental durante o arraste de nós.

## Tecnologias e Arquitetura

O projeto foi construído utilizando um ecossistema moderno focado em performance no lado do cliente:

* React (Renderização de componentes e gerenciamento de estado)
* TypeScript (Tipagem estática e segurança de código)
* Vite (Ferramenta de build e servidor de desenvolvimento ultrarrápido)
* Tailwind CSS (Estilização utilitária e efeitos translúcidos)
* Algoritmos Essenciais: Busca de menor caminho (Dijkstra) e Estruturas de Dados Otimizadas (Mapas e Min-Heap).

## Nota sobre o Desenvolvimento

Este projeto foi desenvolvido com o auxílio de ferramentas de Inteligência Artificial (como o Lovable e LLMs auxiliares) para acelerar a prototipagem da interface de usuário (UI) e estruturar a base lógica do algoritmo. 

As IAs foram utilizadas como ferramentas de "copiloto". A arquitetura final, orquestração dos componentes, resolução de dependências de ambiente e a validação teórica do funcionamento do algoritmo de Dijkstra foram revisadas e conduzidas pelo autor para garantir o cumprimento rigoroso dos requisitos acadêmicos da disciplina.

## Como Executar Localmente

Siga as etapas abaixo para rodar o projeto na sua máquina:

1. Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.
2. Clone o repositório ou extraia os arquivos do projeto em um diretório local.
3. Abra o terminal na raiz do projeto e instale as dependências:
```bash
   npm install