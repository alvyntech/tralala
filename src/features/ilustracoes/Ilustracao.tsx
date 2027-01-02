/**
 * A arte de um cartão.
 *
 * Este componente é o único lugar do app que sabe de onde vem o desenho. A
 * prancha entrega um `FonteDaArte` e recebe pixels — é o "mapa conceito →
 * arquivo" do PRD §5, só que resolvido em componente em vez de caminho.
 *
 * Trocar o desenho embutido pelo desenho definitivo da autora é acrescentar a
 * cena em `cenas.tsx`. Nenhuma prancha muda.
 *
 * Téo, Lia e Dani têm as mesmas cenas em `redesign/`. Se faltar uma no conjunto
 * escolhido, aparece o desenho original, e nunca um cartão sem desenho.
 */

import { memo, useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';

import { estiloDaCategoria } from '@/design-system/categorias';
import { fonte, personagem as cores } from '@/design-system/tokens';
import type { Categoria, FonteDaArte, Personagem } from '@/domain/tipos';
import { buscarCena, type Cena } from './personagem/cenas';
import { BOCAS, BracosAoLado, Cabeca, OLHOS, SOBRANCELHAS, Tronco } from './personagem/pecas';
import { cenaDoPersonagem } from './redesign/escolha';

/** Ordem de empilhamento fixa: o que está atrás nunca cobre o rosto. */
function DesenhoDaCena({ cena }: { cena: Cena }) {
  return (
    <G>
      {cena.atras}
      <Tronco />
      {cena.bracos ?? <BracosAoLado />}
      <Cabeca />
      {OLHOS[cena.olhos ?? 'normal']}
      {SOBRANCELHAS[cena.sobrancelha ?? 'nenhuma']}
      {BOCAS[cena.boca ?? 'sorriso']}
      {cena.frente}
    </G>
  );
}

/** Cartão personalizado sem foto: a inicial do rótulo, grande e legível. */
function Inicial({ texto, cor }: { texto: string; cor: string }) {
  return (
    <SvgText
      x={160}
      y={188}
      fontSize={132}
      fontFamily={fonte.familia}
      fontWeight="900"
      fill={cor}
      textAnchor="middle"
    >
      {texto.trim().charAt(0).toUpperCase() || '?'}
    </SvgText>
  );
}

export interface DesenhoProps {
  readonly chave: string;
  readonly categoria: Categoria;
  readonly rotulo: string;
  readonly comCirculo: boolean;
  readonly personagem: Personagem;
}

/**
 * O que vai dentro do `Svg`. Sem estado nem hook: a folha impressa chama as mesmas peças
 * fora da tela para escrever o desenho em texto.
 */
export function Desenho({ chave, categoria, rotulo, comCirculo, personagem }: DesenhoProps) {
  const CenaEscolhida = cenaDoPersonagem(chave, personagem);
  const cena = buscarCena(chave);

  return (
    <>
      {comCirculo ? (
        <Circle cx={160} cy={150} r={128} fill={estiloDaCategoria(categoria).suave} />
      ) : null}
      {CenaEscolhida ? (
        <CenaEscolhida />
      ) : cena ? (
        <DesenhoDaCena cena={cena} />
      ) : (
        <Inicial texto={rotulo} cor={cores.traco} />
      )}
    </>
  );
}

export interface IlustracaoProps {
  readonly arte: FonteDaArte;
  readonly categoria: Categoria;
  /** `conceitoDoDesenho` do cartão, para o lugar de uma foto que não abre. */
  readonly conceito?: string;
  /** Rótulo do cartão — só usado como fallback quando não há desenho nem foto. */
  readonly rotulo?: string;
  /** Círculo de fundo no tom da categoria (brief §3 — anatomia do cartão). */
  readonly comCirculo?: boolean;
  /** Dessatura a arte. Só na lista do cuidador, para cartão oculto (RF08). */
  readonly esmaecida?: boolean;
  /** De quem é o desenho. Não muda foto nem cartão sem cena. */
  readonly personagem?: Personagem;
}

function IlustracaoBase({
  arte,
  categoria,
  conceito,
  rotulo = '',
  comCirculo = true,
  esmaecida = false,
  personagem = 'original',
}: IlustracaoProps) {
  const estilo = estiloDaCategoria(categoria);
  const opacidade = esmaecida ? 0.38 : 1;

  // Guarda qual foto falhou, e não só que falhou: uma foto nova tenta de novo.
  const [fotoComErro, setFotoComErro] = useState<string | null>(null);

  if (arte.tipo === 'foto' && arte.uri !== fotoComErro) {
    return (
      <View
        className="aspect-square w-full items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: estilo.suave, opacity: opacidade }}
      >
        <Image
          source={{ uri: arte.uri }}
          onError={() => setFotoComErro(arte.uri)}
          contentFit="cover"
          style={{ width: '100%', height: '100%' }}
          accessibilityIgnoresInvertColors
          transition={0}
        />
      </View>
    );
  }

  const chave = arte.tipo === 'foto' ? (conceito ?? '') : arte.conceito;

  return (
    <Svg viewBox="0 0 320 300" width="100%" height="100%" opacity={opacidade}>
      <Desenho
        chave={chave}
        categoria={categoria}
        rotulo={rotulo}
        comCirculo={comCirculo}
        personagem={personagem}
      />
    </Svg>
  );
}

export const Ilustracao = memo(IlustracaoBase);
