import { initTRPC } from "@trpc/server";
import { ZodError } from "zod";

/**
 * Contexto do tRPC. O desafio não pede autenticação, então o contexto
 * é vazio — mas o formato já indica onde entraríamos com dados da
 * requisição (ex.: sessão do usuário a partir dos headers).
 */
export type Context = Record<string, never>;

const t = initTRPC.context<Context>().create({
  /**
   * Formata os erros antes de enviá-los ao cliente:
   * - anexa o flatten() do Zod para o frontend poder exibir erros por campo;
   * - promove a mensagem do primeiro issue do Zod à mensagem do erro,
   *   para que o cliente receba "O título é obrigatório" em vez de
   *   um genérico "Bad Request" (erros significativos do desafio).
   */
  errorFormatter({ shape, error }) {
    const zodError = error.cause instanceof ZodError ? error.cause : null;
    return {
      ...shape,
      message: zodError?.issues[0]?.message ?? shape.message,
      data: {
        ...shape.data,
        zodError: zodError ? zodError.flatten() : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
