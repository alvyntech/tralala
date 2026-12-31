const fs=require('node:fs')
const src=fs.readFileSync('index.html','utf8').replace('tralala.prototipo.personagens.1','tralala.qa.'+Date.now()).replace('voz: true','voz: false').replace('const salvo = localStorage.getItem(CHAVE);','const salvo = null;').replace('localStorage.setItem(CHAVE, JSON.stringify(novos));','')
const spec=[[320,568],[360,740],[390,844],[430,932],[768,1024],[820,1180],[1024,768],[1194,834],[1280,720],[1440,900],[1680,1050],[844,390],[568,320]]
let html=`<html lang="pt-BR"><meta charset="utf-8"><title>Tralalá · Medidas</title><style>body{font:17px system-ui;color:#181339}iframe{border:0;position:absolute;left:0;top:100%;transform:scale(.2);transform-origin:0 0}p{margin:5px}#out{font:14px monospace;white-space:pre-line}</style><body><h1>Tralalá · Validação</h1><div id="out"></div><div id="host"></div><script>
const spec=${JSON.stringify(spec)}, source=${JSON.stringify(src).replaceAll('</script>','<\\/script>')}
const host=document.getElementById('host'),output=document.getElementById('out')
async function run(){
 const clips=Object.values(JSON.parse(source.split('const FALAS=')[1].split(';\\n')[0]))
 const ctx=new OfflineAudioContext(1,24000,24000)
 const decode=await Promise.all(clips.map(data=>ctx.decodeAudioData(Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0)).buffer)))
 output.append('ÁUDIO '+decode.filter(a=>a.duration>0).length+' MP3 decodificados')
 for(const [w,h] of spec){
 const frame=document.createElement('iframe');frame.width=w;frame.height=h;
 const loaded=new Promise(r=>frame.onload=r)
 frame.srcdoc=source;host.append(frame)
 await loaded
 const d=frame.contentDocument, win=frame.contentWindow
 await d.fonts.ready
 const q=s=>d.querySelector(s),click=s=>q(s).click()
 const issues=new Set()
 let count=0,mw=999,mh=999,minArt=999
 const inspect=()=>{
  count++
  if(d.documentElement.scrollWidth>w)issues.add('largura')
  if(d.documentElement.scrollHeight>h+2)issues.add('vertical '+d.documentElement.scrollHeight)
  for(const el of d.querySelectorAll('button')){
   if(!el.offsetWidth)continue
   if(el.offsetWidth<48||el.offsetHeight<48)issues.add('alvo '+el.className)
   if(el.matches('#grade .cartao')){
    mw=Math.min(mw,el.offsetWidth);mh=Math.min(mh,el.offsetHeight)
    minArt=Math.min(minArt,el.querySelector('.arte').offsetHeight)
    if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)issues.add('corte '+el.dataset.id)
   }
  }
  if(q('#frase').scrollHeight>q('#frase').clientHeight+1)issues.add('frase')
  if(q('#grade').scrollWidth>q('#grade').clientWidth+1)issues.add('grade')
  if(q('#painel').open&&q('#painel').scrollWidth>q('#painel').clientWidth)issues.add('painel')
 }
 for(const item of d.querySelectorAll('#pranchas button')){
  item.click();inspect()
  for(const a of d.querySelectorAll('#grade button')){a.click();inspect()}
  if(!q('#paginas').hidden){click('#proxima');inspect()}
  click('#limpar')
 }
 click('#cuidador');inspect()
 const [a,b]=q('.desafio strong').textContent.split(' × ')
 q('#resposta').value=String(Number(a)*parseInt(b));click('#adulto button');inspect()
 for(const key of ['personagem','guia','novo','cartoes','imprimir','arquivo','cadeado','info','ajustes']){
  click('[data-opcao="'+key+'"]');inspect()
  if(key==='personagem'){click('[data-perfil="2"]');click('#aplicar')}
  else if(key==='ajustes'){click('#grande');click('#salvar')}
  else click('#voltar')
 }
 click('#sair')
 for(const item of d.querySelectorAll('#pranchas button')){item.click();inspect()}
 let line=document.createElement('p')
 line.textContent='TESTE '+w+'x'+h+' • '+count+' • '+mw+'x'+mh+' • arte '+minArt+' • '+([...issues].join(',')||'OK')
 output.append(line);frame.remove()
 }
 output.append('FIM testes')
}
run().catch(e=>output.append('ERRO '+e.message+' '+e.stack.slice(0,225)))</script></body></html>`
const path=process.argv[2]||'testes/navegador.html'
fs.writeFileSync(path,html)
