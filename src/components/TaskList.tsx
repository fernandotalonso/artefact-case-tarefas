"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { api } from "@/trpc/client";
import { LIMITE_POR_PAGINA } from "@/lib/tarefa";
import { useToast } from "./Toast";
import { TaskItem } from "./TaskItem";

/**
 * Listagem de tarefas (client component sob um SSR via HydrationBoundary).
 *
 * - A primeira página já vem hidratada do servidor (SSR do desafio).
 * - **Infinite scroll**: `useInfiniteQuery` busca páginas incrementais
 *   (limit/cursor) quando o observador de interseção detecta o fim da lista.
 * - **Exclusão com atualização otimista**: o item sai da UI imediatamente;
   *   se o backend falhar, o estado anterior é restaurado e o erro é exibido.
 */
export function TaskList() {
  const toast = useToast();
  const utils = api.useUtils();
  const sentinelaRef = useRef<HTMLDivElement | null>(null);

  const lista = api.tarefas.listar.useInfiniteQuery(
    { limite: LIMITE_POR_PAGINA },
    {
      getNextPageParam: (ultimaPagina) => ultimaPagina.proximoCursor,
    },
  );

  const excluir = api.tarefas.excluir.useMutation({
    // Atualização otimista: remove o item do cache antes da resposta chegar.
    onMutate: async ({ id }) => {
      await utils.tarefas.listar.cancel();
      const estadoAnterior = utils.tarefas.listar.getInfiniteData({
        limite: LIMITE_POR_PAGINA,
      });
      utils.tarefas.listar.setInfiniteData(
        { limite: LIMITE_POR_PAGINA },
        (antiga) =>
          antiga && {
            ...antiga,
            pages: antiga.pages.map((pagina) => ({
              ...pagina,
              itens: pagina.itens.filter((t) => t.id !== id),
            })),
          },
      );
      return { estadoAnterior };
    },
    onSuccess: () => {
      toast.mostrar("sucesso", "Tarefa excluída com sucesso.");
    },
    onError: (erro, _variaveis, contexto) => {
      // Restaura a lista caso a exclusão falhe no backend.
      if (contexto?.estadoAnterior) {
        utils.tarefas.listar.setInfiniteData(
          { limite: LIMITE_POR_PAGINA },
          contexto.estadoAnterior,
        );
      }
      toast.mostrar("erro", erro.message || "Erro ao excluir a tarefa.");
    },
    // Revalida com o servidor para manter o cache consistente.
    onSettled: () => {
      void utils.tarefas.listar.invalidate();
    },
  });

  const { fetchNextPage, hasNextPage, isFetchingNextPage } = lista;
  const { mostrar } = toast;

  // Infinite scroll: carrega a próxima página quando a sentinela fica visível.
  useEffect(() => {
    const sentinela = sentinelaRef.current;
    if (!sentinela) return;

    const observer = new IntersectionObserver(
      (entradas) => {
        if (
          entradas.some((entrada) => entrada.isIntersecting) &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage().catch(() => {
            mostrar("erro", "Não foi possível carregar mais tarefas.");
          });
        }
      },
      // Carrega um pouco antes de o usuário chegar ao fim da lista.
      { rootMargin: "200px" },
    );

    observer.observe(sentinela);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, mostrar]);

  if (lista.isPending) {
    // Primeira carga sem hidratação (raro: o SSR já traz os dados).
    return (
      <div className="space-y-3" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-2 py-3">
            <div className="h-4 w-1/3 rounded bg-gray-200" />
            <div className="h-3 w-2/3 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  if (lista.isError) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p>Erro ao carregar as tarefas: {lista.error.message}</p>
        <button
          type="button"
          onClick={() => lista.refetch()}
          className="mt-2 font-medium underline"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const tarefas = lista.data?.pages.flatMap((pagina) => pagina.itens) ?? [];

  if (tarefas.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-8 text-center">
        <p className="text-gray-600">Nenhuma tarefa cadastrada ainda.</p>
        <Link
          href="/criar"
          className="mt-3 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Criar a primeira tarefa
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-gray-200">
        {tarefas.map((tarefa) => (
          <TaskItem
            key={tarefa.id}
            tarefa={tarefa}
            aoExcluir={() => excluir.mutate({ id: tarefa.id })}
            excluindo={
              excluir.isPending && excluir.variables?.id === tarefa.id
            }
          />
        ))}
      </ul>

      {/* Sentinela do infinite scroll */}
      <div ref={sentinelaRef} aria-hidden="true" />

      <p aria-live="polite" className="text-center text-sm text-gray-500">
        {isFetchingNextPage
          ? "Carregando mais tarefas…"
          : hasNextPage
            ? "Role para carregar mais."
            : "Todas as tarefas carregadas."}
      </p>
    </div>
  );
}
