import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { buildApp } from "./app.ts";
import { ConflictError } from "./errors/app-error.ts";

let app: ReturnType<typeof buildApp>;

beforeEach(() => {
  app = buildApp();
});

afterEach(async () => {
  await app.close();
});

describe("app", () => {
  it("responde que está no ar", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });

  it("responde 404 para uma rota que não existe", async () => {
    const response = await app.inject({ method: "GET", url: "/nao-existe" });

    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe("ROUTE_NOT_FOUND");
  });

  it("responde 400 e aponta o campo inválido", async () => {
    app.post("/teste", { schema: { body: z.object({ email: z.email() }) } }, () => ({}));

    const response = await app.inject({
      method: "POST",
      url: "/teste",
      payload: { email: "invalido" },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("VALIDATION_ERROR");
    expect(response.json().error.fields).toEqual([
      { field: "email", message: expect.any(String) },
    ]);
  });

  it("responde 400 para um JSON malformado", async () => {
    app.post("/teste", () => ({}));

    const response = await app.inject({
      method: "POST",
      url: "/teste",
      headers: { "content-type": "application/json" },
      payload: "{",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("INVALID_REQUEST");
  });

  it("usa o status e a mensagem de uma regra de negócio", async () => {
    app.get("/teste", () => {
      throw new ConflictError("Este e-mail já está cadastrado.");
    });

    const response = await app.inject({ method: "GET", url: "/teste" });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      error: { code: "CONFLICT", message: "Este e-mail já está cadastrado." },
    });
  });

  it("esconde os detalhes de um erro inesperado", async () => {
    app.get("/teste", () => {
      throw new Error("senha do banco: 123");
    });

    const response = await app.inject({ method: "GET", url: "/teste" });

    expect(response.statusCode).toBe(500);
    expect(response.body).not.toContain("senha do banco");
  });
});
