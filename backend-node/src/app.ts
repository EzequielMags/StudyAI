import Fastify, { type FastifyServerOptions } from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { errorHandler } from "./errors/error-handler.ts";

// Monta a aplicação sem abrir uma porta. Assim os testes usam a mesma API do servidor.
export function buildApp(options: FastifyServerOptions = {}) {
  const app = Fastify(options).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send({
      error: { code: "ROUTE_NOT_FOUND", message: "Rota não encontrada." },
    });
  });

  app.get("/health", () => ({ status: "ok" }));

  // As rotas dos módulos serão registradas aqui

  return app;
}
