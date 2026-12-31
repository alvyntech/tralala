function retrato(id,perfil){
 return perfil===3?`<img src="${classicos[id]}" alt="">`:desenho(id,perfil)
}
function categoriaIcone(i){
 const begin='<svg class="categoria" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7">'
 const inside=[
  '<path d="M24 4C20 12 9 21 9 29a15 15 0 0 0 30 0C39 21 28 12 24 4Z" fill="#70D4FF" stroke="#23557C"/><path d="M16 31q-1-4 3-9" stroke="white" stroke-width="4"/>',
  '<circle cx="24" cy="24" r="19" fill="#FFD069" stroke="#7F471C"/><path d="M17 20v2m14-2v2m-14 6q7 10 14 0" stroke="#462A33" stroke-width="3.4"/>',
  '<path d="M7 19L24 5l17 14v21H7Z" stroke="#205C54" fill="#9AE2C5"/><path d="M3 21 24 3l21 18" stroke="#205C54" stroke-width="4"/><path d="M18 40V29a6 6 0 0 1 12 0v11Z" fill="#fff" stroke="#205C54"/>',
  '<path d="M4 22Q4 6 24 6t20 16q0 16-21 16L11 44l2-9Q4 31 4 22Z" stroke="#553984" fill="#C5ACFF"/><path d="M15 22h.1m9 0h.1m9 0h.1" stroke-width="5" stroke="#43246B"/>'
 ]
 return begin+inside[i]+'</svg>'
}
function atualizarAvulsa(){
 const el=$('#avulsa')
 el.hidden=!ultimaAvulsa
 if(ultimaAvulsa){
  el.setAttribute('aria-label','Ouvir só '+ultimaAvulsa.rotulo)
  el.innerHTML=icone('som')+'<span>'+textoSeguro(ultimaAvulsa.rotulo)+'</span>'
  el.onclick=()=>falar([ultimaAvulsa])
 }else el.onclick=null
}
function barreira(){
 const a=12+Math.floor(Math.random()*16),b=3+Math.floor(Math.random()*7)
 painel.className='barreira'
 tela('Área do cuidador',`<div class="desafio">
  <div class="chave">${icone('cadeado')}</div>
  <p>${pinDemo?'Use o PIN que você criou nesta aba.':'Para acessar os ajustes, digite o resultado da conta.'}</p>
  <form id="adulto">
  ${pinDemo?'':'<strong>'+a+' × '+b+' = ?</strong>'}
  <input type="${pinDemo?'password':'text'}" autocomplete="off" inputmode="numeric" maxlength="4" pattern="[0-9]{1,4}" required id="resposta" aria-label="${pinDemo?'PIN de teste':'Resposta'}">
  <button class="principal">Entrar</button></form>
  <button id="cancelar">Voltar à prancha</button></div>`,null)
 $('#cancelar').onclick=()=>painel.close()
 $('#adulto').onsubmit=e=>{
  e.preventDefault()
  if($('#resposta').value===(pinDemo||String(a*b)))menu()
  else {$('#resposta').value='';erroPainel('Confira a resposta ou volte à prancha.');$('#resposta').focus()}
 }
 $('#resposta').focus()
}
function escolherPessoa(){
 let escolha=dados.ajustes.personagem
 const showPreview=()=>{
  $('#demoarte').innerHTML=['agua','triste','gostei'].map((id,n)=>`<div class="${PRANCHAS[[0,1,3][n]].id}">${retrato(id,escolha)}<b>${originais.get(id)}</b></div>`).join('')
  conteudo.querySelectorAll('[data-perfil]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===escolha)))
  $('#aplicar').textContent=escolha===dados.ajustes.personagem?'Manter '+personagens[escolha]:'Aplicar '+personagens[escolha]+' à prancha'
 }
 tela('Personagem',`<p>Escolham um desenho para acompanhar todas as palavras. Ele só muda quando você confirmar.</p>
 <div class="opcoesPessoa">${personagens.map((nome,i)=>`<button class="emocoes" data-perfil="${i}">${retrato('ola',i)}${nome}</button>`).join('')}</div>
 <h2>Como fica na prancha</h2><div id="demoarte"></div>
 <small>Trocar o personagem muda a aparência dos desenhos. As fotos, as vozes e o lugar das palavras ficam como estão.</small>
 <button id="aplicar" class="principal"></button><button id="manter">Cancelar</button>`)
 conteudo.querySelectorAll('[data-perfil]').forEach((el,i)=>el.onclick=()=>{escolha=i;showPreview()})
 $('#manter').onclick=()=>menu()
 $('#aplicar').onclick=()=>{
  if(escolha===dados.ajustes.personagem)return menu()
  const novos=structuredClone(dados)
  novos.ajustes.personagem=escolha
  if(salvar(novos))menu('Novo personagem na prancha. Você pode voltar ao anterior aqui.')
 }
 showPreview()
}
function guia(passo){
 const [titulo,dica,art]=[
  ['Um toque já fala','Aponte para o copo e toque no cartão. Aguarde a resposta da criança. Ela pode se comunicar sem repetir a palavra.','agua'],
  ['Também dá para recusar','Em Falar, a segunda página tem NÃO, PAUSA e GOSTEI. Se a criança recusar, respeite a escolha e pare.','pausa'],
  ['Uma frase de cada vez','Escolha até quatro cartões. Ouvir lê a sequência. Apagar retira o último cartão e a lixeira limpa a frase. A quinta palavra ainda pode ser ouvida.','ola']
 ][passo]
 const c=dados.pranchas.flatMap(p=>p.cartoes).find(x=>x.conceito===art)
 tela('Primeiros passos',`<div class="instrucao">
  <small>${passo+1} de 3 · Só para o adulto</small>
  <div class="emocoes">${retrato(art,dados.ajustes.personagem)}</div>
  <h2>${titulo}</h2><p>${dica}</p>
  <button id="ouvir-exemplo" class="secundario">${icone('som')}Ouvir exemplo</button>
  <button id="seguir" class="principal">${passo===2?'Voltar à prancha':'Próximo'}</button></div>`,passo?()=>guia(passo-1):menu)
 $('#seguir').onclick=()=>passo===2?painel.close():guia(passo+1)
 $('#ouvir-exemplo').onclick=()=>falar([{...c,rotulo:originais.get(art),audio:''}],1,true)
}
function acesso(){
 tela('Acesso e dados',`<h2>PIN da demonstração</h2>
 <p>Use quatro dígitos de teste. O PIN vale só até recarregar ou fechar a aba. Fica fora das cópias.</p>
 <label>PIN de teste<input type="password" inputmode="numeric" maxlength="4" autocomplete="off" id="pin"></label>
 <button id="pinSalvar" class="principal">${pinDemo?'Trocar':'Criar'} PIN</button>
 ${pinDemo?'<button id="removerPin">Voltar à conta de multiplicar</button>':''}
 <h2>Dados deste protótipo</h2>
 <p>As edições ficam neste navegador, separadas das outras versões do Tralalá. Para desfazer tudo, volte à prancha original do protótipo.</p>
 <button class="secundario" id="zerar">Apagar dados de teste</button>`)
 $('#pinSalvar').onclick=()=>{
  if(!/^[0-9]{4}$/.test($('#pin').value))return erroPainel('Digite quatro números de teste.')
  pinDemo=$('#pin').value
  menu('PIN ativo até recarregar ou fechar esta aba.')
 }
 if(pinDemo)$('#removerPin').onclick=()=>{pinDemo='';menu('PIN de teste removido.')}
 $('#zerar').onclick=()=>{
  tela('Apagar os dados de teste?',`<p>As fotos, as gravações, o PIN de teste e os ajustes desta demonstração serão apagados. Arquivos que você baixou ficam guardados. Não dá para desfazer.</p><button id="manter" class="principal">Manter meus dados</button><button class="secundario" id="apagar">Apagar e recomeçar</button>`,acesso)
  $('#manter').onclick=acesso
  $('#apagar').onclick=()=>{
   try{localStorage.removeItem(CHAVE)}catch{if(!armazenamentoIndisponivel)return erroPainel('Não foi possível apagar os dados do navegador.')}
   parar();dados=structuredClone(base);frase=[];pagina=atual=0;pinDemo='';ultimosToques.clear();prepararAudio();aplicar();menu('Prancha original da demonstração restaurada.')
  }
 }
}
