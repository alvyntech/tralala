/**
 * Peças do personagem.
 *
 * A folha de personagem do brief (§3) exige o MESMO menino em todos os cartões:
 * mesmo rosto, mesmo cabelo, mesma camiseta (AC2). Por isso o personagem não é
 * desenhado de novo em cada um — é montado a partir destas peças. Um ajuste no
 * cabelo aqui muda o conjunto inteiro de uma vez.
 *
 * Sistema de coordenadas: `viewBox="0 0 320 300"`, personagem centrado em
 * x=160, cabeça em y≈130, base do tronco em y≈272 (brief §6). Manter esses
 * pontos é o que alinha os cartões entre si na grade.
 */

import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { personagem } from '@/design-system/tokens';

/* ── Primitivas ──────────────────────────────────────────────────────────── */

/** Braço: um traço grosso de cor de pele com ponta arredondada. */
export function Braco({ d }: { d: string }): ReactElement {
  return (
    <Path
      d={d}
      stroke={personagem.pele}
      strokeWidth={21}
      strokeLinecap="round"
      fill="none"
    />
  );
}

export function Mao({ x, y, r = 14 }: { x: number; y: number; r?: number }): ReactElement {
  return <Circle cx={x} cy={y} r={r} fill={personagem.pele} />;
}

/** Mão aberta de frente: palma + quatro dedos. Usada em PARE, OLÁ e AJUDA. */
export function Palma({ x, y, r = 19 }: { x: number; y: number; r?: number }): ReactElement {
  return (
    <G>
      <Circle cx={x} cy={y} r={r} fill={personagem.pele} />
      {[-14, -5, 4, 13].map((dx) => (
        <Rect
          key={dx}
          x={x + dx - 3.5}
          y={y - r - 11}
          width={7}
          height={16}
          rx={3.5}
          fill={personagem.pele}
        />
      ))}
    </G>
  );
}

/** Traço fino de contorno — sobrancelha, boca, detalhe. */
export function Traco({
  d,
  cor = personagem.traco,
  largura = 5,
}: {
  d: string;
  cor?: string;
  largura?: number;
}): ReactElement {
  return <Path d={d} stroke={cor} strokeWidth={largura} strokeLinecap="round" fill="none" />;
}

/* ── Corpo ───────────────────────────────────────────────────────────────── */

/** Pescoço + camiseta teal. Sempre a mesma roupa (AC2). */
export function Tronco(): ReactElement {
  return (
    <G>
      <Rect x={150} y={168} width={20} height={22} fill={personagem.pele} />
      <Rect x={116} y={182} width={88} height={90} rx={28} fill={personagem.camisa} />
    </G>
  );
}

/** Cabeça, orelhas, cabelo com franja e bochechas marcadas. */
export function Cabeca(): ReactElement {
  return (
    <G>
      <Circle cx={160} cy={130} r={48} fill={personagem.pele} />
      <Circle cx={114} cy={138} r={11} fill={personagem.pele} />
      <Circle cx={206} cy={138} r={11} fill={personagem.pele} />
      <Path
        d="M114,132 C114,76 206,76 206,132 C198,108 186,102 160,102 C132,102 122,114 114,132 Z"
        fill={personagem.traco}
      />
      <Circle cx={128} cy={148} r={8} fill={personagem.bochecha} opacity={0.7} />
      <Circle cx={192} cy={148} r={8} fill={personagem.bochecha} opacity={0.7} />
    </G>
  );
}

/** Postura de repouso: os dois braços caídos ao lado do corpo. */
export function BracosAoLado(): ReactElement {
  return (
    <G>
      <Braco d="M124,206 Q112,238 118,260" />
      <Braco d="M196,206 Q208,238 202,260" />
      <Mao x={118} y={260} />
      <Mao x={202} y={260} />
    </G>
  );
}

/** Braço direito caído — combinação mais comum quando o esquerdo age. */
export function BracoEsquerdoCaido(): ReactElement {
  return (
    <G>
      <Braco d="M124,206 Q112,238 118,260" />
      <Mao x={118} y={260} />
    </G>
  );
}

/* ── Rosto ───────────────────────────────────────────────────────────────── */

/**
 * "Olhos e boca resolvem a emoção sozinhos" (brief §3). Sobrancelha só entra
 * onde a emoção exige — é o que mantém triste, bravo, com medo e cansado
 * distinguíveis lado a lado (AC5).
 */
export type NomeDeOlhos =
  | 'normal'
  | 'feliz'
  | 'fechado'
  | 'arregalado'
  | 'sonolento'
  | 'lado';

export const OLHOS: Record<NomeDeOlhos, ReactElement> = {
  normal: (
    <G>
      <Circle cx={144} cy={130} r={5.5} fill={personagem.traco} />
      <Circle cx={176} cy={130} r={5.5} fill={personagem.traco} />
    </G>
  ),
  feliz: (
    <G>
      <Traco d="M136,133 Q144,122 152,133" />
      <Traco d="M168,133 Q176,122 184,133" />
    </G>
  ),
  fechado: (
    <G>
      <Traco d="M136,128 Q144,137 152,128" />
      <Traco d="M168,128 Q176,137 184,128" />
    </G>
  ),
  arregalado: (
    <G>
      <Circle cx={144} cy={130} r={11} fill="#FFFFFF" stroke={personagem.traco} strokeWidth={3} />
      <Circle cx={176} cy={130} r={11} fill="#FFFFFF" stroke={personagem.traco} strokeWidth={3} />
      <Circle cx={144} cy={131} r={5} fill={personagem.traco} />
      <Circle cx={176} cy={131} r={5} fill={personagem.traco} />
    </G>
  ),
  sonolento: (
    <G>
      <Traco d="M135,128 Q144,136 153,128" />
      <Traco d="M167,128 Q176,136 185,128" />
      <Traco d="M137,138 L151,138" largura={3} />
      <Traco d="M169,138 L183,138" largura={3} />
    </G>
  ),
  lado: (
    <G>
      <Circle cx={138} cy={130} r={5.5} fill={personagem.traco} />
      <Circle cx={170} cy={130} r={5.5} fill={personagem.traco} />
    </G>
  ),
};

export type NomeDeSobrancelha = 'nenhuma' | 'brava' | 'preocupada' | 'erguida';

export const SOBRANCELHAS: Record<NomeDeSobrancelha, ReactElement | null> = {
  nenhuma: null,
  brava: (
    <G>
      <Traco d="M132,110 L152,118" largura={6} />
      <Traco d="M188,110 L168,118" largura={6} />
    </G>
  ),
  preocupada: (
    <G>
      <Traco d="M132,116 Q142,106 152,112" />
      <Traco d="M188,116 Q178,106 168,112" />
    </G>
  ),
  erguida: (
    <G>
      <Traco d="M134,106 Q144,100 154,106" />
      <Traco d="M186,106 Q176,100 166,106" />
    </G>
  ),
};

export type NomeDeBoca =
  | 'sorriso'
  | 'sorrisao'
  | 'triste'
  | 'reta'
  | 'aberta'
  | 'bocejo'
  | 'tensa'
  | 'pequena';

export const BOCAS: Record<NomeDeBoca, ReactElement> = {
  sorriso: <Traco d="M146,152 Q160,166 174,152" />,
  sorrisao: <Path d="M141,150 Q160,176 179,150 Z" fill={personagem.boca} />,
  triste: <Traco d="M146,164 Q160,150 174,164" />,
  reta: <Traco d="M146,158 L174,158" largura={6} />,
  aberta: <Ellipse cx={160} cy={158} rx={12} ry={9} fill={personagem.boca} />,
  bocejo: <Ellipse cx={160} cy={160} rx={13} ry={17} fill={personagem.boca} />,
  tensa: <Traco d="M146,160 Q153,154 160,160 Q167,166 174,160" />,
  pequena: <Ellipse cx={160} cy={158} rx={8} ry={7} fill={personagem.boca} />,
};

/* ── Cores de objeto ─────────────────────────────────────────────────────── */

/** Paleta dos objetos que entram na cena. Um objeto por cartão, no máximo (AC3). */
export const objeto = {
  agua: '#BFDCF2',
  aguaFunda: '#6BA8DC',
  aguaContorno: '#2F5D7C',
  louca: '#DCE7EC',
  loucaContorno: '#7E939F',
  espuma: '#FFFFFF',
  espumaContorno: '#C8D6DE',
  laranja: '#E8734A',
  laranjaEscuro: '#B44F2C',
  roxo: '#6B5B95',
  vermelho: '#D9534F',
  chumbo: '#3E4A55',
  lagrima: '#6BA8DC',
} as const;
