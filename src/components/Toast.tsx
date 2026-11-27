"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastTipo = "sucesso" | "erro";

interface Toast {
  id: number;
  tipo: ToastTipo;
  mensagem: string;
}

interface ToastContexto {
  mostrar: (tipo: ToastTipo, mensagem: string) => void;
}

const ToastContext = createContext<ToastContexto | null>(null);

export function useToast(): ToastContexto {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error("useToast deve ser usado dentro de <ToastProvider>");
  }
  return contexto;
}

/**
 * Toast minimalista para feedback visual das operações
 * (criar/atualizar/excluir). As mensagens desaparecem sozinhas
 * após 4 segundos.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const proximoId = useRef(1);

  const mostrar = useCallback((tipo: ToastTipo, mensagem: string) => {
    const id = proximoId.current++;
    setToasts((atual) => [...atual, { id, tipo, mensagem }]);
    setTimeout(() => {
      setToasts((atual) => atual.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Contexto memoizado para não re-renderizar consumidores a cada render.
  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`rounded-md px-4 py-2 text-sm text-white shadow-lg ${
              toast.tipo === "sucesso" ? "bg-emerald-600" : "bg-red-600"
            }`}
          >
            {toast.mensagem}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
