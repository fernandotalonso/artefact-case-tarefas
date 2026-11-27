import { router } from "./trpc";
import { tarefasRouter } from "./routers/tarefas";

/**
 * Router raiz do tRPC. Novos domínios (ex.: `usuarios`) seriam
 * adicionados aqui e o tipo `AppRouter` propaga a tipagem completa
 * para o frontend automaticamente.
 */
export const appRouter = router({
  tarefas: tarefasRouter,
});

export type AppRouter = typeof appRouter;
