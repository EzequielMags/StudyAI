# StudyAI

Plataforma web que ajuda universitários e autodidatas a organizar os estudos: matérias, tópicos, sessões de estudo e progresso. Versões futuras terão cronogramas e um assistente com IA.

> **Status:** em desenvolvimento. A base do back-end está pronta; as funcionalidades ainda não.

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

## Organização do código

Cada assunto tem a sua pasta em `backend-node/src/modules`: `auth`, `user`, `subject`, `topic` e `study-session`. As pastas serão criadas junto com cada funcionalidade.

| Arquivo do módulo | Responsabilidade |
|---|---|
| `routes` | Define os endereços da API |
| `schema` | Valida os dados recebidos |
| `controller` | Recebe a requisição e devolve a resposta |
| `service` | Aplica as regras de negócio |
| `repository` | Conversa com o banco de dados |

As decisões sobre o banco estão em [docs/modelo-de-dados.md](docs/modelo-de-dados.md).
