import Link from "next/link";
import { TaskForm } from "@/components/TaskForm";

export const metadata = { title: "Nova tarefa" };

/** Página de criação de tarefa (formulário client-side via TaskForm). */
export default function PaginaCriar() {
  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="text-sm text-blue-600 hover:underline"
      >
        ← Voltar para a listagem
      </Link>
      <h1 className="text-2xl font-bold text-gray-900">Nova tarefa</h1>
      <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm">
        <TaskForm />
      </div>
    </div>
  );
}
