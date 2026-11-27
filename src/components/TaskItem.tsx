"use client";

import Link from "next/link";
import { formatarData } from "@/lib/formatar";
import type { Tarefa } from "@/lib/tarefa";

interface TaskItemProps {
  tarefa: Tarefa;
  aoExcluir: () => void;
  /** True enquanto a exclusão desta tarefa específica está em andamento. */
  excluindo: boolean;
}

/** Um item da listagem: título, descrição, data e ações editar/excluir. */
export function TaskItem({ tarefa, aoExcluir, excluindo }: TaskItemProps) {
  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-medium text-gray-900">{tarefa.titulo}</p>
        {tarefa.descricao && (
          <p className="mt-0.5 text-sm text-gray-600">{tarefa.descricao}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">
          Criada em {formatarData(tarefa.dataCriacao)}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link
          href={`/editar/${tarefa.id}`}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-100"
        >
          Editar
        </Link>
        <button
          type="button"
          onClick={aoExcluir}
          disabled={excluindo}
          className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {excluindo ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </li>
  );
}
