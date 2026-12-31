import {cena} from '../src/personagens.mjs'
import {PRANCHAS} from '../src/catalogo.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
const names=['teo','lia','dani']
const keys=PRANCHAS.flatMap(p=>p.cartoes.map(c=>c[0]))
const jsx=s=>s.replaceAll(/<(\/?)(path|g|ellipse)(?=[ >])/g,(_,end,t)=>'<'+end+t[0].toUpperCase()+t.slice(1))
 .replaceAll('stroke-width=','strokeWidth=').replaceAll('stroke-linecap=','strokeLinecap=').replaceAll('stroke-linejoin=','strokeLinejoin=')
 .replaceAll('><','>\n    <')
for(const [i,n] of names.entries()){
 const body=keys.map(id=>`  '${id}': () => (
    ${jsx(cena(id,i))}
  )`).join(',\n')
 writeFileSync('integracao/'+n+'.tsx',`// Gerado por integracao/gerar.mjs. Não editar os caminhos à mão.
import { Ellipse, G, Path } from 'react-native-svg'

export const ${n} = {
${body}
} as const
`)
}
const dir=process.env.TRALALA
if(dir){
 const source=readFileSync(dir+'/src/features/ilustracoes/Ilustracao.tsx','utf8')
 if(!source.includes('function IlustracaoBase(')||!source.includes('<DesenhoDaCena cena={cena} />'))throw Error('Confira se Ilustracao.tsx mudou')
 const novo=source.replace("import { memo, useState }", "import { desenhoNovo, type EstiloDeIlustracao } from './redesign/escolha';\nimport { memo, useState }")
 .replace('readonly esmaecida?: boolean;','readonly esmaecida?: boolean;\n  readonly estiloVisual?: EstiloDeIlustracao;')
 .replace('esmaecida = false,',"esmaecida = false,\n  estiloVisual = 'original',")
 .replace("const cena = buscarCena(arte.tipo === 'foto' ? (conceito ?? '') : arte.conceito);","const chave = arte.tipo === 'foto' ? (conceito ?? '') : arte.conceito;\n  const NovaCena = desenhoNovo(chave, estiloVisual);\n  const cena = buscarCena(chave);")
 .replace('{cena ? (',`{NovaCena ? (
        <NovaCena />
      ) : cena ? (`)
 writeFileSync('integracao/Ilustracao.tsx',novo)
}
