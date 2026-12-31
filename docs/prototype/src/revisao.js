const $=q=>document.querySelector(q)
$('#marca').src=MARCA
let persona=0,board=-1,test=false
function render(){
 const raiz='galeria/pranchas'+['','-lia','-dani'][persona]
 $('#pdf').href=raiz+'-a4.pdf'
 $('#horizontal').href=raiz+'-horizontal-a4.pdf'
 $('#revisao').href='galeria/antes-e-depois.html?personagem='+['teo','lia','dani'][persona]
 $('.pessoas').innerHTML=personagens.map((name,i)=>`<button class="emocoes" aria-pressed="${persona===i}" data-person="${i}">${desenho('ola',i)}${name}</button>`).join('')
 $('#temas').innerHTML=['Todas',...PRANCHAS.map(p=>p.nome)].map((name,i)=>`<button data-board="${i-1}" aria-pressed="${board===i-1}">${name}</button>`).join('')
 $('#teste').setAttribute('aria-pressed',test)
 $('#teste').textContent=test?'Voltar aos rótulos':'Ver a 120 px sem texto'
 $('#itens').classList.toggle('teste',test)
 $('#itens').innerHTML=PRANCHAS.map((p,i)=>board===-1||i===board?p.cartoes.map(([id,title])=>`<button class="cartao ${p.id}" data-card="${id}" aria-label="Comparar ${title}">${desenho(id,persona)}${test?'':title}</button>`).join(''):'').join('')
}
document.onclick=e=>{
 let b=e.target.closest('button')
 if(!b)return
 if(b.id==='fim')return $('#comparar').close()
 if(b.dataset.card){
  const id=b.dataset.card,p=PRANCHAS.find(a=>a.cartoes.some(c=>c[0]===id))
  $('#palavra').textContent=p.cartoes.find(c=>c[0]===id)[1]
  $('.quadro').innerHTML=`<div><img alt="" src="${anteriores[id]}"><b>Original</b></div>`+personagens.map((name,i)=>`<div class="${p.id}">${desenho(id,i)}<b>${name}</b></div>`).join('')
  return $('#comparar').showModal()
 }
 if(b.id==='teste')test=!test
 if(b.dataset.person)persona=+b.dataset.person
 if(b.dataset.board)board=+b.dataset.board
 render()
}
render()
