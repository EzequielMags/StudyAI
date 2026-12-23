import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3333),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

const result = envSchema.safeParse(process.env);

// Melhor falhar ao iniciar do que descobrir uma configuração errada no meio do uso
if (!result.success) {
  console.error("Variáveis de ambiente inválidas:");
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;
