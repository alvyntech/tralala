const fs=require('node:fs'),assert=require('node:assert/strict')
const {JSDOM,VirtualConsole}=require('jsdom')
process.chdir(require('node:path').resolve(__dirname,'..'))
const vc=new VirtualConsole(),errors=[],played=[]
vc.on('jsdomError',e=>{if(e.type!=='css-parsing'){errors.push(e.message);console.error(e.cause||e.message)}})
const D=new JSDOM(fs.readFileSync('index.html','utf8'),{
 url:'https://example.test/prancha',
 runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){
  w.matchMedia=()=>({matches:false,addEventListener(){}})
  w.structuredClone=structuredClone;w.HTMLElement.prototype.scrollIntoView=()=>{}
  w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')}
  w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.onclose?.()}
  w.HTMLMediaElement.prototype.pause=function(){}
  w.HTMLMediaElement.prototype.play=async function(){played.push(this.src);this.onended?.()}
  w.URL.createObjectURL=()=> 'blob:teste';w.URL.revokeObjectURL=()=>{}
  w.HTMLAnchorElement.prototype.click=function(){}
 }
})
const w=D.window,$=q=>w.document.querySelector(q),all=q=>[...w.document.querySelectorAll(q)],click=q=>{assert($(q),'ausente '+q);$(q).click()}
const total=()=>all('#frase .palavra').length
const guardian=()=>{
 click('#cuidador');const [a,b]=$('.desafio strong').textContent.split(' × ');$('#resposta').value=String(Number(a)*parseInt(b));click('#adulto button')
}
const op=a=>click('[data-opcao="'+a+'"]')
assert.equal(all('#grade button').length,6)
assert.equal($('#grade button:nth-child(2)').dataset.id,'agua')
click('#grade [data-id=agua]');click('#grade [data-id=agua]');assert.equal(total(),1)
click('#pranchas .nucleo');click('[data-id=eu]');assert.equal(total(),2)
click('#proxima');click('[data-id=pausa]');click('[data-id=nao]');click('[data-id=gostei]')
assert.equal(total(),4);assert.equal(played.length,5)
click('#ouvir');assert.equal(played.length,9);assert.deepEqual(played.slice(5),played.slice(0,4))
click('#desfazer');assert.equal(total(),3);click('#limpar');assert.equal(total(),0)
console.log('OK • fala, repetição, 5º cartão e frase mista')
guardian();op('personagem');click('[data-perfil="1"]');click('#aplicar')
op('ajustes');click('#voz');click('#contraste');click('#simples');click('#salvar');click('#sair')
assert(w.document.body.classList.contains('contraste'));assert(w.document.body.classList.contains('simples'))
click('#pranchas .necessidades')
for(const c of ['fome','banheiro','dormir','dor','ajuda']) click('[data-id='+c+']')
assert(!$('#avulsa').hidden);assert.equal(total(),4);assert.equal(played.length,9)
click('#avulsa');assert.equal(played.length,10);click('#limpar')
guardian();op('cartoes');click('.opcoes .opcao');click('#oculto');click('#salvar');click('#voltar')
op('imprimir');assert.equal(all('#previa .cartao').length,5);assert.equal($('#previa .grade').children[0].textContent,'');click('#voltar')
op('arquivo');assert($('#exportar'));click('#voltar')
op('guia');click('#seguir');click('#seguir');click('#seguir')
assert.equal($('#grade button:nth-child(2)').dataset.id,'agua')
assert($('#grade').innerHTML.includes('#BA6C49'))
console.log('OK • troca de personagem, contraste, som voluntário e posições na impressão')
guardian();op('personagem');click('[data-perfil="3"]');click('#aplicar');assert($('#grade img'));op('cadeado');$('#pin').value='1234';click('#pinSalvar');click('#sair')
click('#cuidador');$('#resposta').value='8765';click('#adulto button');assert(!$('#erro').hidden)
$('#resposta').value='1234';click('#adulto button');op('cadeado');click('#zerar');click('#apagar');click('#sair')
assert.equal(all('#grade button').length,6);assert.equal(w.localStorage.length,0)
assert.deepEqual(errors,[])
console.log('OK • barreira, PIN de teste, apagar dados e recomeçar')
w.close()
