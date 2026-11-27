# Gerenciador de Tarefas — Case Técnico

Aplicação **Next.js 15 + TypeScript + tRPC** que simula um sistema simples de
gerenciamento de tarefas. O backend mantém a lista de tarefas **em memória**
(sem banco de dados) e a expõe via **tRPC**, com CRUD completo, validação e
tratamento de erros.

> Todas as informações e dados do projeto são puramente fictícios.

## Como executar

Requisitos: Node.js 18.18+ (desenvolvido com Node 26).

```bash
npm install
npm run dev        # http://localhost:3000
```

Outros scripts:

```bash
npm run build      # build de produção
npm run start      # serve o build de produção
npm run lint       # ESLint
```

## Funcionalidades

- **Listagem com SSR** — a primeira página de tarefas é pré-buscada no
  servidor e o HTML inicial já sai com as tarefas renderizadas.
- **CRUD via tRPC** — criar, listar, obter, atualizar e excluir tarefas.
- **Exclusão na listagem** com atualização otimista e feedback visual
  (toast de sucesso/erro).
- **Criação/edição em formulário** com hooks, validação client-side
  (título obrigatório) e exibição dos erros vindos do backend.
- **Infinite scroll** — carregamento incremental das tarefas conforme o
  usuário rola a página (paginação por cursor no backend).
- **Estados de UI** — loading (skeleton), vazio, erro com "tentar novamente".

## Estrutura

```
src/
├── app/
│   ├── api/trpc/[trpc]/route.ts   # Handler HTTP do tRPC (GET + POST)
│   ├── page.tsx                   # Listagem com SSR (prefetch + hydration)
│   ├── criar/page.tsx             # Criação de tarefa
│   ├── editar/[id]/page.tsx       # Edição (404 se a tarefa não existir)
│   ├── not-found.tsx              # 404 customizado
│   └── layout.tsx                 # Providers (tRPC + toasts) e layout base
├── components/
│   ├── TaskList.tsx               # Lista client-side: infinite scroll + exclusão
│   ├── TaskItem.tsx               # Item da lista (ações editar/excluir)
│   ├── TaskForm.tsx               # Formulário compartilhado criar/editar
│   └── Toast.tsx                  # Feedback visual (sucesso/erro)
├── server/
│   ├── trpc.ts                    # init tRPC + errorFormatter (Zod)
│   ├── router.ts                  # Router raiz + tipo AppRouter
│   ├── routers/tarefas.ts         # Procedures CRUD
│   └── store/tarefas.ts           # Store em memória (array + seed fictício)
├── trpc/
│   ├── client.ts                  # createTRPCReact tipado
│   ├── provider.tsx               # QueryClient + httpBatchLink
│   └── server.ts                  # Helpers SSR (hydration) e caller
└── lib/
    ├── tarefa.ts                  # Modelo compartilhado + limite por página
    └── formatar.ts                # Formatação de data (timezone fixo)
```

## Modelo de dados

```ts
interface Tarefa {
  id: string;          // crypto.randomUUID()
  titulo: string;      // obrigatório (trim + min 1)
  descricao?: string;  // opcional (vazio vira undefined)
  dataCriacao: number; // timestamp em milissegundos
}
```

## Endpoints tRPC (`/api/trpc`)

| Procedure  | Tipo      | Entrada                                | Erros                     |
| ---------- | --------- | -------------------------------------- | ------------------------- |
| `criar`    | mutation  | `{ titulo, descricao? }`               | `BAD_REQUEST` (sem título) |
| `listar`   | query     | `{ limite?, cursor? }`                 | —                         |
| `obter`    | query     | `{ id }`                               | `NOT_FOUND`               |
| `atualizar`| mutation  | `{ id, titulo, descricao? }`           | `BAD_REQUEST`, `NOT_FOUND` |
| `excluir`  | mutation  | `{ id }`                               | `NOT_FOUND`               |

## Principais decisões

1. **Store em memória em `globalThis`** — o desafio não pede persistência;
   um array resolve. Ele vive em `globalThis` para sobreviver ao hot reload
   do Next em dev (que recarregaria o módulo e zeraria um array local).
   Dados semente fictícios são criados no primeiro acesso para demonstrar a
   paginação/infinite scroll.
2. **tRPC sem transformer** — `dataCriacao` é um número (timestamp), então
   JSON puro serializa tudo; dispensa superjson e mantém o payload simples.
3. **Paginação por cursor (offset + limite)** — sustenta o infinite scroll.
   A mesma constante (`LIMITE_POR_PAGINA`) é usada no SSR e no client para
   que o cache hidratado corresponda à query do cliente.
4. **SSR via `prefetchInfinite` + `HydrationBoundary`** — o requisito de
   SSR é atendido sem duplicar lógica: o client continua usando a mesma
   query tipada do tRPC, apenas já nasce hidratado.
5. **Erros significativos** — o `errorFormatter` do tRPC promove a mensagem
   do primeiro issue do Zod à mensagem do erro (o cliente recebe
   "O título é obrigatório", não "Bad Request") e anexa `fieldErrors`.
   Tarefa inexistente em `obter/atualizar/excluir` responde `NOT_FOUND`.
6. **Data com timezone fixo** — `formatarData` usa timezone explícito para
   evitar mismatch de hidratação entre servidor e navegador.
7. **Exclusão otimista** — o item sai da UI imediatamente; se o backend
   falhar, o estado anterior é restaurado e o erro é exibido via toast.
8. **Formulário compartilhado** — `TaskForm` serve para criar e editar
   (prop `tarefa` presente = modo edição), com hooks de estado e validação
   local antes de chamar o backend.
9. **Princípio KISS** — Poderia ter adicionado comlexidade ao modelo de
   Tarefa como, status e expiração, mas segui a simplicidade pedida no
   desafio e mantive o mais simples possível.
