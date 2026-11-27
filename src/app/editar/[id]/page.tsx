import Link from "next/link";
import { notFound } from "next/navigation";
import { TaskForm } from "@/components/TaskForm";
import { criarCaller } from "@/trpc/server";

interface PaginaEditarProps {
  // No Next 15, `params` de páginas dinâmicas é uma Promise.
  params: Promise<{ id: string }>;
}

export const metadata = { title: "Editar tarefa" };

/**
 * Página de edição (server component): busca a tarefa direto no router
 * via caller (server-to-server, sem HTTP). Se a tarefa não existir,
 * o backend responde NOT_FOUND e exibimos a página 404.
 */
export default async function PaginaEditar({ params }: PaginaEditarProps) {
  const { id } = await params;
  const caller = criarCaller();

  const tarefa = await caller.tarefas.obter({ id }).catch(() => null);
  if (!tarefa) notFound();

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-blue-600 hover:underline">
        ← Voltar para a listagem
      </Link>
      <h1 className="text-2xl font-bold text-gray-900">Editar tarefa</h1>
      <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm">
        <TaskForm tarefa={tarefa} />
      </div>
    </div>
  );
}
