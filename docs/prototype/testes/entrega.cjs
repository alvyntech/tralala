const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM,VirtualConsole}=require('jsdom')
process.chdir(require('node:path').resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
const errors=[],vc=new VirtualConsole()
vc.on('jsdomError',e=>{if(e.type!=='css-parsing')errors.push(e.message)})
function open(input,init={}){
 const data=read(input)
 assert(!data.includes('@@'))
 return new JSDOM(data,{url:'https://example.test/'+input,virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  w.structuredClone=structuredClone;w.matchMedia=()=>({matches:false})
  w.HTMLElement.prototype.scrollIntoView=()=>{}
  w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')}
  w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.onclose?.()}
  w.HTMLMediaElement.prototype.pause=function(){}
  if(init.backup)w.localStorage.setItem('tralala.prototipo.personagens.1',JSON.stringify(init.backup))
 }})
}
async function verify(){
 const {PRANCHAS}=await import('../src/catalogo.mjs')
 const {cena}=await import('../src/personagens.mjs')
 const keys=PRANCHAS.flatMap(p=>p.cartoes)
 assert.equal(keys.length,27)
 for(const [id] of keys){
  for(const [perfil,dir] of ['ilustracoes','galeria/lia','galeria/dani','cartoes'].entries()){
   const src=read(dir+'/'+id+'.svg')
   assert(!src.match(/<image|<text|NaN|undefined|<script|@@/))
   assert.equal(src.includes('id="ilustracao"'),dir!=='cartoes')
   assert(src.includes(cena(id,dir==='cartoes'?0:perfil)),`Arte desatualizada em ${dir}/${id}.svg`)
  }
  assert(fs.statSync('assets/audio/'+id+'.mp3').size>1000)
 }
 console.log('OK • catálogo, SVGs e MP3')
 const gal=open('personagens.html'),doc=gal.window.document
 for(let i=0;i<3;i++){
  doc.querySelector('[data-person="'+i+'"]').click()
  const cards=doc.querySelectorAll('[data-card]')
  assert.equal(cards.length,27)
  for(const btn of cards){
   const id=btn.dataset.card
   assert.equal(btn.querySelector('svg').textContent.trim(),'',`Texto solto na cena ${id} do perfil ${i}`)
   btn.click();assert(doc.querySelector('#comparar').open)
   assert.equal(doc.querySelector('#palavra').textContent,keys.find(k=>k[0]===id)[1])
   assert.equal(doc.querySelectorAll('.quadro svg').length,3)
   doc.querySelector('#fim').click()
  }
 }
 doc.querySelector('#teste').click()
 assert.equal(doc.querySelector('[data-card]').textContent,'')
 gal.window.close()
 console.log('OK • comparação de 81 desenhos, originais e teste sem rótulo')
 const backup={versao:7,ajustes:{voz:true,velocidade:1,reduzir:true,contraste:false,grande:false,colunas:2},pranchas:PRANCHAS.map(p=>({id:p.id,cartoes:p.cartoes.map(([conceito,rotulo])=>({conceito,rotulo,foto:'',audio:'',oculto:false}))}))}
 const app=open('index.html',{backup}),d=app.window.document,q=s=>d.querySelector(s),click=s=>q(s).click()
 assert(q('#grade .arte img'))
 click('#cuidador')
 const [a,b]=q('.desafio strong').textContent.split(' × ')
 q('#resposta').value=String(Number(a)*parseInt(b));click('#adulto button');click('[data-opcao=arquivo]')
 async function use(value){
  const input=q('#importar')
  await input.onchange({target:{files:[{size:2600,text:async()=>JSON.stringify(value)}],value:''}})
 }
 await use({...backup,versao:88});assert(q('#confirmacao').hidden);assert(!q('#erro').hidden)
 const next=structuredClone(backup)
 next.ajustes.personagem=2
 next.ajustes.simples=true
 next.pranchas[0].cartoes[1].oculto=true
 await use(next);assert(!q('#confirmacao').hidden);click('#cancelar');assert(q('#grade [data-id=agua]'))
 await use(next);click('#confirmar');assert.equal(q('#grade').children[1].textContent,'')
 assert(q('#grade').innerHTML.includes('#DB9660'))
 console.log('OK • cópia antiga preservada, recusa de versão inválida, cancelamento e restauração')
 assert.deepEqual(errors,[])
 app.window.close()
}
verify().then(()=>process.exit()).catch(e=>{console.error(e);process.exit(1)})
