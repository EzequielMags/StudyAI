import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { hasZodFastifySchemaValidationErrors } from "fastify-type-provider-zod";
import { AppError } from "./app-error.ts";

// Toda resposta de erro da API tem o formato { error: { code, message } }
export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  // 1. Dados que não passaram no schema do Zod
  if (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send({
      error: {
        code: "VALIDATION_ERROR",
        message: "Dados inválidos.",
        fields: error.validation.map((issue) => ({
          field: issue.instancePath.replace(/^\//, "").replaceAll("/", "."),
          message: issue.message,
        })),
      },
    });
  }

  // 2. Regras de negócio
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: { code: error.code, message: error.message },
    });
  }

  // 3. Requisições malformadas que o próprio Fastify recusa, como um JSON inválido
  if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
    return reply.status(error.statusCode).send({
      error: { code: "INVALID_REQUEST", message: "Requisição inválida." },
    });
  }

  // 4. Erros inesperados: o detalhe vai para o log, nunca para o cliente
  request.log.error(error);
  return reply.status(500).send({
    error: { code: "INTERNAL_ERROR", message: "Erro interno do servidor." },
  });
}
