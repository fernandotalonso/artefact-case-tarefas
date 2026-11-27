import { randomUUID } from "node:crypto";
import type { Tarefa, TarefaInput } from "@/lib/tarefa";

/**
 * Store em memória das tarefas.
 *
 * Decisões:
 * - O desafio não pede persistência: um array em memória resolve e
 *   mantém o projeto simples ("menos é mais").
 * - O array é guardado em `globalThis` para sobreviver ao hot reload do
 *   Next.js em desenvolvimento, que recarregaria este módulo e zeraria
 *   um array no escopo local do módulo.
 * - IDs são gerados com crypto.randomUUID(); `dataCriacao` é um
 *   timestamp em milissegundos.
 * - Os dados semente são puramente fictícios (o repositório será público).
 */
const globalStore = globalThis as unknown as {
  __tarefasStore__?: Tarefa[];
};

function seed(): Tarefa[] {
  const agora = Date.now();
  const exemplos: Array<[titulo: string, descricao?: string]> = [
    ["Definir escopo do projeto", "Alinhar entregáveis e prazos com o time."],
    ["Criar protótipo da tela inicial"],
    ["Revisar dependências desatualizadas", "Checar CVEs e versões principais."],
    ["Escrever testes do módulo de autenticação"],
    ["Configurar lint e formatter no repositório", "Padronizar o estilo de código do time."],
    ["Documentar endpoints da API"],
    ["Corrigir bug de redimensionamento no dashboard", "Acontece em telas menores que 768px."],
    ["Planejar reunião de alinhamento com o time"],
    ["Atualizar diagrama da arquitetura", "Incluir o novo serviço de notificações."],
    ["Pesquisar alternativas de cache"],
    ["Refatorar componente de formulário", "Extrair hooks reutilizáveis."],
    ["Preparar apresentação de resultados"],
    ["Revisar pull request #42"],
    ["Organizar pastas de assets"],
    ["Migrar imagens para o novo CDN"],
    ["Criar checklist de deploy", "Incluir validação de variáveis de ambiente."],
    ["Analisar métricas de performance"],
    ["Escrever guia de onboarding", "Focado em novos desenvolvedores."],
    ["Limpar branches antigas do repositório"],
    ["Atualizar documentação de instalação"],
    ["Testar fluxo de recuperação de senha"],
    ["Reservar sala para a demo de sexta"],
  ];

  return exemplos.map(([titulo, descricao], i) => ({
    id: randomUUID(),
    titulo,
    descricao,
    // Distribui as tarefas em horas anteriores para a listagem
    // (ordenada da mais recente para a mais antiga) ficar realista.
    dataCriacao: agora - i * 3_600_000,
  }));
}

const tarefas: Tarefa[] = globalStore.__tarefasStore__ ?? seed();
globalStore.__tarefasStore__ = tarefas;

/** Lista ordenada da mais recente para a mais antiga. */
function listar(): Tarefa[] {
  return [...tarefas].sort((a, b) => b.dataCriacao - a.dataCriacao);
}

function buscarPorId(id: string): Tarefa | undefined {
  return tarefas.find((t) => t.id === id);
}

function criar(input: TarefaInput): Tarefa {
  const nova: Tarefa = {
    id: randomUUID(),
    titulo: input.titulo,
    descricao: input.descricao,
    dataCriacao: Date.now(),
  };
  tarefas.unshift(nova);
  return nova;
}

/** Substitui título e descrição; preserva id e dataCriacao. */
function atualizar(id: string, input: TarefaInput): Tarefa | undefined {
  const atual = buscarPorId(id);
  if (!atual) return undefined;
  atual.titulo = input.titulo;
  atual.descricao = input.descricao;
  return atual;
}

function remover(id: string): boolean {
  const indice = tarefas.findIndex((t) => t.id === id);
  if (indice === -1) return false;
  tarefas.splice(indice, 1);
  return true;
}

export const tarefaStore = { listar, buscarPorId, criar, atualizar, remover };
