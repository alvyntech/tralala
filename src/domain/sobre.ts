/**
 * O que o app diz de si mesmo (PRD v7, RF08). A página pública em `site/` repete
 * estes textos e endereços, e `__tests__/site.test.ts` confere os dois lados.
 */

/** Texto exato do PRD. Não reescreva. */
export const AVISO_DE_APOIO =
  'Ferramenta de apoio à comunicação. Não substitui avaliação ou acompanhamento fonoaudiológico.';

export const SITE = 'https://tralala.alvyntech.com';
export const PAGINA_DE_PRIVACIDADE = `${SITE}/privacidade/`;
/** O endereço que as fichas das lojas citam. Não mude sem mudar lá. */
export const POLITICA_DE_PRIVACIDADE = `${SITE}/politica-de-privacidade/`;
export const EMAIL_DE_CONTATO = 'tralala@alvyntech.com';

/** O app não impede este caminho. Toda tela que fala do que fica no aparelho diz isto. */
export const BACKUP_DO_APARELHO =
  'O backup do próprio aparelho, no Google ou no iCloud, pode guardar os dados do app. Você liga e desliga isso nas configurações do aparelho.';

/** O resumo da página pública, para quem está sem internet. */
export const O_QUE_NAO_COLETA: readonly string[] = [
  'O Tralalá não pede conta, não mostra anúncio e não rastreia ninguém. Nada é enviado para nós.',
  'Cartões, fotos, gravações, nomes, anotações e registro de uso ficam guardados neste aparelho.',
  'Os resumos, o registro em CSV, a prancha em PDF e a cópia .tralala só saem quando você manda. O PDF leva as fotos da prancha, e a cópia leva as fotos e as vozes da família.',
  BACKUP_DO_APARELHO,
  'Cartão novo sem gravação usa a voz do aparelho. Dependendo da voz instalada, ela pode usar a internet para falar o texto.',
];
