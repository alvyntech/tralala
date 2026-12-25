/**
 * As fotos e gravações de um cartão enquanto o adulto edita.
 *
 * Nada é apagado durante a edição. O arquivo que o cartão da criança usa agora só
 * sai depois de salvar, e o que foi criado nesta tela e ficou de fora sai ao salvar
 * ou ao fechar. Assim, desistir nunca deixa o cartão sem foto ou mudo, nem deixa
 * arquivo esquecido no aparelho.
 */

import { apagarMidia } from '@/data/midia';
import type { EdicaoDeCartao } from '@/data/repositorios/prancha.repo';
import type { Cartao, FonteDaArte, Voz } from '@/domain/tipos';

export function criarRascunhoDeMidia() {
  const novos = new Set<string>();
  let aberto = true;

  return {
    abrir(): void {
      aberto = true;
    },

    /**
     * Anota um arquivo criado nesta tela. Devolve `false`, e já apaga, se o adulto
     * saiu antes de ele ficar pronto.
     */
    acrescentar(uri: string): boolean {
      if (aberto) novos.add(uri);
      else apagarMidia(uri);
      return aberto;
    },

    /** Chamar só depois de o banco gravar: apaga o que o cartão deixou de usar. */
    aoSalvar(antes: Pick<Cartao, 'arte' | 'voz'> | null, agora: Pick<Cartao, 'arte' | 'voz'>): void {
      const emUso = [uriDe(agora.arte), uriDe(agora.voz)];
      const conhecidos = [...novos, ...(antes ? [uriDe(antes.arte), uriDe(antes.voz)] : [])];
      novos.clear();
      conhecidos.forEach((uri) => {
        if (uri && !emUso.includes(uri)) apagarMidia(uri);
      });
    },

    /** Saiu da tela: o que não foi salvo não serve para mais nada. */
    fechar(): void {
      aberto = false;
      novos.forEach(apagarMidia);
      novos.clear();
    },
  };
}

function uriDe(fonte: FonteDaArte | Voz): string | null {
  return 'uri' in fonte ? fonte.uri : null;
}

/**
 * O que gravar de uma edição: a foto e a voz só entram se o adulto trocou.
 *
 * Quando o arquivo some, o cartão chega aqui como se não tivesse foto ou gravação.
 * Gravar isso de volta apagaria a referência só porque alguém corrigiu o rótulo.
 */
export function edicaoDoCartao(
  salvo: Cartao,
  { rotulo, arte, voz }: Pick<Cartao, 'rotulo' | 'arte' | 'voz'>,
): EdicaoDeCartao {
  return {
    rotulo,
    ...(uriDe(arte) !== uriDe(salvo.arte) ? { arte } : {}),
    ...(uriDe(voz) !== uriDe(salvo.voz) ? { voz } : {}),
  };
}
