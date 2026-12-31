import {readFileSync,writeFileSync,mkdirSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync as run} from 'node:child_process'
import {PRANCHAS} from './src/catalogo.mjs'
import {cena,personagens,cores} from './src/personagens.mjs'
const fontkit=await import(process.env.FONTKIT||'fontkit')
const font=fontkit.openSync('./assets/fontes/nunito.woff2').getVariation({wght:930})
const write=(path,text)=>writeFileSync(path,text+'\n')
const art=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`
const move=(s,x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`
const paths=(str,y=350,size=26,x=160,max=290)=>{
 const {glyphs,positions,advanceWidth}=font.layout(str)
 const k=Math.min(size/font.unitsPerEm,max/advanceWidth)
 let left=0
 return `<g fill="#22303A" transform="translate(${x-advanceWidth*k/2} ${y}) scale(${k} ${-k})">${glyphs.map((g,i)=>{
  const pos=positions[i],d=g.path.toSVG(),p=`<path transform="translate(${left+pos.xOffset} ${pos.yOffset})" d="${d}"/>`
  left+=pos.xAdvance
  return d?p:''
 }).join('')}</g>`
}
const group=PRANCHAS.flatMap((p,b)=>p.cartoes.map(([id,label],n)=>({id,label,b,n})))
const sheets=[]
const png=(name,width)=>run('rsvg-convert',['-w',String(width),name+'.svg','-o',name+'.png'])
for(const [i,name] of personagens.entries()){
 const dir=i===0?'ilustracoes':'galeria/'+name.toLowerCase()
 mkdirSync(dir,{recursive:true})
 const cards=[]
 for(const {id,label,b} of group){
  const [fg,bg]=cores[b]
  const il=cena(id,i)
  write(dir+'/'+id+'.svg',art(320,300,'<g id="ilustracao">'+il+'</g>'))
  const words=label.split(' ')
  const lines=font.layout(label).advanceWidth*26/font.unitsPerEm<=284?paths(label):paths(words.slice(0,-1).join(' '),334)+paths(words.at(-1),365)
  const card=`<rect x="5" y="5" width="310" height="390" rx="28" fill="#fff" stroke="${fg}" stroke-width="6"/><circle cx="160" cy="154" r="136" fill="${bg}"/>${il}${lines}`
  if(!i)write('cartoes/'+id+'.svg',art(320,400,card))
  cards.push(card)
 }
 const collection=art(2072,2100,'<rect width="2072" height="2100" fill="#f4f6fc"/>'+cards.map((c,n)=>move(c,24+n%6*338,12+Math.floor(n/6)*418)).join('')+paths('Tralalá',1866,96,1540,760)+paths(name+'   /   27 cartões',1936,42,1540,760))
 const file='galeria/'+['teo','lia','dani'][i]+'-27'
 write(file+'.svg',collection);png(file,2072)
 for(const wide of [false,true]){
  const w=wide?1123:794, h=wide?794:1123,cols=wide?3:2
  const pages=[]
  for(let n=0;n<5;n++){
   const title='Tralalá   /   '+PRANCHAS[Math.min(n,3)].nome+(n>=3?(n===3?'   1 de 2':'   2 de 2'):'')
   let body=`<rect width="${w}" height="${h}" fill="white"/>`+paths(title,wide?44:53,26,w/2,690)
   body+=cards.slice(n*6,n*6+6).map((c,j)=>move(c,(wide?151:131)+(j%cols)*274,(wide?64:76)+Math.floor(j/cols)*329,.80)).join('')
   body+=paths('© Alvyn Tech  ·  Todos os direitos reservados  ·  Nunito OFL 1.1  ·  Prévia para avaliação',h-28,13,w/2,740)
   pages.push(art(w,h,body))
  }
  const tag=i===0?'':'-'+['teo','lia','dani'][i]
  sheets.push({pages,wide,path:'galeria/pranchas'+tag+(wide?'-horizontal':'')+'-a4.pdf'})
 }
}
const poses=['frente','perfil','sentado','feliz']
let lineup=`<rect width="1440" height="1200" fill="#fff"/>`+paths('Tralalá    /    Folha de personagens',54,38,720,1250)
for(let i=0;i<3;i++){
 lineup+=paths(personagens[i],124+i*359,27,720,900)
 for(let j=0;j<4;j++)lineup+=move(`<circle cx="160" cy="150" r="134" fill="${cores[j][1]}"/>`+cena(poses[j],i),48+j*344,136+359*i)
}
write('galeria/personagens.svg',art(1440,1200,lineup))
png('galeria/personagens',1440)
const tmp=mkdtempSync(tmpdir()+'/prancha-')
for(const {pages,wide,path} of sheets){
const width=wide?"297mm":"210mm",height=wide?"210mm":"297mm"
const pdfs=pages.map((s,i)=>{
 const file=tmp+'/'+i
 write(file+'.svg',s)
 run('rsvg-convert',['-f','pdf','--page-width',width,'--page-height',height,'-w',width,'-h',height,'-o',file+'.pdf',file+'.svg'])
 return file+'.pdf'
})
run('pdfunite',[...pdfs,path])
}
rmSync(tmp,{recursive:true})
const entries=group.map(({id})=>'  '+JSON.stringify(id)+': '+JSON.stringify(readFileSync('ilustracoes/'+id+'.svg','utf8').trim())).join(',\n')
write('integracao/cenas.ts',`// Fonte gerada. Cada chave corresponde ao conceito gravado no app.
export const cenas = {
${entries}
} as const
`)
console.log('81 ilustrações, 27 cartões, 3 folhas de contato, 4 poses por personagem e seis PDFs de 5 páginas.')
