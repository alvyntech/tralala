/**
 * As 24 cenas do brief §4 e as três palavras do PRD v7 §10.
 *
 * Cada entrada descreve a MESMA figura em uma pose diferente: o que muda são
 * olhos, sobrancelha, boca, braços e no máximo um objeto (AC3). O que vem
 * `atras` fica atrás do tronco (mochila, vaso sanitário); o que vem em
 * `frente` fica na frente de tudo (mãos, copo, bola).
 *
 * O gesto é o assunto do desenho (IL1): a cena precisa ser reconhecível a
 * 120 px de largura, sem o rótulo.
 */

import type { ReactElement, ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { personagem } from '@/design-system/tokens';
import type { Conceito } from '@/domain/tipos';
import {
  Braco,
  BracoEsquerdoCaido,
  BracosAoLado,
  Mao,
  Palma,
  Traco,
  objeto,
  type NomeDeBoca,
  type NomeDeOlhos,
  type NomeDeSobrancelha,
} from './pecas';

export interface Cena {
  readonly olhos?: NomeDeOlhos;
  readonly sobrancelha?: NomeDeSobrancelha;
  readonly boca?: NomeDeBoca;
  /** Atrás do tronco. */
  readonly atras?: ReactNode;
  /** Substitui os braços em repouso. */
  readonly bracos?: ReactNode;
  /** Na frente de tudo. */
  readonly frente?: ReactNode;
}

export const CENAS: Record<Conceito, Cena> = {
  /* ── Necessidades ─────────────────────────────────────────────────────── */

  /** As duas mãos sobre a barriga, boca em curva descendente. */
  fome: {
    boca: 'triste',
    bracos: (
      <G>
        <Braco d="M124,208 Q116,242 142,248" />
        <Braco d="M196,208 Q204,242 178,248" />
      </G>
    ),
    frente: (
      <G>
        <Mao x={142} y={248} />
        <Mao x={178} y={248} />
        <Traco d="M236,206 Q250,218 236,230" cor="#E07B39" />
        <Traco d="M252,194 Q274,218 252,242" cor="#E07B39" />
      </G>
    ),
  },

  /** Copo levado em direção à boca, boca aberta. */
  agua: {
    boca: 'aberta',
    bracos: (
      <G>
        <Braco d="M196,212 Q240,202 234,166" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Path
          d="M202,136 L246,136 L239,188 L209,188 Z"
          fill={objeto.agua}
          stroke={objeto.aguaContorno}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <Path d="M205,158 L243,158 L239,188 L209,188 Z" fill={objeto.aguaFunda} />
        <Mao x={224} y={170} />
      </G>
    ),
  },

  /** De pé ao lado de um vaso sanitário, uma mão apontando para ele. */
  banheiro: {
    boca: 'reta',
    atras: (
      <G>
        <Rect
          x={248}
          y={128}
          width={58}
          height={50}
          rx={10}
          fill={objeto.louca}
          stroke={objeto.loucaContorno}
          strokeWidth={4}
        />
        <Rect
          x={248}
          y={178}
          width={58}
          height={14}
          rx={7}
          fill="#FFFFFF"
          stroke={objeto.loucaContorno}
          strokeWidth={4}
        />
        <Ellipse
          cx={277}
          cy={208}
          rx={33}
          ry={21}
          fill="#FFFFFF"
          stroke={objeto.loucaContorno}
          strokeWidth={4}
        />
        <Rect
          x={261}
          y={220}
          width={32}
          height={52}
          rx={8}
          fill={objeto.louca}
          stroke={objeto.loucaContorno}
          strokeWidth={4}
        />
      </G>
    ),
    bracos: (
      <G>
        <Braco d="M196,206 L236,200" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Mao x={244} y={198} r={13} />
        <Rect x={252} y={192} width={22} height={11} rx={5.5} fill={personagem.pele} />
      </G>
    ),
  },

  /** Cabeça inclinada sobre as duas mãos unidas, olhos fechados. */
  dormir: {
    olhos: 'fechado',
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M124,204 Q106,186 128,172" />
        <Braco d="M196,208 Q170,196 150,182" />
      </G>
    ),
    frente: (
      <G>
        <Circle
          cx={130}
          cy={172}
          r={15}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
        <Circle
          cx={152}
          cy={182}
          r={15}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
      </G>
    ),
  },

  /** Uma mão sobre a cabeça, sobrancelhas franzidas, boca tensa. */
  dor: {
    olhos: 'normal',
    sobrancelha: 'brava',
    boca: 'tensa',
    bracos: (
      <G>
        <Braco d="M196,208 Q234,188 210,138" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Mao x={206} y={128} />
        <Traco d="M100,92 Q86,84 90,70" cor={objeto.vermelho} />
        <Traco d="M126,74 Q124,58 136,52" cor={objeto.vermelho} />
      </G>
    ),
  },

  /** Braço estendido para frente, palma aberta para o observador. */
  ajuda: {
    boca: 'aberta',
    sobrancelha: 'preocupada',
    bracos: (
      <G>
        <Braco d="M196,212 Q238,216 248,222" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: <Palma x={252} y={222} r={23} />,
  },

  /* ── Emoções ──────────────────────────────────────────────────────────── */

  /** Braços levantados, sorriso largo, olhos em arco. */
  feliz: {
    olhos: 'feliz',
    boca: 'sorrisao',
    bracos: (
      <G>
        <Braco d="M124,204 Q98,168 106,138" />
        <Braco d="M196,204 Q222,168 214,138" />
        <Mao x={106} y={136} />
        <Mao x={214} y={136} />
      </G>
    ),
  },

  /** Ombros caídos, uma lágrima, boca em curva descendente. */
  triste: {
    sobrancelha: 'preocupada',
    boca: 'triste',
    bracos: <BracosAoLado />,
    frente: <Path d="M144,142 q7,11 0,16 q-7,-5 0,-16" fill={objeto.lagrima} />,
  },

  /** Punhos fechados junto ao corpo, sobrancelhas em V, boca reta. */
  bravo: {
    sobrancelha: 'brava',
    boca: 'reta',
    bracos: (
      <G>
        <Braco d="M124,206 Q108,236 124,252" />
        <Braco d="M196,206 Q212,236 196,252" />
        <Mao x={124} y={252} r={16} />
        <Mao x={196} y={252} r={16} />
      </G>
    ),
  },

  /** Mãos junto ao peito, olhos arregalados, corpo recuado. */
  medo: {
    olhos: 'arregalado',
    sobrancelha: 'preocupada',
    boca: 'pequena',
    bracos: (
      <G>
        <Braco d="M124,208 Q124,240 150,230" />
        <Braco d="M196,208 Q196,240 170,230" />
      </G>
    ),
    frente: (
      <G>
        <Mao x={150} y={230} r={13} />
        <Mao x={170} y={230} r={13} />
      </G>
    ),
  },

  /** Pálpebras baixas, um bocejo, uma mão esfregando o olho. */
  cansado: {
    olhos: 'sonolento',
    boca: 'bocejo',
    bracos: (
      <G>
        <Braco d="M196,208 Q228,188 192,140" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: <Mao x={184} y={132} />,
  },

  /** Postura relaxada, olhos fechados, sorriso pequeno. */
  calmo: {
    olhos: 'fechado',
    boca: 'sorriso',
    bracos: <BracosAoLado />,
  },

  /* ── Dia a dia ────────────────────────────────────────────────────────── */

  /** Escova na mão junto à boca, bolhinhas de espuma. */
  'escovar-dentes': {
    bracos: (
      <G>
        <Braco d="M198,212 Q246,212 244,174" />
        <Braco d="M124,206 Q108,236 116,258" />
        <Mao x={116} y={258} />
      </G>
    ),
    frente: (
      <G>
        <G rotation={-14} origin="200, 164">
          <Rect x={178} y={157} width={76} height={14} rx={7} fill={objeto.laranja} />
          <Rect
            x={146}
            y={150}
            width={32}
            height={27}
            rx={6}
            fill="#FFFFFF"
            stroke={personagem.traco}
            strokeWidth={3}
          />
        </G>
        <Mao x={224} y={170} />
        <Circle cx={126} cy={148} r={7} fill="#FFFFFF" stroke="#8FA3B0" strokeWidth={2} />
        <Circle cx={114} cy={172} r={5} fill="#FFFFFF" stroke="#8FA3B0" strokeWidth={2} />
        <Circle cx={132} cy={188} r={4} fill="#FFFFFF" stroke="#8FA3B0" strokeWidth={2} />
      </G>
    ),
  },

  /** Dentro da banheira, espuma até o peito. */
  banho: {
    olhos: 'feliz',
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M124,206 Q102,222 106,238" />
        <Braco d="M196,206 Q218,222 214,238" />
      </G>
    ),
    frente: (
      <G>
        <Path
          d="M46,238 h228 v30 a26,26 0 0 1 -26,26 h-176 a26,26 0 0 1 -26,-26 z"
          fill={objeto.agua}
          stroke={objeto.aguaContorno}
          strokeWidth={4}
        />
        {[58, 96, 134, 172, 210, 248].map((x) => (
          <Circle
            key={x}
            cx={x}
            cy={238}
            r={19}
            fill={objeto.espuma}
            stroke={objeto.espumaContorno}
            strokeWidth={3}
          />
        ))}
      </G>
    ),
  },

  /** Camiseta sendo puxada pela cabeça, braços para cima. */
  vestir: {
    olhos: 'normal',
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M124,204 Q98,168 106,138" />
        <Braco d="M196,204 Q222,168 214,138" />
        <Mao x={106} y={136} />
        <Mao x={214} y={136} />
      </G>
    ),
    frente: (
      <Path
        d="M116,66 h88 a24,24 0 0 1 24,24 v14 h-20 v26 a12,12 0 0 1 -12,12 h-72 a12,12 0 0 1 -12,-12 v-26 h-20 v-14 a24,24 0 0 1 24,-24 z"
        fill={personagem.camisa}
      />
    ),
  },

  /** Sentado, uma mão de cada lado de um tênis. */
  sapato: {
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M124,208 Q112,242 128,256" />
        <Braco d="M196,208 Q208,242 192,256" />
      </G>
    ),
    frente: (
      <G>
        <Path d="M116,280 q0,-34 34,-34 h18 q38,0 44,34 z" fill={objeto.laranja} />
        <Rect x={110} y={278} width={102} height={14} rx={7} fill={objeto.chumbo} />
        <Mao x={128} y={256} />
        <Mao x={192} y={256} />
      </G>
    ),
  },

  /** Agachado ao lado de uma bola, mãos apoiadas nela. */
  brincar: {
    olhos: 'feliz',
    boca: 'sorrisao',
    bracos: (
      <G>
        <Braco d="M124,208 Q112,234 128,240" />
        <Braco d="M196,208 Q208,234 192,240" />
      </G>
    ),
    frente: (
      <G>
        <Circle
          cx={160}
          cy={246}
          r={40}
          fill={objeto.laranja}
          stroke={objeto.laranjaEscuro}
          strokeWidth={4}
        />
        <Path d="M124,238 q36,-16 72,0" stroke="#FFFFFF" strokeWidth={6} fill="none" />
        <Mao x={128} y={240} />
        <Mao x={192} y={240} />
      </G>
    ),
  },

  /** De pé, mochila nas costas, uma mão apontando para fora do cartão. */
  passear: {
    boca: 'sorriso',
    atras: <Rect x={90} y={194} width={46} height={60} rx={12} fill={objeto.roxo} />,
    bracos: (
      <G>
        <Braco d="M196,204 L242,194" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Traco d="M134,188 L186,266" cor={objeto.roxo} largura={13} />
        <Mao x={250} y={192} r={13} />
        <Rect x={258} y={186} width={22} height={10} rx={5} fill={personagem.pele} />
      </G>
    ),
  },

  /* ── Núcleo de frase ──────────────────────────────────────────────────── */

  /** Apontando com o indicador para o próprio peito. */
  eu: {
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M198,212 Q228,246 180,240" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Mao x={178} y={240} />
        <Rect
          x={146}
          y={234}
          width={34}
          height={12}
          rx={6}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={2}
        />
      </G>
    ),
  },

  /** As duas mãos estendidas para frente, palmas para cima. */
  quero: {
    boca: 'aberta',
    bracos: (
      <G>
        <Braco d="M124,210 Q118,240 138,250" />
        <Braco d="M196,210 Q202,240 182,250" />
      </G>
    ),
    frente: (
      <G>
        <Ellipse cx={136} cy={252} rx={19} ry={12} fill={personagem.pele} />
        <Ellipse cx={184} cy={252} rx={19} ry={12} fill={personagem.pele} />
      </G>
    ),
  },

  /** Palmas para fora, cabeça virada de lado. */
  'nao-quero': {
    olhos: 'lado',
    boca: 'triste',
    bracos: (
      <G>
        <Braco d="M124,208 Q106,216 110,208" />
        <Braco d="M196,208 Q214,216 210,208" />
      </G>
    ),
    frente: (
      <G>
        <Palma x={106} y={200} r={21} />
        <Palma x={214} y={200} r={21} />
      </G>
    ),
  },

  /** Pontas dos dedos das duas mãos se tocando à frente do peito. */
  mais: {
    boca: 'sorriso',
    bracos: (
      <G>
        <Braco d="M124,208 Q116,230 140,214" />
        <Braco d="M196,208 Q204,230 180,214" />
      </G>
    ),
    frente: (
      <G>
        <Mao x={144} y={212} r={16} />
        <Mao x={176} y={212} r={16} />
      </G>
    ),
  },

  /** Os dois braços abertos para os lados, palmas para cima, ombros erguidos. */
  acabou: {
    sobrancelha: 'erguida',
    boca: 'pequena',
    bracos: (
      <G>
        <Braco d="M124,204 Q94,206 82,190" />
        <Braco d="M196,204 Q226,206 238,190" />
      </G>
    ),
    frente: (
      <G>
        <Ellipse cx={76} cy={186} rx={17} ry={12} fill={personagem.pele} />
        <Ellipse cx={244} cy={186} rx={17} ry={12} fill={personagem.pele} />
      </G>
    ),
  },

  /** Uma mão levantada acenando, sorriso. */
  ola: {
    olhos: 'feliz',
    boca: 'sorrisao',
    bracos: (
      <G>
        <Braco d="M196,206 Q228,180 220,148" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: <Palma x={218} y={142} />,
  },

  /*
   * As três palavras do PRD v7 §10. Desenhos provisórios, até as fonoaudiólogas
   * avaliarem: docs/drafts/revisao-vocabulario.md.
   */

  /** Antebraços cruzados em X na frente do peito. É firme, sem cara de bravo. */
  nao: {
    boca: 'reta',
    bracos: (
      <G>
        <Braco d="M124,206 Q92,232 112,254" />
        <Braco d="M196,206 Q228,232 208,254" />
      </G>
    ),
    frente: (
      <G>
        <Braco d="M208,254 L132,202" />
        <Mao x={128} y={199} r={16} />
        {/* A sombra em volta do braço da frente é o que deixa ver o X. */}
        <Traco d="M116,251 L188,202" cor={personagem.peleSombra} largura={27} />
        <Braco d="M112,254 L188,202" />
        <Circle
          cx={193}
          cy={198}
          r={16}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
      </G>
    ),
  },

  /**
   * As mãos em T, o sinal de "tempo". Duas palmas abertas, como no protótipo,
   * ficavam iguais às de NÃO QUERO em tamanho pequeno.
   */
  pausa: {
    olhos: 'fechado',
    boca: 'reta',
    bracos: (
      <G>
        <Braco d="M124,210 Q82,236 96,204" />
        <Braco d="M196,206 Q226,250 172,262" />
      </G>
    ),
    frente: (
      <G>
        <Rect
          x={148}
          y={208}
          width={24}
          height={60}
          rx={12}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
        <Rect
          x={100}
          y={190}
          width={112}
          height={24}
          rx={12}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
        <Traco d="M184,198 H204" cor={personagem.peleSombra} largura={2} />
        <Traco d="M184,206 H204" cor={personagem.peleSombra} largura={2} />
      </G>
    ),
  },

  /** Polegar para cima, sorriso largo. */
  gostei: {
    olhos: 'feliz',
    boca: 'sorrisao',
    bracos: (
      <G>
        <Braco d="M196,208 Q232,244 246,212" />
        <BracoEsquerdoCaido />
      </G>
    ),
    frente: (
      <G>
        <Traco d="M238,190 L234,150" cor={personagem.peleSombra} largura={23} />
        <Traco d="M238,190 L234,150" cor={personagem.pele} largura={17} />
        <Rect
          x={224}
          y={174}
          width={50}
          height={44}
          rx={15}
          fill={personagem.pele}
          stroke={personagem.peleSombra}
          strokeWidth={3}
        />
        <Traco d="M252,186 H266" cor={personagem.peleSombra} largura={3} />
        <Traco d="M252,196 H266" cor={personagem.peleSombra} largura={3} />
        <Traco d="M252,206 H266" cor={personagem.peleSombra} largura={3} />
      </G>
    ),
  },
};

/** Conceitos que têm ilustração embarcada. */
export const CONCEITOS_ILUSTRADOS: readonly Conceito[] = Object.keys(CENAS);

export function temIlustracao(conceito: Conceito): boolean {
  return conceito in CENAS;
}

export function buscarCena(conceito: Conceito): Cena | null {
  return CENAS[conceito] ?? null;
}

export type { ReactElement };
