// Desenhos vetoriais do Tralalá, reaproveitados do protótipo v0.
// A chave de cada arte corresponde ao conceito de src/domain/catalogo.ts.
window.catalogoTralala = (() => {
const C = {pele:'#F0C08A', bochecha:'#E9A98C', tinta:'#3A2E2A', camisa:'#2E7D8F'};

const braco = d => `<path d="${d}" stroke="${C.pele}" stroke-width="21" stroke-linecap="round" fill="none"/>`;
const mao   = (x,y,r=14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.pele}"/>`;
const palma = (x,y,r=19) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.pele}"/>` +
  [-14,-5,4,13].map(dx=>`<rect x="${x+dx-3.5}" y="${y-r-11}" width="7" height="16" rx="3.5" fill="${C.pele}"/>`).join('');
const traco = (d,cor=C.tinta,w=5) => `<path d="${d}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

const TRONCO = `<rect x="150" y="168" width="20" height="22" fill="${C.pele}"/>` +
               `<rect x="116" y="182" width="88" height="90" rx="28" fill="${C.camisa}"/>`;

const CABECA = `<circle cx="160" cy="130" r="48" fill="${C.pele}"/>` +
  `<circle cx="114" cy="138" r="11" fill="${C.pele}"/><circle cx="206" cy="138" r="11" fill="${C.pele}"/>` +
  `<path d="M114,132 C114,76 206,76 206,132 C198,108 186,102 160,102 C132,102 122,114 114,132 Z" fill="${C.tinta}"/>` +
  `<circle cx="128" cy="148" r="8" fill="${C.bochecha}" opacity=".7"/>` +
  `<circle cx="192" cy="148" r="8" fill="${C.bochecha}" opacity=".7"/>`;

const OLHOS = {
  normal:`<circle cx="144" cy="130" r="5.5" fill="${C.tinta}"/><circle cx="176" cy="130" r="5.5" fill="${C.tinta}"/>`,
  feliz: traco('M136,133 Q144,122 152,133')+traco('M168,133 Q176,122 184,133'),
  fechado: traco('M136,128 Q144,137 152,128')+traco('M168,128 Q176,137 184,128'),
  arregalado:`<circle cx="144" cy="130" r="11" fill="#fff" stroke="${C.tinta}" stroke-width="3"/>`+
             `<circle cx="176" cy="130" r="11" fill="#fff" stroke="${C.tinta}" stroke-width="3"/>`+
             `<circle cx="144" cy="131" r="5" fill="${C.tinta}"/><circle cx="176" cy="131" r="5" fill="${C.tinta}"/>`,
  sonolento: traco('M135,128 Q144,136 153,128')+traco('M167,128 Q176,136 185,128')+
             traco('M137,138 L151,138',C.tinta,3)+traco('M169,138 L183,138',C.tinta,3),
  lado:`<circle cx="138" cy="130" r="5.5" fill="${C.tinta}"/><circle cx="170" cy="130" r="5.5" fill="${C.tinta}"/>`
};

const SOBR = {
  nenhuma:'',
  brava: traco('M132,110 L152,118',C.tinta,6)+traco('M188,110 L168,118',C.tinta,6),
  preocupada: traco('M132,116 Q142,106 152,112',C.tinta,5)+traco('M188,116 Q178,106 168,112',C.tinta,5),
  erguida: traco('M134,106 Q144,100 154,106',C.tinta,5)+traco('M186,106 Q176,100 166,106',C.tinta,5)
};

const BOCA = {
  sorriso: traco('M146,152 Q160,166 174,152',C.tinta,5),
  sorrisao:`<path d="M141,150 Q160,176 179,150 Z" fill="#B4534F"/>`,
  triste: traco('M146,164 Q160,150 174,164',C.tinta,5),
  reta: traco('M146,158 L174,158',C.tinta,6),
  aberta:`<ellipse cx="160" cy="158" rx="12" ry="9" fill="#B4534F"/>`,
  bocejo:`<ellipse cx="160" cy="160" rx="13" ry="17" fill="#B4534F"/>`,
  tensa: traco('M146,160 Q153,154 160,160 Q167,166 174,160',C.tinta,5),
  pequena:`<ellipse cx="160" cy="158" rx="8" ry="7" fill="#B4534F"/>`
};

const BRACOS_LADO = braco('M124,206 Q112,238 118,260') + braco('M196,206 Q208,238 202,260') +
                    mao(118,260) + mao(202,260);

/* cada conceito: {olhos, boca, sobr, atras, bracos, frente} */
const ARTE = {
  fome:{boca:'triste', bracos:braco('M124,208 Q116,242 142,248')+braco('M196,208 Q204,242 178,248'),
        frente:mao(142,248)+mao(178,248)+traco('M236,206 Q250,218 236,230','#E07B39',5)+traco('M252,194 Q274,218 252,242','#E07B39',5)},
  agua:{boca:'aberta', bracos:braco('M196,212 Q240,202 234,166')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:`<path d="M202,136 L246,136 L239,188 L209,188 Z" fill="#BFDCF2" stroke="#2F5D7C" stroke-width="4" stroke-linejoin="round"/>`+
               `<path d="M205,158 L243,158 L239,188 L209,188 Z" fill="#6BA8DC"/>`+mao(224,170)},
  banheiro:{boca:'reta',
        atras:`<rect x="248" y="128" width="58" height="50" rx="10" fill="#DCE7EC" stroke="#7E939F" stroke-width="4"/>`+
              `<rect x="248" y="178" width="58" height="14" rx="7" fill="#fff" stroke="#7E939F" stroke-width="4"/>`+
              `<ellipse cx="277" cy="208" rx="33" ry="21" fill="#fff" stroke="#7E939F" stroke-width="4"/>`+
              `<rect x="261" y="220" width="32" height="52" rx="8" fill="#DCE7EC" stroke="#7E939F" stroke-width="4"/>`,
        bracos:braco('M196,206 L236,200')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:mao(244,198,13)+`<rect x="252" y="192" width="22" height="11" rx="5.5" fill="${C.pele}"/>`},
  dormir:{olhos:'fechado', boca:'sorriso',
        bracos:braco('M124,204 Q106,186 128,172')+braco('M196,208 Q170,196 150,182'),
        frente:`<circle cx="130" cy="172" r="15" fill="${C.pele}" stroke="#D8A578" stroke-width="3"/>`+
               `<circle cx="152" cy="182" r="15" fill="${C.pele}" stroke="#D8A578" stroke-width="3"/>`},
  dor:{olhos:'normal', sobr:'brava', boca:'tensa',
        bracos:braco('M196,208 Q234,188 210,138')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:mao(206,128)+traco('M100,92 Q86,84 90,70','#D9534F',5)+traco('M126,74 Q124,58 136,52','#D9534F',5)},
  ajuda:{boca:'aberta', sobr:'preocupada',
        bracos:braco('M196,212 Q238,216 248,222')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:palma(252,222,23)},

  feliz:{olhos:'feliz', boca:'sorrisao', bracos:braco('M124,204 Q98,168 106,138')+braco('M196,204 Q222,168 214,138')+mao(106,136)+mao(214,136)},
  triste:{sobr:'preocupada', boca:'triste', bracos:BRACOS_LADO,
        frente:`<path d="M144,142 q7,11 0,16 q-7,-5 0,-16" fill="#6BA8DC"/>`},
  bravo:{sobr:'brava', boca:'reta',
        bracos:braco('M124,206 Q108,236 124,252')+braco('M196,206 Q212,236 196,252')+mao(124,252,16)+mao(196,252,16)},
  medo:{olhos:'arregalado', sobr:'preocupada', boca:'pequena',
        bracos:braco('M124,208 Q124,240 150,230')+braco('M196,208 Q196,240 170,230'), frente:mao(150,230,13)+mao(170,230,13)},
  cansado:{olhos:'sonolento', boca:'bocejo',
        bracos:braco('M196,208 Q228,188 192,140')+braco('M124,206 Q112,238 118,260')+mao(118,260), frente:mao(184,132)},
  calmo:{olhos:'fechado', boca:'sorriso', bracos:BRACOS_LADO},

  'escovar-dentes':{bracos:braco('M198,212 Q246,212 244,174')+braco('M124,206 Q108,236 116,258')+mao(116,258),
        frente:`<g transform="rotate(-14 200 164)"><rect x="178" y="157" width="76" height="14" rx="7" fill="#E8734A"/>`+
               `<rect x="146" y="150" width="32" height="27" rx="6" fill="#fff" stroke="${C.tinta}" stroke-width="3"/></g>`+
               mao(224,170)+
               `<circle cx="126" cy="148" r="7" fill="#fff" stroke="#8FA3B0" stroke-width="2"/>`+
               `<circle cx="114" cy="172" r="5" fill="#fff" stroke="#8FA3B0" stroke-width="2"/>`+
               `<circle cx="132" cy="188" r="4" fill="#fff" stroke="#8FA3B0" stroke-width="2"/>`},
  banho:{olhos:'feliz', boca:'sorriso', bracos:braco('M124,206 Q102,222 106,238')+braco('M196,206 Q218,222 214,238'),
        frente:`<path d="M46,238 h228 v30 a26,26 0 0 1 -26,26 h-176 a26,26 0 0 1 -26,-26 z" fill="#BFDCF2" stroke="#2F5D7C" stroke-width="4"/>`+
               [58,96,134,172,210,248].map(x=>`<circle cx="${x}" cy="238" r="19" fill="#fff" stroke="#C8D6DE" stroke-width="3"/>`).join('')},
  vestir:{olhos:'normal', boca:'sorriso', bracos:braco('M124,204 Q98,168 106,138')+braco('M196,204 Q222,168 214,138')+mao(106,136)+mao(214,136),
        frente:`<path d="M116,66 h88 a24,24 0 0 1 24,24 v14 h-20 v26 a12,12 0 0 1 -12,12 h-72 a12,12 0 0 1 -12,-12 v-26 h-20 v-14 a24,24 0 0 1 24,-24 z" fill="${C.camisa}"/>`},
  sapato:{boca:'sorriso', bracos:braco('M124,208 Q112,242 128,256')+braco('M196,208 Q208,242 192,256'),
        frente:`<path d="M116,280 q0,-34 34,-34 h18 q38,0 44,34 z" fill="#E8734A"/>`+
               `<rect x="110" y="278" width="102" height="14" rx="7" fill="#3E4A55"/>`+mao(128,256)+mao(192,256)},
  brincar:{olhos:'feliz', boca:'sorrisao', bracos:braco('M124,208 Q112,234 128,240')+braco('M196,208 Q208,234 192,240'),
        frente:`<circle cx="160" cy="246" r="40" fill="#E8734A" stroke="#B44F2C" stroke-width="4"/>`+
               `<path d="M124,238 q36,-16 72,0" stroke="#fff" stroke-width="6" fill="none"/>`+mao(128,240)+mao(192,240)},
  passear:{boca:'sorriso', atras:`<rect x="90" y="194" width="46" height="60" rx="12" fill="#6B5B95"/>`,
        bracos:braco('M196,204 L242,194')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:traco('M134,188 L186,266','#6B5B95',13)+mao(250,192,13)+`<rect x="258" y="186" width="22" height="10" rx="5" fill="${C.pele}"/>`},

  eu:{boca:'sorriso', bracos:braco('M198,212 Q228,246 180,240')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:mao(178,240)+`<rect x="146" y="234" width="34" height="12" rx="6" fill="${C.pele}" stroke="#D8A578" stroke-width="2"/>`},
  quero:{boca:'aberta', bracos:braco('M124,210 Q118,240 138,250')+braco('M196,210 Q202,240 182,250'),
        frente:`<ellipse cx="136" cy="252" rx="19" ry="12" fill="${C.pele}"/><ellipse cx="184" cy="252" rx="19" ry="12" fill="${C.pele}"/>`},
  'nao-quero':{olhos:'lado', boca:'triste', bracos:braco('M124,208 Q106,216 110,208')+braco('M196,208 Q214,216 210,208'),
        frente:palma(106,200,21)+palma(214,200,21)},
  mais:{boca:'sorriso', bracos:braco('M124,208 Q116,230 140,214')+braco('M196,208 Q204,230 180,214'),
        frente:mao(144,212,16)+mao(176,212,16)},
  acabou:{sobr:'erguida', boca:'pequena', bracos:braco('M124,204 Q94,206 82,190')+braco('M196,204 Q226,206 238,190'),
        frente:`<ellipse cx="76" cy="186" rx="17" ry="12" fill="${C.pele}"/><ellipse cx="244" cy="186" rx="17" ry="12" fill="${C.pele}"/>`},
  ola:{olhos:'feliz', boca:'sorrisao', bracos:braco('M196,206 Q228,180 220,148')+braco('M124,206 Q112,238 118,260')+mao(118,260),
        frente:palma(218,142)},

  // Rótulos propostos para a v7. Nenhuma das 24 chaves anteriores muda.
  nao:{sobr:'brava', boca:'reta',
    bracos:braco('M124,205 L191,250')+braco('M196,205 L129,250'),
    frente:mao(191,250)+mao(129,250)+traco('M135,242 L183,212','#D8A578',2)},
  pausa:{olhos:'fechado', boca:'reta',
    bracos:braco('M124,207 Q93,239 79,189')+braco('M196,207 Q228,239 241,189'),
    frente:palma(79,177,22)+palma(241,177,22)},
  gostei:{olhos:'feliz',boca:'sorrisao',
    bracos:braco('M124,208 Q112,244 118,260')+mao(118,260)+braco('M196,209 Q230,232 235,197'),
    frente:`<path d="M218 209L215 174Q222 163 229 145Q241 142 238 165L256 165Q269 166 266 178L259 204Q257 213 245 212Z" fill="${C.pele}" stroke="#D8A578" stroke-width="3"/>`+
    traco("M252 178H265M252 188H263M251 198H261",'#D8A578',3)}
};

function desenho(id){
  const a = ARTE[id]; if(!a) return '';
  return `<svg viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`+
    `<circle cx="160" cy="150" r="133" fill="var(--suave)"/><g class="ilustracao" transform="translate(0 -12)">`+
      (a.atras||'') + TRONCO + (a.bracos ?? BRACOS_LADO) + CABECA +
      OLHOS[a.olhos||'normal'] + SOBR[a.sobr||'nenhuma'] + BOCA[a.boca||'sorriso'] +
      (a.frente||'') +
    `</g></svg>`;
}
const PRANCHAS = [
  {id:'necessidades', nome:'Preciso', cor:'necessidades', cartoes:[
    ['fome','ESTOU COM FOME'],['agua','QUERO ÁGUA'],['banheiro','BANHEIRO'],
    ['dormir','QUERO DORMIR'],['dor','ESTOU COM DOR'],['ajuda','PRECISO DE AJUDA']]},
  {id:'emocoes', nome:'Sinto', cor:'emocoes', cartoes:[
    ['feliz','ESTOU FELIZ'],['triste','ESTOU TRISTE'],['bravo','ESTOU BRAVO'],
    ['medo','ESTOU COM MEDO'],['cansado','ESTOU CANSADO'],['calmo','ESTOU CALMO']]},
  {id:'diaadia', nome:'Dia a dia', cor:'diaadia', cartoes:[
    ['escovar-dentes','ESCOVAR OS DENTES'],['banho','TOMAR BANHO'],['vestir','VESTIR A ROUPA'],
    ['sapato','CALÇAR O SAPATO'],['brincar','QUERO BRINCAR'],['passear','QUERO PASSEAR']]},
  {id:'nucleo', nome:'Falar', cor:'nucleo', cartoes:[
    ['eu','EU'],['quero','QUERO'],['nao-quero','NÃO QUERO'],
    ['mais','MAIS'],['acabou','ACABOU'],['ola','OLÁ'],
    ['nao','NÃO'],['pausa','PAUSA'],['gostei','GOSTEI']]}
];

return { PRANCHAS, desenho };
})();
