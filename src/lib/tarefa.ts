/**
 * Modelo de tarefa compartilhado entre o servidor (tRPC) e o frontend.
 * Vive em `src/lib` para não arrastar código de servidor (node:crypto)
 * para o bundle do cliente — o client importa apenas tipos/valores puros.
 */
export interface Tarefa {
  id: string;
  titulo: string;
  descricao?: string;
  /** Timestamp (ms desde o epoch) da criação. */
  dataCriacao: number;
}

/** Entrada para criação/atualização (título obrigatório, descrição opcional). */
export interface TarefaInput {
  titulo: string;
  descricao?: string;
}

/** Tamanho de página da listagem — usado tanto no SSR quanto no infinite scroll. */
export const LIMITE_POR_PAGINA = 10;
