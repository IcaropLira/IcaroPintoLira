import data from '../../content/conquistas.json';

/**
 * Conquistas e competições vêm de content/conquistas.json. O mesmo arquivo alimenta o
 * sitemap e o HTML pré-renderizado (scripts/seo-routes.mjs), então para adicionar um
 * evento basta colocar as fotos em public/assets e incluir um item no JSON.
 */
export type EventKind = 'conquista' | 'participacao';
export type MedalKind = 'ouro' | 'prata' | 'bronze';
/** propria: página feita à mão (ex.: OPI); galeria: página gerada; nenhuma: só o cartão. */
export type PageKind = 'propria' | 'galeria' | 'nenhuma';
/** Onde eu estava quando participei: UFCG (Ciência da Computação) ou IF (Técnico em Edificações). */
export type Institution = 'UFCG' | 'IF';

export interface EventPhoto { src: string; w: number; h: number; alt: string; legenda: string }
export interface EventLink { label: string; href: string }

export interface CompetitionEvent {
  slug: string;
  tipo: EventKind;
  pagina: PageKind;
  destaque?: boolean;
  titulo: string;
  competicao: string;
  sigla: string;
  resultado: string;
  medalha?: MedalKind;
  badge?: string;
  ano: number;
  data?: string;
  dataLabel: string;
  organizacao: string;
  instituicao: Institution;
  local?: string;
  nivel?: string;
  equipe?: { nome: string; membros?: string[] };
  resumo: string;
  descricaoSeo: string;
  tags: string[];
  fotos: EventPhoto[];
  links: EventLink[];
}

export const MEDAL_NAMES: Record<MedalKind, string> = { ouro: 'Ouro', prata: 'Prata', bronze: 'Bronze' };

export const events = data.eventos as CompetitionEvent[];

// Mais recentes primeiro; no mesmo ano, vale a ordem do JSON.
const byDate = (a: CompetitionEvent, b: CompetitionEvent) => b.ano - a.ano;

/** Medalhas e prêmios. */
export const achievements = events.filter((e) => e.tipo === 'conquista').sort(byDate);
/** Competições de que participei, mesmo sem prêmio. */
export const participations = events.filter((e) => e.tipo === 'participacao').sort(byDate);

export const getEvent = (slug: string) => events.find((e) => e.slug === slug);
export const eventHref = (e: CompetitionEvent) => (e.pagina === 'nenhuma' ? undefined : `/conquistas/${e.slug}`);
export const cover = (e: CompetitionEvent) => e.fotos[0];

export const NEWTON_QUOTE = 'Se enxerguei mais longe, foi por estar sobre os ombros de gigantes.';

export function featuredAchievement(): CompetitionEvent | undefined {
  return achievements.find((a) => a.destaque) ?? achievements[0];
}
