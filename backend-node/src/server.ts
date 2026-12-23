import { buildApp } from "./app.ts";
import { env } from "./env.ts";

const app = buildApp({ logger: true });

// Ao encerrar, termina as requisições em andamento antes de sair
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, async () => {
    await app.close();
    process.exit(0);
  });
}

try {
  await app.listen({ host: env.HOST, port: env.PORT });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
