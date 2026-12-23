# Modelo de dados

Decisões de modelagem do StudyAI, uma entidade por vez. Código em inglês, interface em português.

## Subject (matéria): definida em 23/12/2026

Aquilo que a pessoa está estudando, com ou sem curso ("Cálculo I", "Aprender React").

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | |
| `name` | texto | sim | |
| `color` | texto | não | Usada na interface e nos gráficos |
| `userId` | uuid | sim | Dono da matéria |
| `archivedAt` | data e hora | não | Vazio = ativa |
| `createdAt` | data e hora | sim | |
| `updatedAt` | data e hora | sim | |

**Relações:** pertence a um `User`; tem vários `Topic` e várias `StudySession`.

**Decisões**

- Universitários e autodidatas usam a mesma tabela.
- Apagar uma matéria significa arquivá-la, para preservar as horas e o histórico.
- As horas estudadas são somadas a partir das sessões, não guardadas em um total.
- O nome não se repete para o mesmo usuário, sem diferenciar maiúsculas de minúsculas. O código valida e o banco garante.
- Uma matéria arquivada libera o nome. Ao desarquivar, se o nome já estiver em uso, o sistema pede para renomear uma das duas.

## Topic (tópico): definida em 23/12/2026

Cada assunto dentro de uma matéria ("Limites", "Derivadas").

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | |
| `name` | texto | sim | |
| `status` | etapa | sim | Não iniciado, estudando ou concluído. Começa em "não iniciado" |
| `priority` | nível | sim | Baixa, média ou alta. Começa em "média" |
| `subjectId` | uuid | sim | Matéria do tópico |
| `createdAt` | data e hora | sim | |
| `updatedAt` | data e hora | sim | |

**Relações:** pertence a uma `Subject`; tem várias `StudySession`.

**Decisões**

- Só tópicos concluídos contam no progresso da matéria.
- O tópico é apagado de verdade. As sessões continuam na matéria, sem tópico, e a tela avisa antes de apagar.
- Prioridade no lugar de dificuldade: o usuário indica o que precisa de mais atenção, por exemplo um assunto que não entendeu bem.

## StudySession (sessão de estudo): definida em 23/12/2026

Registro de um período de estudo.

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | |
| `userId` | uuid | sim | Dono da sessão |
| `subjectId` | uuid | sim | Matéria estudada |
| `topicId` | uuid | não | Fica vazio se o tópico for apagado |
| `startedAt` | data e hora | sim | |
| `finishedAt` | data e hora | não | Vazio = em andamento ou pausada |
| `pausedAt` | data e hora | não | Preenchido só enquanto está pausada |
| `pausedSeconds` | inteiro | sim | Soma das pausas. Começa em 0 |
| `lastConfirmedAt` | data e hora | não | Último início, retomada ou "sim, estou estudando". Vazio no registro manual |
| `durationSeconds` | inteiro | não | Preenchido ao finalizar |
| `notes` | texto | não | |
| `createdAt` | data e hora | sim | |
| `updatedAt` | data e hora | sim | |

**Relações:** pertence a um `User` e a uma `Subject`; pode pertencer a um `Topic`.

**Decisões**

- Matéria obrigatória, tópico opcional.
- Uma sessão não finalizada por usuário, garantida pelo código e pelo banco. Sessões pausadas também contam.
- Registro manual permitido, com início e fim informados pelo usuário.
- A sessão pode ser pausada, e o tempo de pausa não conta como estudo. Guardamos só o total das pausas, não cada uma.
- `durationSeconds` = `finishedAt` - `startedAt` - `pausedSeconds`, e precisa ser maior que zero. É recalculada se a sessão for editada.
- Finalizar uma sessão pausada usa o horário da pausa como `finishedAt`.
- Cronômetro esquecido: após 2h seguidas sem pausa, o app pergunta "Ainda está estudando?". Sem resposta em 15 minutos, a sessão é pausada no horário da pergunta. A pessoa pode corrigir o tempo depois.
- A regra das 2h é aplicada pelo servidor a partir de `lastConfirmedAt`, mesmo com o navegador fechado.
- O tópico, quando informado, precisa ser da mesma matéria, e a matéria precisa ser do mesmo usuário.

## User (usuário): definida em 23/12/2026

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | |
| `name` | texto | sim | |
| `email` | texto | sim | Único, salvo em minúsculas |
| `passwordHash` | texto | sim | Nunca a senha pura, e nunca devolvido pela API |
| `deletionRequestedAt` | data e hora | não | Vazio = conta ativa |
| `createdAt` | data e hora | sim | |
| `updatedAt` | data e hora | sim | |

**Relações:** tem várias `Subject`, várias `StudySession` e até 2 `RefreshToken`.

**Decisões**

- Cadastro com nome, e-mail e senha.
- Excluir a conta abre um prazo de 30 dias para desistir. Depois dele, a conta e todos os dados são apagados de verdade, porque são dados pessoais (LGPD).
- Durante o prazo, a pessoa ainda consegue entrar. Uma tela avisa quantos dias faltam e mostra o botão "Manter minha conta". Só entrar não cancela a exclusão.

## RefreshToken (aparelho conectado): definida em 23/12/2026

Cada linha é um aparelho com login ativo.

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | |
| `userId` | uuid | sim | |
| `tokenHash` | texto | sim | Único. Guardamos o hash, não o token |
| `expiresAt` | data e hora | sim | |
| `lastUsedAt` | data e hora | sim | Última renovação |
| `createdAt` | data e hora | sim | |

**Decisões**

- No máximo 2 aparelhos conectados por usuário.
- Sair em um aparelho apaga só a linha dele. O outro continua conectado.
- No login do terceiro aparelho, o que foi usado há mais tempo é desconectado.

## O que é apagado junto

| Ao apagar | O que acontece |
|---|---|
| `User` | Apaga matérias, tópicos, sessões e aparelhos conectados |
| `Topic` | As sessões continuam, com `topicId` vazio |
| `Subject` | O app só arquiva. É apagada apenas junto com a conta |
