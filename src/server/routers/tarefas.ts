import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { tarefaStore } from "../store/tarefas";
import { publicProcedure, router } from "../trpc";

/**
 * Campos de conteúdo compartilhados por criação e atualização.
 * `trim()` antes do `min(1)` garante que um título só com espaços
 * também seja rejeitado com mensagem clara.
 */
const conteudoSchema = z.object({
  titulo: z.string().trim().min(1, "O título é obrigatório"),
  // Normaliza a descrição: string vazia/só espaços vira undefined (opcional).
  descricao: z
    .string()
    .trim()
    .optional()
    .transform((valor) => (valor && valor.length > 0 ? valor : undefined)),
});

const idSchema = z.object({
  id: z.string().min(1, "Id inválido"),
});

const atualizarSchema = conteudoSchema.extend({
  id: z.string().min(1, "Id inválido"),
});

/** Busca a tarefa ou interrompe com NOT_FOUND (erro significativo do desafio). */
function buscarTarefaOuErro(id: string) {
  const tarefa = tarefaStore.buscarPorId(id);
  if (!tarefa) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: `Tarefa com id "${id}" não encontrada.`,
    });
  }
  return tarefa;
}

export const tarefasRouter = router({
  /** Cria uma nova tarefa (título validado pelo Zod). */
  criar: publicProcedure.input(conteudoSchema).mutation(({ input }) => {
    return tarefaStore.criar(input);
  }),

  /**
   * Listagem com paginação por cursor (offset simples + limite).
   * O `proximoCursor` permite ao infinite scroll do frontend buscar
   * a próxima "página" incrementalmente conforme o usuário rola.
   */
  listar: publicProcedure
    .input(
      z.object({
        limite: z.number().int().min(1).max(50).default(10),
        cursor: z.number().int().min(0).default(0),
      }),
    )
    .query(({ input }) => {
      const todas = tarefaStore.listar();
      const itens = todas.slice(input.cursor, input.cursor + input.limite);
      const proximoCursor =
        input.cursor + input.limite < todas.length
          ? input.cursor + input.limite
          : null;
      return { itens, proximoCursor, total: todas.length };
    }),

  /** Retorna uma tarefa pelo id (NOT_FOUND se não existir). */
  obter: publicProcedure.input(idSchema).query(({ input }) => {
    return buscarTarefaOuErro(input.id);
  }),

  /** Atualiza título/descrição de uma tarefa existente (NOT_FOUND se não existir). */
  atualizar: publicProcedure.input(atualizarSchema).mutation(({ input }) => {
    const atualizada = tarefaStore.atualizar(input.id, {
      titulo: input.titulo,
      descricao: input.descricao,
    });
    if (!atualizada) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Tarefa com id "${input.id}" não encontrada.`,
      });
    }
    return atualizada;
  }),

  /** Remove uma tarefa existente (NOT_FOUND se não existir). */
  excluir: publicProcedure.input(idSchema).mutation(({ input }) => {
    const removida = tarefaStore.remover(input.id);
    if (!removida) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Tarefa com id "${input.id}" não encontrada.`,
      });
    }
    return { sucesso: true };
  }),
});
