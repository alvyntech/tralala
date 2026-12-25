/**
 * O tamanho das fotos guardadas — PRD v7, RF03.
 *
 * A foto original da câmera tem milhares de pixels de lado e pesa megabytes. O
 * cartão mostra um círculo que raramente passa de mil, e as fotos ainda vão dentro
 * do arquivo de backup: guardar a original só gastaria o espaço da família.
 */

/** Lado do quadrado guardado, em pixels. Continua nítido no maior cartão do tablet. */
export const LADO_MAXIMO_DA_FOTO = 1024;

export interface Enquadramento {
  /** `null` quando a foto já é pequena. Foto pequena nunca é ampliada. */
  readonly reduzir: { readonly width: number; readonly height: number } | null;
  /** O quadrado do meio, já na foto reduzida. `null` quando ela já é quadrada. */
  readonly recortar: {
    readonly originX: number;
    readonly originY: number;
    readonly width: number;
    readonly height: number;
  } | null;
}

/**
 * Como transformar a foto no quadrado do cartão.
 *
 * Reduz antes de recortar: ao contrário, o aparelho teria na memória duas cópias
 * da foto em tamanho cheio, e celular de entrada não aguenta.
 */
export function enquadrarFoto(largura: number, altura: number): Enquadramento {
  const menor = Math.min(largura, altura);
  if (!(menor >= 1)) throw new Error('Foto sem tamanho');

  const lado = Math.min(menor, LADO_MAXIMO_DA_FOTO);
  // O lado menor sai exato; o outro arredonda e nunca fica menor que ele.
  const width = Math.round((largura * lado) / menor);
  const height = Math.round((altura * lado) / menor);

  return {
    reduzir: lado < menor ? { width, height } : null,
    recortar:
      width === height
        ? null
        : {
            originX: Math.floor((width - lado) / 2),
            originY: Math.floor((height - lado) / 2),
            width: lado,
            height: lado,
          },
  };
}
