import { teo } from './teo'
import { lia } from './lia'
import { dani } from './dani'

const estilos = { teo, lia, dani } as const
export type EstiloDeIlustracao = 'original' | keyof typeof estilos

export function desenhoNovo(chave: string, estilo: EstiloDeIlustracao) {
  if (estilo === 'original' || !Object.prototype.hasOwnProperty.call(estilos, estilo)) return null
  const tabela = estilos[estilo]
  return Object.prototype.hasOwnProperty.call(tabela, chave)
    ? tabela[chave as keyof typeof tabela]
    : null
}
