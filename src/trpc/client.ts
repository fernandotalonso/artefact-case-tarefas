"use client";

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/router";

/**
 * Cliente tRPC tipado: `api.tarefas.listar.useInfiniteQuery(...)` etc.
 * A tipagem vem direto do `AppRouter` do servidor (`import type`, sem
 * trazer código de servidor para o bundle do cliente).
 */
export const api = createTRPCReact<AppRouter>();
