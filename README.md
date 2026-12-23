# StudyAI

Plataforma web que ajuda universitários e autodidatas a organizar os estudos: matérias, tópicos, sessões de estudo e progresso. Versões futuras terão cronogramas e um assistente com IA.

> **Status:** em desenvolvimento. A base do back-end está pronta; as funcionalidades ainda não.

## Funcionalidades

**MVP 1: organizar e registrar os estudos**

- [ ] Conta: cadastro, login em até 2 aparelhos, perfil e exclusão
- [ ] Matérias, que podem ser arquivadas sem perder o histórico
- [ ] Tópicos com prioridade e etapa: não iniciado, estudando ou concluído
- [ ] Sessões de estudo com cronômetro, pausa e registro manual
- [ ] Dashboard com horas estudadas e progresso por matéria

**MVP 2: planejar**

- [ ] Provas, metas e disponibilidade semanal
- [ ] Cronograma sugerido por IA, aplicado só depois da confirmação do usuário
- [ ] Recuperação de senha

**MVP 3: aprender com IA**

- [ ] Assistente de estudos
- [ ] Resumos e exercícios

## Tecnologias

| Parte | Tecnologias | Situação |
|---|---|---|
| `backend-node` | Node.js, TypeScript, Fastify, Zod, Prisma, PostgreSQL | Em desenvolvimento |
| Front-end | React, Vite, Tailwind CSS | Não iniciado |

## Como rodar o back-end

Você precisa do [Node.js](https://nodejs.org/) 24 ou mais recente e do [Docker](https://www.docker.com/).

Na raiz do projeto, suba o banco de dados:

```bash
docker compose up -d --wait
```

Depois, entre na pasta do back-end e inicie a API:

```bash
cd backend-node
npm install
cp .env.example .env
npm run dev
```

Abra <http://localhost:3333/health>. A resposta deve ser `{"status":"ok"}`.

## Comandos do back-end

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia a API e reinicia a cada mudança |
| `npm test` | Roda os testes |
| `npm run typecheck` | Confere os tipos do TypeScript |
| `npm run build` | Compila para a pasta `dist` |
| `npm start` | Inicia a versão compilada |
| `npm run db:migrate` | Cria e aplica migrations |
| `npm run db:generate` | Gera o client do Prisma |
| `npm run db:studio` | Abre o banco no navegador |

## Estrutura do projeto

```text
StudyAI/
├── backend-node/
│   ├── prisma/            tabelas e migrations
│   └── src/
│       ├── errors/        erros e respostas de erro
│       ├── app.ts         monta a API
│       ├── env.ts         valida as variáveis de ambiente
│       └── server.ts      inicia a API
├── docs/                  decisões do projeto
└── docker-compose.yml     banco de dados local
```

## Organização do código

Cada assunto tem a sua pasta em `backend-node/src/modules`: `auth`, `user`, `subject`, `topic` e `study-session`. As pastas serão criadas junto com cada funcionalidade.

| Arquivo do módulo | Responsabilidade |
|---|---|
| `routes` | Define os endereços da API |
| `schema` | Valida os dados recebidos |
| `controller` | Recebe a requisição e devolve a resposta |
| `service` | Aplica as regras de negócio |
| `repository` | Conversa com o banco de dados |

## Banco de dados

Modelo planejado para o MVP 1:

```mermaid
erDiagram
    User ||--o{ RefreshToken : "conecta aparelhos"
    User ||--o{ Subject : "tem matérias"
    User ||--o{ StudySession : "registra sessões"
    Subject ||--o{ Topic : "tem tópicos"
    Subject ||--o{ StudySession : "recebe sessões"
    Topic |o--o{ StudySession : "pode ter sessões"
```

Os campos e as regras de cada tabela estão em [docs/modelo-de-dados.md](docs/modelo-de-dados.md).
