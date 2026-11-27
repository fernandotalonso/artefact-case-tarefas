import { createServerSideHelpers } from "@trpc/react-query/server";
import { appRouter } from "@/server/router";

/**
 * Helpers de SSR: pré-buscam queries no servidor e serializam o cache
 * do TanStack Query para hidratar no client. Assim o primeiro HTML da
 * listagem já sai com as tarefas renderizadas (requisito de SSR do
 * desafio), sem "flash" de carregamento.
 */
export function criarServerHelpers() {
  return createServerSideHelpers({
    router: appRouter,
    ctx: {},
  });
}

/**
 * Caller server-to-server: chama os procedures do router diretamente,
 * sem passar por HTTP. Usado pela página de edição para buscar a
 * tarefa antes de renderizar o formulário.
 */
export function criarCaller() {
  return appRouter.createCaller({});
}
