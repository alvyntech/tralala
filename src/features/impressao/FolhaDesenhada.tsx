/**
 * Uma folha A4 da prancha, igual na prévia e no PDF.
 *
 * Nada aqui usa hook: `svg.ts` chama estas peças fora da tela. Só entram o nome da
 * prancha, os cartões e os créditos. Frase, registro e botões não têm por onde chegar.
 */

import type { ReactElement } from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  FeColorMatrix,
  Filter,
  G,
  Image,
  Rect,
  Text,
} from 'react-native-svg';

import { coresDaCategoria, estiloDaCategoria } from '@/design-system/categorias';
import { borda, contraste, fonte, letraDoRotulo, raio, superficie } from '@/design-system/tokens';
import { conceitoDoDesenho } from '@/domain/catalogo';
import { MARGEM, creditosDaFolha, type Folha, type LugarNaFolha } from '@/domain/folha';
import { rotuloEmLinhas } from '@/domain/rotulo';
import type { Cartao, Personagem, TamanhoDoTexto } from '@/domain/tipos';
import { Desenho } from '@/features/ilustracoes/Ilustracao';

export interface AparenciaDaFolha {
  readonly personagem: Personagem;
  readonly tamanhoDoTexto: TamanhoDoTexto;
  readonly altoContraste: boolean;
  readonly visualDiscreto: boolean;
  readonly pretoEBranco: boolean;
}

/** De onde vem a foto do cartão. `null` quando o arquivo não abre: aparece o desenho. */
export type FotoDoCartao = (cartao: Cartao) => string | null;

/** Entre a borda do cartão, o desenho e o rótulo. */
const RESPIRO = 7;
const DESENHO = { largura: 320, altura: 300 };

interface CartaoNoPapelProps extends Omit<LugarNaFolha, 'cartao'> {
  readonly cartao: Cartao;
  readonly foto: string | null;
  readonly aparencia: AparenciaDaFolha;
  /** Único no documento: as folhas saem todas na mesma página da web. */
  readonly chave: string;
}

function CartaoNoPapel({
  cartao,
  foto,
  aparencia,
  chave,
  x,
  y,
  largura,
  altura,
}: CartaoNoPapelProps): ReactElement {
  const { altoContraste, pretoEBranco } = aparencia;
  const larguraUtil = largura - 2 * (RESPIRO + borda.cartao);
  const { linhas, letra } = rotuloEmLinhas(cartao.rotulo, letraDoRotulo[aparencia.tamanhoDoTexto], {
    largura: larguraUtil,
    altura: altura * 0.4,
  });
  const alturaDoRotulo = linhas.length * letra.entrelinha;
  const alturaDaArte = altura - alturaDoRotulo - 3 * RESPIRO - borda.cartao;
  const escala = Math.min(larguraUtil / DESENHO.largura, alturaDaArte / DESENHO.altura);
  const centro = largura / 2;
  const topoDaArte = RESPIRO + borda.cartao / 2;
  const ladoDaFoto = Math.min(larguraUtil, alturaDaArte);
  const meioDaArte = topoDaArte + alturaDaArte / 2;

  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect
        x={borda.cartao / 2}
        y={borda.cartao / 2}
        width={largura - borda.cartao}
        height={altura - borda.cartao}
        rx={raio.cartao / 2}
        ry={raio.cartao / 2}
        fill={superficie.cartao}
        // Sem cor, todas as categorias dariam o mesmo cinza-médio. O contorno escuro
        // separa melhor os cartões.
        stroke={
          pretoEBranco ? contraste.tinta : coresDaCategoria(cartao.categoria, altoContraste).forte
        }
        strokeWidth={borda.cartao}
      />
      {foto ? (
        <G>
          <Defs>
            <ClipPath id={`recorte-${chave}`}>
              <Circle cx={centro} cy={meioDaArte} r={ladoDaFoto / 2} />
            </ClipPath>
            {pretoEBranco ? (
              <Filter id={`cinza-${chave}`}>
                <FeColorMatrix type="saturate" values="0" />
              </Filter>
            ) : null}
          </Defs>
          <Circle
            cx={centro}
            cy={meioDaArte}
            r={ladoDaFoto / 2}
            fill={estiloDaCategoria(cartao.categoria).suave}
          />
          <G clipPath={`url(#recorte-${chave})`}>
            <Image
              x={centro - ladoDaFoto / 2}
              y={meioDaArte - ladoDaFoto / 2}
              width={ladoDaFoto}
              height={ladoDaFoto}
              href={foto}
              preserveAspectRatio="xMidYMid slice"
              filter={pretoEBranco ? `url(#cinza-${chave})` : undefined}
            />
          </G>
        </G>
      ) : (
        <G
          transform={`translate(${centro - (DESENHO.largura * escala) / 2} ${
            meioDaArte - (DESENHO.altura * escala) / 2
          }) scale(${escala})`}
        >
          <Desenho
            chave={conceitoDoDesenho(cartao)}
            categoria={cartao.categoria}
            rotulo={cartao.rotulo}
            comCirculo={!aparencia.visualDiscreto}
            personagem={aparencia.personagem}
          />
        </G>
      )}
      {linhas.map((linha, indice) => (
        <Text
          key={indice}
          x={centro}
          y={
            altura -
            RESPIRO -
            borda.cartao -
            (linhas.length - 1 - indice) * letra.entrelinha -
            letra.tamanho * 0.1
          }
          fontFamily={fonte.familia}
          fontWeight="900"
          fontSize={letra.tamanho}
          fill={altoContraste || pretoEBranco ? contraste.tinta : superficie.tinta}
          textAnchor="middle"
        >
          {linha}
        </Text>
      ))}
    </G>
  );
}

export interface FolhaDesenhadaProps {
  readonly folha: Folha;
  readonly aparencia: AparenciaDaFolha;
  readonly fotoDe: FotoDoCartao;
}

export function FolhaDesenhada({ folha, aparencia, fotoDe }: FolhaDesenhadaProps): ReactElement {
  const { largura, altura, lugares, numero, total } = folha;
  const fotos = lugares.map(({ cartao }) => fotoDe(cartao));
  const titulo = total > 1 ? `${folha.titulo} · folha ${numero} de ${total}` : folha.titulo;

  return (
    <Svg viewBox={`0 0 ${largura} ${altura}`} width="100%" height="100%">
      <Rect x={0} y={0} width={largura} height={altura} fill={superficie.cartao} />
      <Text
        x={largura / 2}
        y={MARGEM + 16}
        fontFamily={fonte.familia}
        fontWeight="900"
        fontSize={17}
        fill={superficie.tinta}
        textAnchor="middle"
      >
        {`Tralalá · ${titulo}`}
      </Text>
      {lugares.map((lugar, indice) => (
        <CartaoNoPapel
          key={lugar.cartao.id}
          {...lugar}
          foto={fotos[indice]!}
          aparencia={aparencia}
          chave={`${numero}-${indice}`}
        />
      ))}
      <Text
        x={largura / 2}
        y={altura - MARGEM - 2}
        fontFamily={fonte.familia}
        fontWeight="700"
        fontSize={9}
        fill={superficie.tintaFraca}
        textAnchor="middle"
      >
        {creditosDaFolha(fotos.some(Boolean))}
      </Text>
    </Svg>
  );
}
