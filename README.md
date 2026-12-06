# 🏥 SBAR+ Web

> Plataforma web (PWA) de passagem de plantão hospitalar baseada na metodologia **SBAR** (*Situation, Background, Assessment, Recommendation*), com monitoramento de pendências clínicas, escore **NEWS2**, controle de **HGT** e o assistente de inteligência artificial **Aurora AI**.

---

## 📌 Sumário

- [💡 Sobre o Projeto](#-sobre-o-projeto)
- [✨ Funcionalidades Principais](#-funcionalidades-principais)
- [🛠️ Tecnologias e Dependências](#️-tecnologias-e-dependências)
- [📁 Estrutura do Projeto](#-estrutura-do-projeto)
- [🔄 Rotas e Arquitetura](#-rotas-e-arquitetura)
- [🌐 Integração com a API](#-integração-com-a-api)
- [⚙️ Como Executar o Projeto](#️-como-executar-o-projeto)
- [🎨 Identidade Visual e Estilo](#-identidade-visual-e-estilo)

---

## 💡 Sobre o Projeto

O **SBAR+** foi concebido para resolver o gargalo de comunicação interna em ambientes hospitalares. A passagem de plantão e o compartilhamento de informações dos pacientes seguem o framework de segurança do paciente **SBAR**:

*   **S (Situation / Situação):** O que está acontecendo com o paciente neste momento.
*   **B (Background / Histórico):** Contexto clínico, diagnóstico atual, alergias e comorbidades.
*   **A (Assessment / Avaliação):** Sinais vitais, consciência, padrão respiratório, alimentação, dispositivos, curativos e eliminações.
*   **R (Recommendation / Recomendação):** Cuidados específicos, antibióticos, medicações especiais, drogas e sedoanalgesia.

O sistema integra inteligência artificial generativa como copiloto clínico (**Aurora AI**), auxiliando as equipes médica e de enfermagem a sintetizar dados complexos de forma ágil e segura.

---

## ✨ Funcionalidades Principais

*   **📊 Painéis de Pacientes:**
    *   **Geral:** Pacientes internados por unidade, com filtros, ordenação e paginação.
    *   **Altas:** Pacientes com alta, com consulta ao histórico SBAR.
    *   **Urgência:** Pacientes do pronto atendimento.
*   **🔁 Passagem de Plantão:**
    *   Painel de pendências por unidade: pacientes sem SBAR no plantão, não recebidos, com **NEWS2 ≥ 5**, sinais vitais com mais de 6 h ou **HGT** fora da faixa (< 70 ou > 180 mg/dL).
    *   Registro de recebimento de plantão por paciente.
*   **📋 Prontuário SBAR do Paciente:**
    *   Preenchimento modular de Situação, Histórico, Avaliação, Eliminações e Recomendações, com contador de caracteres.
    *   **Rascunho automático** local (válido por 24 h) para não perder dados não salvos.
    *   **Comparação entre SBARs** (campos incluídos, removidos e alterados em relação ao registro anterior).
    *   Registro de **sinais vitais** com cálculo e classificação do escore **NEWS2** (risco baixo, médio e alto).
    *   Registro de coletas de **HGT** (glicemia capilar) com validação.
    *   **Gráficos de evolução** dos sinais vitais e do HGT.
*   **🤖 Aurora AI:**
    *   Resumo automático do quadro clínico com um clique.
    *   Chat clínico por atendimento, com histórico de conversa.
    *   Acesso controlado por permissão do usuário.
*   **🏥 Unidades de Internação e Origens:**
    *   Resumo de leitos ocupados, vagos e em manutenção, com **mapa de leitos** colorido pelo NEWS2 do paciente.
    *   Observações por unidade e por origem de atendimento, com histórico.
*   **📄 Relatórios em PDF:**
    *   SBAR e sinais vitais por paciente, por unidade ou de todas as unidades, gerados pela API e baixados direto no navegador.
*   **📶 Resiliência:**
    *   Verificação periódica da saúde da API, com aviso quando o servidor está instável ou indisponível.
    *   Instalável como **PWA**, com cache de recursos estáticos.

---

## 🛠️ Tecnologias e Dependências

*   **Core:** [Vite 8](https://vite.dev/) + [React 19](https://react.dev/) + [TypeScript 5.9](https://www.typescriptlang.org/).
*   **Estado global:** [Zustand 5](https://zustand.docs.pmnd.rs/) (autenticação, sessão e alterações não salvas).
*   **Roteamento:** [React Router DOM 7](https://reactrouter.com/) (rotas aninhadas e protegidas).
*   **Estilização:** [Tailwind CSS 4](https://tailwindcss.com/) via `@tailwindcss/vite`.
*   **Notificações:** [React Toastify 11](https://fkhadra.github.io/react-toastify/).
*   **PWA:** [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox, atualização automática).
*   **Qualidade:** ESLint 9 com `typescript-eslint` e regras de React Hooks.

---

## 📁 Estrutura do Projeto

O código é organizado por **funcionalidade** (*feature-based*):

```text
sbar-plus-web/
├── public/                  # Arquivos estáticos (fonts/, gif/, icons/, images/, pwa/)
├── src/
│   ├── api/                 # Cliente HTTP (client.ts), tratamento de erros e tipos da API
│   │   └── types/
│   ├── app/                 # Estrutura da aplicação
│   │   ├── layout/          # AppHeader, ErrorBoundary, ErroRota, AvisoConexao, PopUpLoading
│   │   ├── store/           # Store Zustand de autenticação (useAuthStore)
│   │   ├── styles/          # global.css (fontes, cores e utilitários)
│   │   ├── NotFoundPage.tsx
│   │   └── SbarRoutes.tsx   # Definição das rotas
│   ├── features/            # Módulos por funcionalidade
│   │   ├── auth/            # LoginPage e ProtectedRoute
│   │   ├── aurora/          # Menu, chat e resumo da Aurora AI
│   │   ├── paciente/        # Página do paciente: SBAR, sinais vitais, HGT, evolução, comparação
│   │   ├── pacientes/       # Painéis Geral, Alta e Urgência
│   │   ├── plantao/         # Passagem de plantão e pendências
│   │   ├── unidades/        # Unidades de internação e mapa de leitos
│   │   ├── origens/         # Origens de atendimento
│   │   └── sobre/           # Página "Sobre"
│   ├── shared/              # Componentes, hooks, tipos e utilitários reutilizáveis
│   └── main.tsx             # Ponto de entrada (registro do service worker)
├── index.html
├── vite.config.ts           # Plugins React, Tailwind e PWA; servidor na porta 5173
└── package.json
```

---

## 🔄 Rotas e Arquitetura

| Rota | Página |
| --- | --- |
| `/login` | Login |
| `/` | Pacientes internados (painel geral) |
| `/pacientes/alta` | Pacientes com alta |
| `/pacientes/urgencia` | Pacientes da urgência |
| `/pacientes/:id` | Prontuário SBAR do paciente |
| `/plantao` | Passagem de plantão |
| `/unidades` e `/unidades/:id` | Unidades de internação |
| `/origens` | Origens de atendimento |
| `/sobre` | Sobre o sistema |

Todas as rotas, exceto `/login`, ficam sob o `ProtectedRoute` e o layout `AppHeader`.

```mermaid
graph TD
    A[Usuário] --> B{Sessão válida?}
    B -- Não --> C[LoginPage]
    B -- Sim --> D[AppHeader / Layout]

    D --> E[Pacientes - Geral]
    D --> F[Pacientes - Alta]
    D --> G[Pacientes - Urgência]
    D --> H[Plantão]
    D --> I[Unidades / Unidade]
    D --> J[Origens]
    D --> S[Sobre]

    E -->|Seleciona paciente| K[PacientePage]
    H -->|Pendência| K
    I -->|Mapa de leitos| K
    K --> L[SBAR]
    K --> M[Sinais Vitais / NEWS2]
    K --> N[HGT]
    K --> O[Evolução e Comparação]
    K -->|Aurora AI| P[Resumo e Chat]
    K -->|PDF| Q[Relatórios]

    style C fill:#f9d5d5,stroke:#f5c2c2,stroke-width:1px
    style D fill:#d5e8f9,stroke:#b1daf5,stroke-width:1px
    style P fill:#e2d9f3,stroke:#c4b4e6,stroke-width:2px
```

---

## 🌐 Integração com a API

O front-end consome uma API REST. O endereço é definido pela variável de ambiente `VITE_API_URL`; sem ela, o padrão é `http://localhost:3300/api`.

*   A autenticação usa token **Bearer**, enviado automaticamente pelo `apiFetch` (`src/api/client.ts`).
*   Uma resposta `401` encerra a sessão e redireciona para o login.
*   A saúde da API é consultada em `/publico/health` (a cada 60 s, ou 15 s após uma falha).
*   Requisições para `/api/` nunca são servidas do cache do PWA.

---

## ⚙️ Como Executar o Projeto

### Pré-requisitos
*   [Node.js](https://nodejs.org/) LTS (v20 ou superior)
*   `npm`
*   A API do SBAR+ em execução

### 1. Clonar o repositório
```bash
git clone <url-do-repositorio>
cd sbar-plus-web
```

### 2. Instalar as dependências
```bash
npm install
```

### 3. Configurar o ambiente (opcional)
Crie um arquivo `.env.local` na raiz para apontar para outra API:
```bash
VITE_API_URL=http://localhost:3300/api
```

### 4. Executar o servidor de desenvolvimento
```bash
npm run dev
```
O servidor sobe em `http://localhost:5173` e também fica acessível na rede local (`host: 0.0.0.0`).

### Scripts disponíveis

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve localmente o build de produção |
| `npm run lint` | Executa o ESLint |

---

## 🎨 Identidade Visual e Estilo

A interface prioriza a leitura de dados clínicos de forma limpa e confortável em longas jornadas de trabalho:

*   **Tipografia:** Fonte **Amazon Ember**, carregada localmente de `public/fonts`.
*   **Cores do sistema:**
    *   `#EAF2F7`: fundo azulado suave, para reduzir o cansaço visual.
    *   `#138CBD`: azul principal da marca.
    *   `#0E7CF7`: destaque da Aurora AI.
    *   `#4E4E4E` e `#A7A7A7`: textos principal e secundário.
    *   Alertas: `#13BD73` (normal / risco baixo), `#FF5619` (atenção / risco médio) e vermelho (crítico / risco alto).
*   **Acessibilidade:** modais com foco controlado e fechamento por `Esc`.
