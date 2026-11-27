"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/trpc/client";
import { useToast } from "./Toast";
import type { Tarefa } from "@/lib/tarefa";

interface TaskFormProps {
  /** Presente no modo edição; ausente no modo criação. */
  tarefa?: Tarefa;
}

/**
 * Formulário compartilhado de criação/edição de tarefas.
 *
 * - Estado gerenciado com hooks (`useState`) — componentes funcionais.
 * - **Validação client-side**: bloqueia o envio se o título estiver vazio
 *   (só com espaços também conta como vazio).
 * - Erros do backend (validação Zod, tarefa inexistente) são capturados
 *   no `catch` e exibidos ao usuário via toast.
 */
export function TaskForm({ tarefa }: TaskFormProps) {
  const router = useRouter();
  const toast = useToast();
  const modoEdicao = Boolean(tarefa);

  const [titulo, setTitulo] = useState(tarefa?.titulo ?? "");
  const [descricao, setDescricao] = useState(tarefa?.descricao ?? "");
  const [erroValidacao, setErroValidacao] = useState<string | null>(null);

  const criar = api.tarefas.criar.useMutation();
  const atualizar = api.tarefas.atualizar.useMutation();
  const enviando = criar.isPending || atualizar.isPending;

  async function aoEnviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroValidacao(null);

    // Validação no frontend: impede o envio com título vazio.
    if (!titulo.trim()) {
      setErroValidacao("O título é obrigatório.");
      return;
    }

    try {
      if (tarefa) {
        await atualizar.mutateAsync({
          id: tarefa.id,
          titulo,
          descricao: descricao || undefined,
        });
        toast.mostrar("sucesso", "Tarefa atualizada com sucesso.");
      } else {
        await criar.mutateAsync({
          titulo,
          descricao: descricao || undefined,
        });
        toast.mostrar("sucesso", "Tarefa criada com sucesso.");
      }
      router.push("/");
      router.refresh();
    } catch (erro) {
      // Erros do backend (Zod, NOT_FOUND, falha inesperada).
      const mensagem =
        erro instanceof Error && erro.message
          ? erro.message
          : "Ocorreu um erro inesperado.";
      toast.mostrar("erro", mensagem);
    }
  }

  return (
    <form onSubmit={aoEnviar} className="space-y-4">
      <div>
        <label
          htmlFor="titulo"
          className="block text-sm font-medium text-gray-700"
        >
          Título <span className="text-red-600">*</span>
        </label>
        <input
          id="titulo"
          type="text"
          value={titulo}
          onChange={(evento) => setTitulo(evento.target.value)}
          placeholder="Ex.: Revisar documentação do projeto"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        />
        {/* Erro de validação local (client-side). */}
        {erroValidacao && (
          <p role="alert" className="mt-1 text-sm text-red-600">
            {erroValidacao}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="descricao"
          className="block text-sm font-medium text-gray-700"
        >
          Descrição <span className="font-normal text-gray-400">(opcional)</span>
        </label>
        <textarea
          id="descricao"
          value={descricao}
          onChange={(evento) => setDescricao(evento.target.value)}
          rows={3}
          placeholder="Detalhes adicionais da tarefa…"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando
            ? "Salvando…"
            : modoEdicao
              ? "Salvar alterações"
              : "Criar tarefa"}
        </button>
        <Link
          href="/"
          className="text-sm text-gray-600 hover:text-gray-900 hover:underline"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
