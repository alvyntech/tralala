/**
 * O site é escrito à mão, sem build que o confira. Aqui ficam as promessas que
 * ninguém perceberia quebradas: ele diz o mesmo que o app, não chama ninguém de fora
 * e não tem link morto.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { version } from '../../../package.json';
import { expo } from '../../../app.json';
import {
  AVISO_DE_APOIO,
  EMAIL_DE_CONTATO,
  PAGINA_DE_PRIVACIDADE,
  POLITICA_DE_PRIVACIDADE,
  SITE,
} from '../sobre';

const RAIZ = resolve(import.meta.dirname, '../../..');
const ler = (caminho: string) => readFileSync(join(RAIZ, caminho), 'utf8');

const PAGINAS = [
  { pasta: '', endereco: `${SITE}/` },
  { pasta: 'privacidade', endereco: PAGINA_DE_PRIVACIDADE },
  { pasta: 'politica-de-privacidade', endereco: POLITICA_DE_PRIVACIDADE },
];

it('o aviso é o do PRD, letra por letra', () => {
  expect(ler('docs/prd-tralala-v7.md')).toContain(`“${AVISO_DE_APOIO}”`);
});

it('a página de privacidade fala da versão atual do app', () => {
  // Mudou a versão? Releia a página inteira contra o código antes de mudar o número.
  expect(version).toBe(expo.version);
  expect(ler('site/privacidade/index.html')).toContain(`versão ${expo.version}`);
});

it('a marca do site é a do app', () => {
  expect(ler('site/marca.svg')).toBe(ler('assets/brand/tralala-linha-unica.svg'));
});

it('o sitemap lista todas as páginas, e o robots.txt aponta para ele', () => {
  const pastas = readdirSync(join(RAIZ, 'site'), { recursive: true, encoding: 'utf8' })
    .filter((arquivo) => basename(arquivo) === 'index.html')
    .map((arquivo) => dirname(arquivo).replace(/^\.$/, ''));
  expect(pastas.sort()).toEqual(PAGINAS.map(({ pasta }) => pasta).sort());

  const listados = [...ler('site/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((achado) => achado[1]);
  expect(listados).toEqual(PAGINAS.map(({ endereco }) => endereco));
  expect(ler('site/robots.txt')).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

describe.each(PAGINAS)('site/$pasta', ({ pasta, endereco }) => {
  const html = ler(join('site', pasta, 'index.html'));
  const enderecos = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((achado) => achado[1]!);

  it('traz o aviso, o contato e o próprio endereço', () => {
    expect(html).toContain(AVISO_DE_APOIO);
    expect(html).toContain(`mailto:${EMAIL_DE_CONTATO}`);
    expect(html).toContain(`<link rel="canonical" href="${endereco}">`);
  });

  it('não tem script nem carrega nada de fora', () => {
    expect(html).not.toMatch(/<script|<iframe|\son\w+=/i);
    const deFora = enderecos.filter((alvo) => /^(\w+:|\/\/)/.test(alvo));
    expect(new Set(deFora)).toEqual(new Set([endereco, `mailto:${EMAIL_DE_CONTATO}`]));
  });

  it('não faz promessa terapêutica e leva à política', () => {
    // Lista do PRD v7 §7. “Tratamento” também some no sentido da LGPD, para não confundir.
    expect(html).not.toMatch(/terap|tratament|reabilita|desenvolve a fala|diagn[oó]stic/i);
    expect(html).toMatch(/href="(\.\.\/)?politica-de-privacidade\/"/);
  });

  it('não tem link morto', () => {
    for (const alvo of enderecos.filter((item) => !/^(\w+:|#)/.test(item)).map((item) => item.split('#')[0]!)) {
      const caminho = join(RAIZ, 'site', pasta, alvo, alvo.endsWith('/') ? 'index.html' : '');
      expect(existsSync(caminho), alvo).toBe(true);
    }
  });
});

it('o CSS só usa arquivos do próprio site', () => {
  const alvos = [...ler('site/estilo.css').matchAll(/url\("([^"]+)"\)|@import/g)].map((a) => a[1]);
  expect(alvos).toEqual(['fontes/nunito.woff2']);
});
