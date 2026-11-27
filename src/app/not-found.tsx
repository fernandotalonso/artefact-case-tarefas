import Link from "next/link";

/** 404 customizado — também usado ao editar uma tarefa inexistente. */
export default function NaoEncontrado() {
  return (
    <div className="rounded-md border border-dashed border-gray-300 p-10 text-center">
      <h1 className="text-xl font-bold text-gray-900">
        Página não encontrada
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        A tarefa que você procura não existe ou foi removida.
      </p>
      <Link
        href="/"
        className="mt-4 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Voltar para a listagem
      </Link>
    </div>
  );
}
