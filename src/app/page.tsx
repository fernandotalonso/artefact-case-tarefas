import { HydrationBoundary } from "@tanstack/react-query";
import { TaskList } from "@/components/TaskList";
import { criarServerHelpers } from "@/trpc/server";
import { LIMITE_POR_PAGINA } from "@/lib/tarefa";

/**
 * Renderização dinâmica: como o store é em memória, cada requisição
 * deve gerar o HTML no servidor (SSR) para refletir o estado atual.
 */
export const dynamic = "force-dynamic";

/**
 * Página de listagem com **SSR**: a primeira página de tarefas é
 * pré-buscada no servidor e desidratada para o TanStack Query, então
 * o primeiro HTML já contém as tarefas (requisito do desafio). A partir
 * daí o `TaskList` assume no client: exclusão, infinite scroll, feedback.
 */
export default async function PaginaListagem() {
  const helpers = criarServerHelpers();
  // Mesma constante/consulta usada pelo useInfiniteQuery no client,
  // para que o cache hidratado corresponda à query do cliente.
  await helpers.tarefas.listar.prefetchInfinite({
    limite: LIMITE_POR_PAGINA,
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tarefas</h1>
          <p className="text-sm text-gray-500">
            Gerenciamento simples de tarefas — dados em memória.
          </p>
        </div>
        <a
          href="/criar"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Nova tarefa
        </a>
      </header>

      <HydrationBoundary state={helpers.dehydrate()}>
        <TaskList />
      </HydrationBoundary>
    </div>
  );
}
