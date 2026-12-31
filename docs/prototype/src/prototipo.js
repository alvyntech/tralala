// Os scripts clássicos mantêm a abertura por file://, sem servidor ou build.

const $ = seletor => document.querySelector(seletor);
const simbolos = {
  cadeado: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  necessidades: '<path d="M12 2C10 6 4.7 10.3 4.7 14.3a7.3 7.3 0 1 0 14.6 0C19.3 10.3 14 6 12 2Z"/><path d="M8.5 14a3.6 3.6 0 0 0 2.5 3.7"/>',
  emocoes: '<circle cx="12" cy="12" r="9.4"/><path d="M8.5 9.5v.5M15.5 9.5v.5M8.5 14a4.1 4.1 0 0 0 7 0"/>',
  diaadia: '<circle cx="12" cy="12" r="4.4"/><path d="M12 1.5v2.4M12 20.1v2.4M1.5 12h2.4M20.1 12h2.4M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8"/>',
  nucleo: '<path d="M3 10a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v1a7 7 0 0 1-7 7h-3L5 21l.7-4.6A7 7 0 0 1 3 11Z"/><path d="M8 10.5h.1M12 10.5h.1M16 10.5h.1"/>',
  som: '<path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="M15.7 8.4a5 5 0 0 1 0 7.2M18.5 5.4a9 9 0 0 1 0 13.2"/>',
  apagar: '<path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-7-7Z"/><path d="m12 9 6 6m0-6-6 6"/>',
  lixeira: '<path d="M3.5 6h17M9 6V3h6v3M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',
  direita: '<path d="m9 5 7 7-7 7"/>',
  esquerda: '<path d="m15 5-7 7 7 7"/>',
  fechar: '<path d="m6 6 12 12M6 18 18 6"/>',
  novo: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 12h9M12 7.5v9"/>',
  cartoes: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  ajustes: '<path d="M6 3v7m0 6v5M12 3v3m0 6v9M18 3v10m0 6v2M4 12h4m2-4h4m2 7h4"/>',
  imprimir: '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M17 11h1"/><path d="M6 14h12v7H6Z"/>',
  arquivo: '<path d="M4 7V3h6l3 3h7v3M2 9h20l-2 11H4Z"/>',
  foto: '<path d="M3 6h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>',
  microfone: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.2"/>'
};
function icone(id) {
  return `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${simbolos[id]}</svg>`;
}
document.querySelectorAll('[data-icone]').forEach(el => el.insertAdjacentHTML('afterbegin', icone(el.dataset.icone)));

const CHAVE = 'tralala.prototipo.personagens.1';
const POR_PAGINA = 6;
const LIMITE = 4;
const originais = new Map(PRANCHAS.flatMap(p => p.cartoes));
const base = {
  versao: 7,
  ajustes: { personagem: 0, simples: false, voz: true, velocidade: 1, reduzir: true, contraste: false, grande: false,
    colunas: matchMedia('(min-width: 560px) and (orientation: landscape)').matches ? 3 : 2 },
  // A ordem vem sempre do arquivo. Uma posição oculta continua ocupada.
  pranchas: PRANCHAS.map(p => ({ id: p.id, cartoes: p.cartoes.map(([conceito, rotulo]) =>
    ({ conceito, rotulo, foto: '', audio: '', oculto: false })) }))
};
let dados = base;
let atual = 0;
let pagina = 0;
let frase = [];
let ultimaAvulsa=null;
let armazenamentoIndisponivel = false;
const ultimosToques = new Map();

function textoSeguro(texto) {
  const el = document.createElement('span');
  el.textContent = texto;
  return el.innerHTML.replaceAll('"', '&quot;');
}

function ilustrar(cartao) {
  if (cartao.foto) return `<img class="foto" src="${cartao.foto}" alt="">`;
  if (originais.has(cartao.conceito)) return retrato(cartao.conceito,dados.ajustes.personagem);
  return `<span class="inicial">${textoSeguro(Array.from(cartao.rotulo)[0])}</span>`;
}

// Um novo toque interrompe a reprodução anterior, inclusive no meio de uma frase.
const gravacoes = new Map();
let tocando;
let sequencia = 0;
let avisoTimer;
function aviso(texto) {
  const el = $('#alerta');
  clearTimeout(avisoTimer);
  el.textContent = texto;
  el.hidden = false;
  avisoTimer = setTimeout(() => { el.hidden = true; }, 4200);
}

function fonteDeAudio(c) {
  if (c.audio) return c.audio;
  return originais.get(c.conceito) === c.rotulo ? FALAS[c.conceito] : '';
}

function prepararAudio() {
  gravacoes.clear();
  for (const p of dados.pranchas) {
    for (const c of p.cartoes) {
      const arquivo = fonteDeAudio(c);
      if (arquivo) gravacoes.set(c.conceito, new Audio(arquivo));
    }
  }
}

function parar() {
  sequencia++;
  if (tocando) {
    tocando.onended = tocando.onerror = null;
    tocando.pause();
    tocando = null;
  }
  window.speechSynthesis?.cancel();
}

function vozLocal() {
  return window.speechSynthesis?.getVoices().find(v => v.localService && /^pt[-_]BR$/i.test(v.lang));
}

function falar(cartoes, velocidade = dados.ajustes.velocidade, previa = false) {
  parar();
  const vez = sequencia;
  const lista = cartoes.slice();
  function proximo() {
    if (vez !== sequencia || !lista.length) return;
    const c = lista.shift();
    const arquivo = previa && fonteDeAudio(c);
    const audio = previa ? (arquivo ? new Audio(arquivo) : null) : gravacoes.get(c.conceito);
    let tentouVoz = false;

    function falha() {
      if (vez !== sequencia) return;
      const msg = 'Sem som. Verifique o volume e a voz em português do aparelho.';
      if ($('#painel').open) erroPainel(msg);
      else aviso(msg);
      proximo();
    }
    function sintetizar() {
      if (vez !== sequencia || tentouVoz) return;
      tentouVoz = true;
      const voz = vozLocal();
      if (!voz) return falha();
      const fala = new SpeechSynthesisUtterance(c.rotulo.toLocaleLowerCase('pt-BR'));
      fala.voice = voz;
      fala.lang = 'pt-BR';
      fala.rate = velocidade;
      fala.onend = proximo;
      fala.onerror = falha;
      try { window.speechSynthesis.speak(fala); } catch { falha(); }
    }
    if (!audio) return sintetizar();
    let usouReserva=false;
    function reserva(){
      if(vez!==sequencia||usouReserva)return;
      usouReserva=true;
      if(!c.audio||originais.get(c.conceito)!==c.rotulo||previa)return sintetizar();
      audio.onended=audio.onerror=null;
      const local=new Audio(FALAS[c.conceito]);
      tocando=local;
      local.onended=proximo;
      local.onerror=sintetizar;
      local.playbackRate=velocidade;
      try{local.play().catch(sintetizar)}catch{sintetizar()}
    }
    tocando = audio;
    audio.onended = proximo;
    audio.onerror = reserva;
    try {
      audio.currentTime = 0;
      audio.playbackRate = velocidade;
      audio.play().catch(reserva);
    } catch { reserva(); }
  }
  proximo();
}

function tocar(c) {
  const agora = performance.now();
  if (agora - (ultimosToques.get(c.conceito) ?? -Infinity) < 300) return;
  if (dados.ajustes.voz) falar([c]);
  else if(frase.length===LIMITE){ultimosToques.set(c.conceito,agora);ultimaAvulsa=c; atualizarAvulsa();return}
  ultimosToques.set(c.conceito, agora);
  if (frase.length < LIMITE) {
    frase.push({ ...c, categoria: PRANCHAS[atual].id });
    mostrarFrase();
  }
}

function mostrarFrase() {
  ultimaAvulsa=null;atualizarAvulsa();
  const vazia = !frase.length;
  const el = $('#frase');
  el.innerHTML = vazia
    ? `<span class="vazio">${icone('nucleo')}</span><span><b>Minha frase</b><small>Toque em um cartão para começar</small></span>`
    : frase.map(c => `<span class="palavra ${c.categoria}"><span class="mini">${ilustrar(c)}</span><span class="dizer">${textoSeguro(c.rotulo)}</span></span>`).join('');
  el.setAttribute('aria-label', vazia ? 'Frase vazia' : 'Ouvir ' + frase.map(c => c.rotulo).join(' '));
  for (const id of ['frase', 'ouvir', 'limpar', 'desfazer']) $('#' + id).disabled = vazia;
}

function criarGrade(destino, indice, folha, interativa) {
  const p = dados.pranchas[indice];
  destino.className = 'grade ' + p.id;
  destino.replaceChildren();
  if(interativa){destino.scrollTop=0;destino.scrollLeft=0;}
  const itens = p.cartoes.slice(folha * POR_PAGINA, (folha + 1) * POR_PAGINA);
  for (const c of itens) {
    const el = document.createElement(interativa && !c.oculto ? 'button' : 'div');
    if (!c.oculto) {
      el.className = 'cartao';
      el.innerHTML = `<span class="arte">${ilustrar(c)}</span><span class="rotulo">${textoSeguro(c.rotulo)}</span>`;
      if (interativa) {
        el.setAttribute('aria-label', c.rotulo);
        el.dataset.id = c.conceito;
        el.addEventListener('click', () => {
          tocar(c);
          document.querySelector('#grade .escolhido')?.classList.remove('escolhido');
          el.classList.add('escolhido');
          clearTimeout(el.retirar);el.retirar=setTimeout(()=>el.classList.remove('escolhido'), 450);
        });
      }
    }
    destino.append(el);
  }
}

function mostrarPrancha() {
  const p = PRANCHAS[atual];
  const total = Math.ceil(dados.pranchas[atual].cartoes.length / POR_PAGINA);
  pagina = Math.min(pagina, total - 1);
  $('#grade').setAttribute('aria-label', p.nome);
  $('#aplicativo').dataset.pagina=p.id;
  criarGrade($('#grade'), atual, pagina, true);
  $('#paginas').hidden = total === 1;
  $('#anterior').disabled = pagina === 0;
  $('#proxima').disabled = pagina + 1 === total;
  $('#numero').textContent = (pagina + 1) + ' / ' + total;
  [...$('#pranchas').children].forEach((el, i) => el.setAttribute('aria-current', String(i === atual)));
}

function aplicar() {
  const a = dados.ajustes;
  document.body.classList.toggle('tres', a.colunas === 3);
  for (const chave of ['contraste', 'grande', 'reduzir','simples']) document.body.classList.toggle(chave, a[chave]);
  mostrarPrancha();
  mostrarFrase();
}

for (const [i, p] of PRANCHAS.entries()) {
  const el = document.createElement('button');
  el.className = p.id;
  el.innerHTML = categoriaIcone(i) + "<span>"+p.nome+"</span>";
  el.addEventListener('click', () => { atual = i; pagina = 0; mostrarPrancha(); });
  $('#pranchas').append(el);
}
$('#anterior').onclick = () => { pagina--; mostrarPrancha(); };
$('#proxima').onclick = () => { pagina++; mostrarPrancha(); };
$('#ouvir').onclick = $('#frase').onclick = () => falar(frase);
$('#desfazer').onclick = () => { parar(); frase.pop(); mostrarFrase(); };
$('#limpar').onclick = () => { parar(); frase = []; mostrarFrase(); };

// Área do cuidador e persistência local

// Apenas as escolhas do adulto persistem. O protótipo não grava toques nem frases.
function validarArquivo(valor) {
  function conferir(condicao) {
    if (!condicao) throw new Error('Arquivo inválido');
  }
  conferir(valor.versao === 7 && Array.isArray(valor.pranchas) && valor.pranchas.length === PRANCHAS.length);
  const { voz, velocidade, reduzir, contraste, grande, colunas } = valor.ajustes;
  conferir([voz, reduzir, contraste, grande].every(v => typeof v === 'boolean'));
  conferir([2, 3].includes(colunas) && [0.8, 1, 1.2].includes(velocidade));
  const vistos = new Set();
  const pranchas = valor.pranchas.map((p, i) => {
    const padrao = PRANCHAS[i];
    conferir(p.id === padrao.id && Array.isArray(p.cartoes));
    conferir(p.cartoes.length >= padrao.cartoes.length && p.cartoes.length <= 24);
    const cartoes = p.cartoes.map(({ conceito, rotulo, audio, foto, oculto }, j) => {
      conferir(typeof conceito === 'string' && !vistos.has(conceito));
      conferir(j < padrao.cartoes.length ? conceito === padrao.cartoes[j][0] : /^familia-[a-z0-9-]{1,50}$/.test(conceito));
      vistos.add(conceito);
      conferir(typeof rotulo === 'string' && rotulo.trim() && rotulo.length <= 20);
      conferir(typeof oculto === 'boolean');
      conferir(typeof foto === 'string' && (!foto || /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(foto)));
      conferir(typeof audio === 'string' && (!audio || /^data:audio\/(webm|ogg|mp4|wav);base64,[a-zA-Z0-9+/]+=*$/.test(audio)));
      return { conceito, rotulo, foto, audio, oculto };
    });
    for (let n = 0; n < cartoes.length; n += POR_PAGINA) {
      conferir(cartoes.slice(n, n + POR_PAGINA).some(c => !c.oculto));
    }
    return { id: p.id, cartoes };
  });
  const personagem = valor.ajustes.personagem ?? 3;
  const simples = valor.ajustes.simples ?? false;
  conferir(typeof simples==='boolean');
  conferir([0,1,2,3].includes(personagem));
  return { versao: 7, ajustes: { personagem, simples, voz, velocidade, reduzir, contraste, grande, colunas }, pranchas };
}

// Conferir a mídia do arquivo recebido antes de oferecer a troca de pranchas.
async function conferirMidias(itens) {
  for (const cartao of itens) {
    if (cartao.foto) {
      const imagem = new Image();
      imagem.src = cartao.foto;
      await imagem.decode();
    }
    if (cartao.audio) {
      await new Promise((resolve, reject) => {
        const audio = new Audio();
        const limite = setTimeout(reject, 5000);
        audio.oncanplay = () => { clearTimeout(limite); resolve(); };
        audio.onerror = () => { clearTimeout(limite); reject(); };
        audio.src = cartao.audio;
        audio.load();
      });
    }
  }
}

try {
  const salvo = localStorage.getItem(CHAVE);
  if (salvo) dados = validarArquivo(JSON.parse(salvo));
} catch { armazenamentoIndisponivel = true; }
aplicar();
prepararAudio();
vozLocal();

const painel = $('#painel');
const conteudo = $('#conteudo');
let sairDaTela;

function encerrarTela() {
  sairDaTela?.();
  sairDaTela = null;
  parar();
}

function tela(titulo, html, voltar = menu) {
  encerrarTela();
  $('#titulo').textContent = titulo;
  $('#voltar').hidden = !voltar;
  $('#voltar').onclick = voltar;
  conteudo.innerHTML = html + '<p id="erro" role="alert" hidden></p>';
  conteudo.scrollTop = 0;
  if (!painel.open) painel.showModal();
  $('#titulo').focus({ preventScroll: true });
}

function erroPainel(mensagem) {
  const erro = $('#erro');
  erro.textContent = mensagem;
  erro.hidden = !mensagem;
  if (mensagem) erro.scrollIntoView({ block: 'nearest' });
}

function salvar(novos, restaurar = false) {
  try {
    if (armazenamentoIndisponivel && !restaurar) throw new Error();
    localStorage.setItem(CHAVE, JSON.stringify(novos));
    armazenamentoIndisponivel = false;
  } catch {
    if (restaurar || !armazenamentoIndisponivel) {
      erroPainel('O navegador não conseguiu guardar os dados. Libere espaço e tente de novo. A prancha continua como estava.');
      return false;
    }
  }
  parar();
  dados = novos;
  aplicar();
  return true;
}

let pinDemo = "";
$('#cuidador').onclick = barreira;
$('#fechar').onclick = () => painel.close();
painel.onclose = () => {
  encerrarTela();
  conteudo.replaceChildren();
  $('#cuidador').focus({preventScroll:true});
};

function menu(mensagem) {
  painel.className = '';
  const itens = [
    ['personagem','Personagem','Escolha o desenho que vai acompanhar a prancha', escolherPessoa],
    ['novo', 'Novo cartão', 'Adicione uma foto e grave sua voz', () => editar()],
    ['cartoes', 'Meus cartões', 'Edite ou oculte sem mudar as posições', listar],
    ['ajustes', 'Voz e tela', 'Som, movimento, contraste e texto', ajustes],
    ['imprimir', 'Imprimir prancha', 'Veja a folha A4 em cores ou preto e branco', imprimir],
    ['arquivo', 'Guardar e restaurar', 'Leve as pranchas para outro aparelho', arquivo],
    ['guia','Primeiros passos','Experimente falar, desfazer e ouvir', () => guia(0)],
    ['cadeado','Acesso e dados','PIN de teste e apagar a demonstração',acesso],
    ['info', 'Sobre o Tralalá', 'Privacidade, ajuda e créditos', sobre]
  ];
  tela('Área do cuidador', `
    ${typeof mensagem === 'string' ? `<p class="sucesso" role="status">${mensagem}</p>` : ''}
    ${armazenamentoIndisponivel ? '<p class="atencao">O armazenamento local está indisponível ou contém uma cópia incompatível. Guarde um arquivo antes de sair.</p>' : ''}
    <div class="opcoes">${itens.map(([id,nome,ajuda]) => `
      <button class="opcao" data-opcao="${id}">${id==="personagem"?'<span class="amostra emocoes">'+retrato("ola",dados.ajustes.personagem)+'</span>':icone(id)}<span>${nome}<small>${ajuda}</small></span>${icone('direita')}</button>`).join('')}</div>
    <button id="sair" class="principal">Voltar à prancha</button>`, null);
  conteudo.querySelectorAll('.opcao').forEach((el, i) => { el.onclick = () => itens[i][3](); });
  $('#sair').onclick = () => painel.close();
}

function seletor(indice) {
  return `<label>Prancha<select id="escolha">${PRANCHAS.map((p,i) =>
    `<option value="${i}" ${indice === i ? 'selected' : ''}>${p.nome}</option>`).join('')}</select></label>`;
}

function listar(indice = atual, mensagem = '') {
  const p = dados.pranchas[indice];
  tela('Meus cartões', `
    ${seletor(indice)}
    ${mensagem ? `<p class="sucesso" role="status">${mensagem}</p>` : ''}
    <div class="opcoes ${p.id}">${p.cartoes.map((c,i) => `
      <button class="opcao">
        <span class="amostra">${ilustrar(c)}</span>
        <span>${textoSeguro(c.rotulo)}<small>Posição ${i+1}${c.oculto ? ' · Oculto' : ''}</small></span>
        ${icone('direita')}
      </button>`).join('')}</div>
    <button id="adicionar" class="principal">${icone('novo')}Novo cartão</button>`);
  $('#escolha').onchange = e => listar(Number(e.target.value));
  $('#adicionar').onclick = () => editar(indice);
  conteudo.querySelectorAll('.opcao').forEach((el, i) => { el.onclick = () => editar(indice, i); });
}

function ajustes() {
  const a = dados.ajustes;
  const escolha = (chave, titulo, legenda) => `<label class="alternar">
    <span>${titulo}<small>${legenda}</small></span>
    <input type="checkbox" id="${chave}" ${a[chave] ? 'checked' : ''}>
  </label>`;
  tela('Voz e tela', `
    ${escolha('voz','Falar ao tocar','Mesmo com esta opção desligada, a faixa da frase continua falando ao toque.')}
    <label>Velocidade da voz
      <select id="velocidade">
        <option value="0.8">Mais devagar</option><option value="1">Normal</option><option value="1.2">Mais rápido</option>
      </select>
    </label>
    <button class="secundario" id="testar">${icone('som')}Testar voz</button>
    ${escolha('reduzir','Reduzir movimento','A preferência de redução do aparelho também vale aqui.')}
    ${escolha('contraste','Alto contraste','Reforça as bordas e o texto.')}
    ${escolha('grande','Texto maior','Aumenta os rótulos dos cartões.')}
    ${escolha('simples','Visual discreto','Deixa a tela mais sóbria. Mantém os mesmos gestos, cores e posições.')}
    <label>Posição dos cartões
      <select id="colunas">
        <option value="2">2 colunas e 3 linhas</option>
        <option value="3">3 colunas e 2 linhas</option>
      </select>
      <small>Trocar a grade muda o lugar dos cartões. Ao girar a tela, mantemos a ordem que você escolheu.</small>
    </label>
    <button class="principal" id="salvar">Salvar ajustes</button>`);
  $('#velocidade').value = a.velocidade;
  $('#colunas').value = a.colunas;
  $('#testar').onclick = () => falar([dados.pranchas[0].cartoes[1]], Number($('#velocidade').value));
  $('#salvar').onclick = () => {
    const novos = { ...dados, ajustes: { ...a } };
    for (const chave of ['voz','reduzir','contraste','grande','simples']) novos.ajustes[chave] = $('#' + chave).checked;
    novos.ajustes.velocidade = Number($('#velocidade').value);
    novos.ajustes.colunas = Number($('#colunas').value);
    if(novos.ajustes.colunas!==a.colunas){
      tela('Mudar as posições?', '<p>As palavras passarão a ocupar '+novos.ajustes.colunas+' colunas. Mostre a mudança à criança antes de continuar.</p><button id="confirmar-grade" class="principal">Mudar a grade</button><button id="cancelar-grade">Manter como está</button>', ajustes)
      $('#confirmar-grade').onclick=()=>{if(salvar(novos)) menu('Ajustes salvos.')}
      $('#cancelar-grade').onclick=ajustes
      return
    }
    if (salvar(novos)) menu('Ajustes salvos.');
  };
}

function sobre() {
  tela('Sobre o Tralalá', `
    <img class="marca" src="${MARCA}" alt="Tralalá">
    <p>Ferramenta de apoio à comunicação. Não substitui avaliação ou acompanhamento fonoaudiológico.</p>
    <h2>Privacidade da demonstração</h2>
    <p>Este protótipo não pede cadastro, não rastreia o aparelho e não envia fotos, voz ou histórico de toques. Ele não tem anúncios.</p>
    <p>O navegador guarda seus cartões, ajustes e gravações neste dispositivo. Se você limpar os dados do navegador, pode perder suas mudanças. Guarde uma cópia antes.</p>
    <p>O arquivo da prancha contém as fotos e gravações. Compartilhe apenas com pessoas de confiança.</p>
    <p>Em Acesso e dados, você pode apagar as mudanças desta demonstração. Os arquivos que você já guardou ficam separados. Use apenas dados de teste.</p>
    <a href="https://tralala.alvyntech.com/privacidade/" target="_blank" rel="noopener noreferrer">O que este app não coleta ↗</a>
    <h2>Se o som não sair</h2>
    <p>Confira o volume de mídia, o modo silencioso e os fones conectados. Use “Testar voz” em Voz e tela. Cartões novos sem gravação precisam de uma voz local em português do Brasil.</p>
    <h2>Créditos</h2>
    <p>Ilustrações de Tralalá · Alvyn Tech. Voz sintética de demonstração gerada com Kokoro (pf_dora). Fonte Nunito sob SIL Open Font License 1.1.</p>
    <small>Protótipo da v7 para avaliação com dados fictícios.</small>`);
}

// Foto e voz são incorporadas à cópia local. Nenhum caminho externo é carregado.
function lerMidia(blob) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = reject;
    leitor.readAsDataURL(blob);
  });
}

async function reduzirFoto(file) {
  const imagem = new Image();
  imagem.src = URL.createObjectURL(file);
  try {
    await imagem.decode();
    const { naturalWidth: w, naturalHeight: h } = imagem;
    const lado = Math.min(w, h);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(480, lado);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(imagem,(w-lado)/2,(h-lado)/2,lado,lado,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(imagem.src); }
}

function editar(indice = atual, posicao = -1) {
  const novo = posicao < 0;
  const anterior = dados.pranchas[indice].cartoes[posicao];
  const cartao = anterior ? { ...anterior } : {
    conceito: 'familia-' + crypto.randomUUID(), rotulo: '', audio: '', foto: '', oculto: false
  };
  tela(novo ? 'Novo cartão' : 'Editar cartão', `
    <small>Use uma imagem de teste. Só a foto escolhida entra no cartão e na cópia local.</small>
    <div class="linha editor">
      <div class="amostra ${PRANCHAS[indice].id}" id="foto"></div>
      <div>
        <button id="escolher" class="secundario">${icone('foto')}Escolher foto</button>
        <button id="camera" class="secundario">Fotografar</button>
        <input type="file" accept="image/*" capture="environment" id="seletor-camera" hidden>
        <input type="file" accept="image/*" id="seletor-foto" hidden>
        <button class="texto" id="remover-foto">Retirar foto</button>
      </div>
    </div>
    <label>O que o cartão vai dizer?
      <input id="rotulo" type="text" placeholder="Ex. Quero colo" maxlength="20" autocomplete="off">
    </label>
    ${novo ? seletor(indice) : ''}
    <section>
      <h2>Voz da família</h2><small>Ao tocar em Gravar, o navegador pode pedir acesso ao microfone. O áudio fica no cartão e na cópia que você criar.</small>
      <small id="descricao-voz"></small>
      <div class="linha">
        <button id="gravar" class="secundario">${icone('microfone')}Gravar</button>
        <button id="escutar" class="secundario">${icone('som')}Ouvir</button>
        <button id="remover-voz" class="texto">Retirar voz</button>
      </div>
    </section>
    ${novo ? '' : `<label class="alternar"><span>Ocultar cartão<small>A posição fica livre até você exibi-lo de novo.</small></span>
      <input id="oculto" type="checkbox" ${cartao.oculto ? 'checked' : ''}></label>`}
    <button class="principal" id="salvar">Salvar cartão</button>`, novo ? menu : () => listar(indice));

  let ativo = true, gravador, temporizador, fluxo, processando = false;
  const gravar = $('#gravar');
  const salvarCartao = $('#salvar');
  const rotulo = $('#rotulo');
  rotulo.value = cartao.rotulo;
  function atualizar() {
    cartao.rotulo = rotulo.value.trim().toLocaleUpperCase('pt-BR');
    const temArquivo = originais.get(cartao.conceito) === cartao.rotulo;
    $('#foto').innerHTML = cartao.rotulo || cartao.foto ? ilustrar(cartao) : icone('foto');
    $('#remover-foto').hidden = !cartao.foto;
    $('#remover-voz').hidden = !cartao.audio;
    $('#descricao-voz').textContent = cartao.audio ? 'Gravação salva neste cartão.'
      : temArquivo ? 'O cartão usa o áudio do Tralalá.' : vozLocal()
        ? 'Sem gravação, o aparelho lê o texto em português.'
        : 'O navegador não identificou uma voz local em português. Grave o rótulo para ouvir sem internet.';
  }
  function pararMicrofone() {
    clearTimeout(temporizador);
    if (gravador?.state === 'recording') gravador.stop();
    fluxo?.getTracks().forEach(t => t.stop());
  }
  sairDaTela = () => { ativo = false; pararMicrofone(); };
  rotulo.oninput = atualizar;
  if (novo) $('#escolha').onchange = e => { $('#foto').className = 'amostra ' + PRANCHAS[Number(e.target.value)].id; };
  $('#escolher').onclick = () => $('#seletor-foto').click();
  $('#remover-foto').onclick = () => { cartao.foto = ''; atualizar(); };
  $('#camera').onclick = () => $('#seletor-camera').click();
  $('#seletor-camera').onchange = $('#seletor-foto').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    processando = true;
    salvarCartao.disabled = true;
    try {
      if (!/^image\/(jpeg|png|webp|heic|heif|avif|gif)$/.test(file.type)) throw new Error();
      cartao.foto = await reduzirFoto(file);
      if (ativo) atualizar();
    } catch {
      if (ativo) erroPainel('Não consegui abrir a foto. Tente outra imagem.');
    } finally {
      processando = false;
      salvarCartao.disabled = !!fluxo;
    }
  };
  $('#remover-voz').onclick = () => { parar(); cartao.audio = ''; atualizar(); };
  $('#escutar').onclick = () => {
    if (!cartao.audio && !cartao.rotulo) return erroPainel('Digite o texto do cartão primeiro.');
    erroPainel('');
    falar([cartao], dados.ajustes.velocidade, true);
  };

  function fimDaGravacao() {
    fluxo = null;
    gravar.innerHTML = icone('microfone') + 'Gravar';
    gravar.disabled = false;
    salvarCartao.disabled = processando;
    if (ativo) {
      $('#escutar').disabled = false;
      atualizar();
    }
  }
  gravar.onclick = async () => {
    if (gravador?.state === 'recording') { gravar.disabled = true; pararMicrofone(); return; }
    parar();
    gravar.disabled = salvarCartao.disabled = $('#escutar').disabled = true;
    try {
      fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!ativo) { pararMicrofone(); return; }
      const partes = [];
      gravador = new MediaRecorder(fluxo);
      gravador.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
      gravador.onstop = async () => {
        pararMicrofone();
        if (!ativo) return;
        try {
          const tipo = gravador.mimeType.split(';')[0];
          if (!partes.length || !/^audio\/(webm|mp4|ogg|wav)$/.test(tipo)) throw new Error();
          cartao.audio = await lerMidia(new Blob(partes, { type: tipo }));
        } catch {
          if (ativo) erroPainel('A gravação não foi salva. Tente novamente.');
        } finally { fimDaGravacao(); }
      };
      gravador.start();
      gravar.disabled = false;
      gravar.textContent = 'Parar gravação';
      $('#descricao-voz').textContent = 'Gravando por até 8 segundos…';
      temporizador = setTimeout(pararMicrofone, 8000);
    } catch {
      pararMicrofone();
      fimDaGravacao();
      if (ativo) erroPainel('Não consegui acessar o microfone. Confira a permissão de gravação do navegador.');
    }
  };

  salvarCartao.onclick = () => {
    atualizar();
    if (!cartao.rotulo || cartao.rotulo.length > 20) return erroPainel('Escreva um rótulo de até 20 caracteres.');
    const destino = novo ? Number($('#escolha').value) : indice;
    const novos = structuredClone(dados);
    const itens = novos.pranchas[destino].cartoes;
    if (novo && itens.length >= 24) return erroPainel('Esta prancha já tem 24 cartões. Escolha outra.');
    if (!novo) {
      if (cartao.audio && cartao.audio === anterior.audio && cartao.rotulo !== anterior.rotulo) {
        return erroPainel('O texto mudou. Grave o novo rótulo ou retire a voz anterior.');
      }
      cartao.oculto = $('#oculto').checked;
      const inicio = Math.floor(posicao / POR_PAGINA) * POR_PAGINA;
      itens[posicao] = cartao;
      if (!itens.slice(inicio, inicio + POR_PAGINA).some(c => !c.oculto)) return erroPainel('Deixe pelo menos um cartão visível nesta página.');
    } else itens.push(cartao);

    if (!cartao.oculto && !cartao.audio && originais.get(cartao.conceito) !== cartao.rotulo && !vozLocal()) {
      return erroPainel('Para este cartão falar sem internet, grave a sua voz ou instale uma voz local em português do Brasil.');
    }
    if (!salvar(novos)) return;
    prepararAudio();
    frase = frase.flatMap(c => {
      if (c.conceito !== cartao.conceito) return [c];
      return cartao.oculto ? [] : [{ ...c, ...cartao }];
    });
    atual = destino;
    pagina = Math.floor((novo ? itens.length - 1 : posicao) / POR_PAGINA);
    aplicar();
    listar(destino, 'Cartão salvo.');
  };
  atualizar();
}

function arquivo() {
  tela('Guardar e restaurar', `
    <section>
      <h2>Guardar uma cópia</h2>
      <p>O arquivo inclui as quatro pranchas, fotos, gravações e ajustes. Guarde-o em um lugar seguro.</p>
      <button class="principal" id="exportar">${icone('arquivo')}Guardar arquivo</button>
      <button class="secundario" id="compartilhar" hidden>Compartilhar cópia</button>
    </section>
    <section>
      <h2>Restaurar uma cópia</h2>
      <p>Escolha um arquivo JSON criado por este protótipo. Você poderá conferir os dados antes da troca.</p>
      <button class="secundario" id="escolher">Escolher arquivo</button>
      <input type="file" accept=".json,application/json" id="importar" hidden>
      <div id="confirmacao" hidden>
        <p id="resumo"></p>
        <p class="atencao">A cópia substituirá as pranchas e os ajustes deste navegador. Guarde uma cópia atual antes de continuar.</p>
        <div class="linha">
          <button id="confirmar" class="principal">Substituir e restaurar</button>
          <button id="cancelar">Cancelar</button>
        </div>
      </div>
    </section>`);
  let ativo = true;
  sairDaTela = () => { ativo = false; };
  const copia = new File([JSON.stringify(dados)], 'tralala-v7.json', { type: 'application/json' });
  if (navigator.canShare?.({ files: [copia] })) {
    $('#compartilhar').hidden = false;
    $('#compartilhar').onclick = async () => {
      try { await navigator.share({ files: [copia] }); }
      catch (e) { if (ativo && e.name !== 'AbortError') erroPainel('Não foi possível compartilhar a cópia.'); }
    };
  }
  $('#exportar').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(copia);
    link.download = copia.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  $('#escolher').onclick = () => $('#importar').click();
  $('#cancelar').onclick = arquivo;
  $('#importar').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    $('#confirmacao').hidden = true;
    $('#escolher').disabled = true;
    erroPainel('');
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error();
      const novos = validarArquivo(JSON.parse(await file.text()));
      const itens = novos.pranchas.flatMap(p => p.cartoes);
      await conferirMidias(itens);
      if (!ativo) return;
      $('#resumo').textContent = `Esta cópia tem 4 pranchas, ${itens.length} cartões, ${itens.filter(c => c.foto).length} fotos e ${itens.filter(c => c.audio).length} gravações.`;
      if (!vozLocal() && itens.some(c => !c.oculto && !fonteDeAudio(c))) {
        return erroPainel('Esta cópia tem cartões sem gravação e não encontramos voz local pt-BR. Instale a voz antes de restaurar. Sua prancha foi preservada.');
      }
      $('#confirmacao').hidden = false;
      $('#confirmar').onclick = () => {
        if (!salvar(novos, true)) return;
        frase = [];
        pagina = atual = 0;
        ultimosToques.clear();
        prepararAudio();
        aplicar();
        menu('Cópia restaurada.');
      };
    } catch {
      if (ativo) erroPainel('Arquivo inválido, incompatível ou maior que 8 MB. A prancha continua como estava.');
    } finally {
      if (ativo) $('#escolher').disabled = false;
    }
  };
}

function imprimir() {
  tela('Imprimir prancha', `
    ${seletor(atual)}
    <label class="alternar"><span>Preto e branco<small>Desligue para imprimir em cores.</small></span>
      <input id="cinza" type="checkbox"></label>
    <div id="previa"></div>
    <small>Escolha A4 e desative cabeçalhos e rodapés do navegador. Para gerar o arquivo, escolha “Salvar como PDF” na impressão.</small>
    <button class="principal" id="imprimir">${icone('imprimir')}Imprimir ou salvar PDF</button>`);
  const saida = $('#impressao');
  function atualizarPrevia() {
    const indice = Number($('#escolha').value);
    const p = dados.pranchas[indice];
    const total = Math.ceil(p.cartoes.length / POR_PAGINA);
    const mono = $('#cinza').checked;
    saida.className = mono ? 'mono' : '';
    saida.replaceChildren();
    for (let i = 0; i < total; i++) {
      const folha = document.createElement('article');
      folha.className = 'folha';
      folha.innerHTML = `<header><img class="marca" src="${MARCA}" alt="Tralalá">
        <b>${PRANCHAS[indice].nome}</b><span>${i+1} / ${total}</span></header>
        <div class="grade"></div>
        <footer>Ilustrações © Alvyn Tech · Todos os direitos reservados · Fotos da família · Nunito (SIL OFL 1.1)</footer>`;
      criarGrade(folha.querySelector('.grade'), indice, i, false);
      saida.append(folha);
    }
    $('#previa').className = saida.className;
    $('#previa').replaceChildren(...Array.from(saida.children, el => el.cloneNode(true)));
  }
  $('#escolha').onchange = $('#cinza').onchange = atualizarPrevia;
  $('#imprimir').onclick = () => window.print();
  sairDaTela = () => saida.replaceChildren();
  atualizarPrevia();
}
