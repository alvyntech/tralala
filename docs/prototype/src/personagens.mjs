// Uma só linguagem de formas em todas as cenas. Os gestos são desenhados no mesmo plano das mãos.
export const personagens=['Téo','Lia','Dani']
export const cores=[['#E07B39','#FBEDE1'],['#3E6FB0','#E7EFF9'],['#2E8B57','#E8F4EC'],['#6B5B95','#EDEAF4']]
export function cena(id,perfil=0){
 const [pele,meio,rubor,cabelo,brilho]=[
  ['#F8C28C','#DA8657','#F48D79','#412E33','#704032'],
  ['#BA6C49','#87422F','#D66558','#312330','#563143'],
  ['#DB9660','#B96A49','#D37557','#342B36','#534052']
 ][perfil]
 const ink='#322633', olhos='#291E2A', white='#FFFEFB', teal='#278699', sombra='#166477', luz='#59C2C4', blue='#518DE4', dark='#303E64', red='#F76854', yellow='#FFBE48'
 const P=(d,f='none',s=ink,w=4.6)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
 const L=(d,c=ink,w=4.6)=>P(d,'none',c,w)
 const B=(d,f)=>P(d,f,'none',0)
 const O=(x,y,r,ry=r,f=ink,s='none',w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
 const G=(content,x=0,y=0,a=0,k=1,h=k)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k} ${h})">${content}</g>`
 const sym=fn=>fn(-1)+fn(1)
 const pair=s=>s+G(s,320,0,0,-1,1)
 const tween=perfil===2
 const hair=perfil===1?
 sym(i=>O(i*57,-52,31,30,cabelo,ink,5)+B(`M${i*75}-61q${-12*i}-21 ${-29*i}-9q${19*i} -1 ${29*i} 9`,brilho))+
 P('M-62 5C-84-21-64-60-37-63Q-22-79 4-67Q28-76 45-55C74-54 82-10 60 5L56-19Q42-15 37-30Q26-15 6-29Q-11-10-30-24Q-40-14-50-18L-57 6Z',cabelo)+L('M-45-40q8-14 23-12m9-1q9-6 19-3',brilho,6):
 tween?P('M-62 8Q-80-15-68-40L-75-42Q-63-58-46-59L-51-67Q-14-86 9-67L9-78Q29-74 39-60Q61-59 69-41L61-41Q75-27 61 6L52-3L48-25Q29-24 19-40Q12-21-14-19L-8-29Q-30-17-48-20L-53 1Z',cabelo)+B('M-55-41Q-40-61-10-58Q-30-55-43-41Z',brilho):
 P('M-58 7C-80-9-76-32-61-43Q-68-45-70-51Q-61-50-50-59Q-32-76-8-67Q-16-78-21-78Q4-83 18-68Q32-82 46-73Q34-71 32-63Q59-64 64-41Q81-28 61 4L54 6Q54-13 39-22Q24-15 6-28Q1-10-19-14Q-14-19-15-26Q-25-11-47-17L-55 5Z',cabelo)+
 B('M-50-38Q-37-60-11-53Q-29-49-35-38Q-42-31-50-38M-1-53Q8-55 13-47Q4-50-1-48Z',brilho)
 function face(m='normal',x=160,y=110,a=0,k=1){
  let happy=['feliz','gostei'].includes(m), rest=['calmo','dormir','pausa'].includes(m), down=['fome','triste','dor','medo','nao','nao-quero'].includes(m)
  const head=P('M-60 1C-60-38-39-55 0-55C40-55 60-30 60 1C79-11 85 28 57 27C51 52 28 65 0 65C-31 65-53 50-57 27C-84 27-79-11-60 1Z',pele)+
  B('M-55 25Q-48 47-18 56Q27 64 57 23Q48 61 0 62Q-40 62-55 25',meio)+
  sym(i=>G(L('M62 14Q64 7 68 13',meio,4)+O(39,25,tween?8:11,5.8,rubor),0,0,0,i,1))
  const eye=side=>{
   let look=['nao-quero','banheiro','passear','agua'].includes(m)?(m==='nao-quero'?-4:4):0
   let c=side*(tween?25:23)
   let detail=m==='dor'?L('M-8-6L7 1-7 7',olhos,5):
    happy?L('M-10 3Q-1-12 10 3',olhos,6):
    rest?L('M-10 1Q-1 10 10 1',olhos,5):
    m==='cansado'?L('M-11 1Q-1 8 11 1M-6 10Q0 13 6 10',olhos,4):
    (m==='medo'?O(0,0,13,15,white,ink,3.6):'')+
    O(look*side,0,tween?6.4:7.2,m==='bravo'?7:10,olhos)+O(look*side-side*2,-4,2.45,2.45,white)
   let brow=m==='bravo'||m==='dor'?L('M-10-11L10-19',ink,6):
   ['triste','medo','fome','ajuda'].includes(m)?L('M-9-20Q-5-14 9-16',ink,4):
   tween?L('M-9-16Q1-20 10-16',ink,4):''
   return G(brow+detail,c,8,0,side,1)
  }
  const mouth=happy||['ola','brincar'].includes(m)?
    P('M-18-2Q-1 2 18-2Q13 19 0 18Q-14 17-18-2Z','#602335',ink,4)+B('M-9 10Q-1 4 9 10Q2 20-9 10','#FF7F79'):
    ['medo','cansado','agua','ajuda'].includes(m)?O(0,4,m==='agua'?11:9,m==='cansado'?14:10,'#692939',ink,4)+B('M-6 8Q0 3 6 8Q0 15-6 8',rubor):
    m==='escovar-dentes'?P('M-17-5Q0-2 17-5V3Q0 17-17 3Z',white,ink,3.5):
    ['bravo','nao','nao-quero','pausa'].includes(m)?L('M-10 2H10',ink,5):
    down?L('M-11 6Q0-5 11 6',ink,5):L('M-12 0Q0 12 12 0',ink,5)
  return G(head+hair+sym(eye)+G(mouth,0,32)+(m==='triste'?P('M-30 18Q-47 37-33 40Q-17 40-30 18','#6BCAFF','#2B5279',3):'')+
    L('M-2 19q2 2 5 0',meio,3.3),x,y+(tween?3:0),a,k*(tween?.86:1),k*(tween?.96:1))
 }
 const torso=P('M136 169Q105 169 105 197L111 216L112 262Q160 283 208 262L209 216L215 197Q215 169 184 169Z',teal)+
 B('M115 216L123 241Q159 260 196 240L205 212V261Q157 280 115 261Z',sombra)+
 P('M139 163Q160 207 181 163L178 148H142Z',pele,ink,4)+
 (tween?P('M133 163Q108 164 117 179L154 203L160 184L167 203L205 179Q211 165 187 163L160 183Z',sombra)+L('M149 193V211M173 193V210',white,4):L('M134 170Q160 204 186 170',luz,5))
 const arm=(d,w=24)=>L(d,ink,w+8)+L(d,pele,w)
 const sleeve=(x=117,y=184,a=18)=>G(P('M-16 4C-18-18 15-17 16 4V24H-16Z',teal)+B('M-14 15H14V21H-14Z',luz),x,y,a)
 const mirror=s=>G(s,320,0,0,-1,1)

 // Em cada pose o ponto (0,0) fica no pulso. O traço aberto, com a mesma
 // largura do braço, evita a linha de uma "pulseira" entre pulso e mão.
 const dobra=perfil===1?'#412E33':'#87422F'
 const mao=(contorno,dobras='')=>B(contorno,pele)+(dobras?L(dobras,dobra,3):'')+L(contorno,ink,4.2)
 const solta=mao(
  'M-14 0C-14 9-18 15-12 22Q-11 29-5 28Q0 34 5 29Q11 31 12 23L13 17'+
  'Q20 24 21 16Q21 13 14 0',
  'M-12 22L-11 16M-5 28L-4 18M5 29L6 19')
 const palma=mao(
  'M-14 0C-20-9-26-11-32-23C-35-30-28-35-23-29L-17-23L-21-44'+
  'C-22-52-13-54-11-46L-7-31L-7-52C-7-60 3-60 3-52L4-31L8-47'+
  'C10-55 19-53 18-45L15-26L21-37C25-44 33-39 30-32L23-12Q21-5 14 0',
  'M-17-23Q-7-21-6-12')
 const punho=mao(
  'M-14 0Q-20-6-20-19Q-20-26-14-27Q-13-36-5-33Q0-39 6-34'+
  'Q14-37 16-29Q23-27 21-18Q21-7 14 0',
  'M-5-33V-26M6-34V-26M16-29L15-21')+
  L('M-14-27L-4-25C3-24 1-15-5-16L-11-17',ink,3.6)
 const indicador=mao(
  'M0-14Q7-21 18-20L48-20C58-20 58-7 48-7L30-6'+
  'Q35-1 31 4Q34 11 26 13Q25 19 16 19Q7 19 0 14',
  'M31 4H22M26 13L19 12')+L('M9-11L21-10Q28-10 25-3Q24 0 16-1',ink,3.5)
 const apoio=mao(
  'M0-14L14-22C21-26 25-19 21-14L18-11L34-14C41-15 44-7 39-5'+
  'C49-5 49 4 40 5Q45 12 35 14Q36 21 27 21L14 20Q6 19 0 14',
  'M39-5L23-4M40 5H23M35 14L22 12')
 const perfilMao=mao(
  'M-14 0Q-20-13-17-25L-12-47Q-11-55-4-52Q2-60 8-52'+
  'Q15-53 15-45L16-16Q17-7 14 0',
  'M-4-52L-6-31M8-52L6-32')+L('M-17-25Q-12-33-8-26L-4-19',ink,3.6)
 const concha=mao(
  'M-16-10Q-7-6 5-7L16-16C22-21 30-16 26-7Q18 15 2 17Q-16 18-26 6'+
  'Q-35 3-33-5Q-40-14-33-17Q-31-24-24-19Q-20-22-16-10Z',
  'M5-7Q12-6 13 2M-24-19L-18-11M-33-17L-22-6M-33-5L-23 1')
 const juntar=mao(
  'M0-14Q11-22 25-17L40-11Q48-10 47-5Q58 0 47 5'+
  'Q46 11 37 10Q35 17 25 17Q10 18 0 14',
  'M47-5L26-8M47 5L26 1M37 10L24 9')
 const paraCima=mao(
  'M0-14Q10-14 17-24Q25-31 28-24Q29-19 21-13Q31-13 42-21'+
  'Q48-26 51-21Q59-23 57-15Q53-7 44 1Q31 16 0 14',
  'M21-13Q17-10 14-10M51-21Q44-13 34-10M44 1Q36 5 29 5')
 const positivo=mao(
  'M-14 0Q-24-8-22-31Q-10-46-10-62C-9-72 4-72 6-60Q9-49 5-39H20'+
  'C29-39 32-32 27-26Q34-20 27-14Q31-7 23-3Q21 4 14 0',
  'M27-26H13M27-14H13M23-3L12-4')
 const rest=arm('M111 198Q97 214 98 235')+sleeve()+G(solta,98,235,-2)
 const restR=G(rest,320,0,0,-1,1)
 const both=rest+restR
 const raised=arm('M112 190Q62 191 49 143')+sleeve(113,189,83)+G(palma,49,143,-15,-1,1)
 const legs=pair(P('M120 238H160V263L153 308H114L119 251Z',dark)+P('M116 299H150L154 317H94Q92 306 116 299Z',blue)+L('M98 313H151',white,4))
 const person=(m,arms=both,over='',x=160,y=110,a=0,k=1,body=torso)=>body+arms+face(m,x,y,a,k)+over
 const bookend=pair(arm('M113 193Q78 207 73 236')+sleeve(117,187,46)+G(solta,73,236,10))
 let result=''
 switch(id){
 case 'fome':
  result=person(id,pair(arm('M107 198Q80 240 111 240')+sleeve()+G(apoio,111,240,-6)));break
 case 'agua':{
  const copo=G(P('M-32-26H33L26 44Q0 51-26 44Z','#DAF6FF','#234E6D',5)+
   B('M-26-5Q-5-12 26-4L21 41Q0 45-21 41Z','#4CB9F5')+L('M-20-14L-18 12',white,5),189,157,-19)
  const segurar=mao('M228 193L210 198Q201 199 203 190Q195 190 197 182Q189 178 196 173'+
   'Q191 166 200 164L216 158C232 152 245 166 245 188',
   'M196 173L215 168M197 182L218 176M203 190L221 184')
  result=person(id,rest+arm('M211 200Q247 241 231 182')+sleeve(203,183,-31),copo+segurar,148,108,5);break
 }
 case 'banheiro':
  result=P('M223 154Q222 148 230 148H267Q277 147 275 161L271 216Q270 225 258 226L263 263H200L212 233Q171 225 171 200H223Z',white,'#334765',5)+
   P('M168 194H231Q241 195 239 205H168Q157 201 168 194','#97DEFA','#334765',4)+L('M212 234Q236 236 245 221M235 158H245','#334765',4)+
   G(legs+person(id,rest+arm('M209 188L228 191')+sleeve(198,185,-75),
    G(indicador,228,191,11),160,110,5),-23,11,0,.82);break
 case 'dormir':
  result=person(id,sleeve(117,185,29),
   arm('M104 204C77 243 97 234 117 202')+G(perfilMao,117,202,-48)+
   arm('M211 204C246 272 175 231 134 191')+sleeve(203,186,-22)+
   G(perfilMao,134,191,-48),141,107,-24);break
 case 'dor':{
  const dorso=mao(
   'M-14 0Q-24-9-30-20C-34-27-27-32-22-26L-18-21L-18-42'+
   'C-18-49-10-50-9-43L-8-30L-6-49C-5-57 4-56 4-48L3-30L8-45'+
   'C10-52 18-49 16-42L12-27L18-35C22-41 29-36 25-29L20-16Q19-7 14 0',
   'M-18-21L-17-15')
  result=person(id,restR,
   arm('M95 189Q48 199 65 161L82 119')+sleeve(111,185,77)+G(dorso,82,119,24),158,114,-9);break
 }
 case 'ajuda':
  result=person(id,rest+arm('M216 196Q245 246 254 204')+sleeve(204,183,-36),
   G(palma,254,204,15,1.22),148,109,-7);break
 case 'feliz':result=person('feliz',pair(raised),'',160,108,-4);break
 case 'triste':result=person(id,both,'',159,121,-8);break
 case 'bravo':
  result=person(id,pair(arm('M101 197Q69 213 80 232')+sleeve(112,187,49)+G(punho,80,232,159)),'',160,118);break
 case 'medo':
  result=person(id,pair(arm('M106 198C78 249 119 251 133 219')+sleeve()),
   pair(G(punho,133,219,12,-1,1)),160,108,4);break
 case 'cansado':
  result=person(id,restR+arm('M96 194Q78 207 71 191')+sleeve(111,184,56),
   arm('M71 191Q66 178 117 142')+G(punho,117,142,47,-1,1),157,115,-8);break
 case 'calmo':result=person(id,bookend);break
 case 'escovar-dentes':{
  const escova=P('M149 147L263 153Q273 161 260 165L148 157Z',red)+
   P('M151 148V137H180V150Z',white,ink,3)+L('M160 139V145M170 139V145','#92C5D2',2.6)
  const pegar=mao('M222 181Q211 174 211 160Q210 153 216 152Q216 143 225 145'+
   'Q231 140 236 145Q245 142 246 149Q255 148 252 161Q250 176 250 181',
   'M225 145L224 153M236 145L235 156M246 149L245 159')+
   L('M216 152L226 154Q234 157 228 163L219 163',ink,3.6)
  result=person(id,rest+arm('M215 200Q240 229 236 181')+sleeve(203,185,-32),
   escova+pegar+O(144,139,9,8,white,'#397D9B',2)+O(170,127,6,6,white,'#397D9B',2)+O(151,118,4,4,white,'#397D9B',2));break
 }
 case 'banho':{
  const suds=(x,y,r)=>O(x,y,r,r,white,'#407F9A',3.5)
  const borda=mao('M-19 3Q-19-14-2-14Q13-14 22-1Q27 8 19 9L14 7Q16 21 9 20'+
   'Q5 27-1 22Q-7 24-10 18Q-18 19-19 3Z','M-10 18L-11 7M-1 22L-2 7M9 20L7 6M14 7L12 1')
  result=G(face('feliz',132,120,-8,.91)+suds(91,72,13)+suds(113,53,18)+suds(140,59,14)+suds(164,43,8)+
  L('M260 199V85Q258 67 238 76','#234E6D',16)+L('M260 199V85Q258 67 238 76','#67BCE3',7)+
  P('M205 72Q224 47 241 71L249 101Z','#6ACBED')+L('M211 91L207 100M224 97L217 111M237 103L226 122','#418DC4',6)+
  P('M45 185Q35 158 62 156Q84 153 90 170Q108 154 137 179Q134 146 172 149Q195 131 207 163Q245 138 250 189Z',white,'#397D9B',4)+
  P('M46 197L275 195Q268 262 232 262H85Q51 259 46 197Z','#73CAF2')+P('M41 181H275Q291 182 287 197Q285 203 272 203H43Q27 201 30 188Q31 182 41 181Z',white)+
  G(borda,102,181,5)+G(borda,190,181,-5,-1,1),0,3)
  break
 }
 case 'vestir':
  result=person('normal',pair(arm('M110 187L51 123')+G(palma,51,123,-13,-.9,.9)),
   P('M88 120L122 158Q158 182 196 153L232 120L258 164L221 200L209 247Q160 272 110 248L98 201L62 164Z',teal)+
   L('M116 162Q158 198 201 158M70 160L92 129M228 130L249 161',luz,7)+L('M98 201L119 213M221 200L198 215',sombra,5),159,103,4);break
 case 'sapato':
  result=G(person('normal',''),16,-13,0,.9)+
   P('M103 236Q68 195 47 221Q24 255 89 267H189V234Z',dark)+
   P('M137 212Q168 196 181 222L205 250H152Z',dark)+
   P('M153 219L185 211L219 231Q264 228 267 254L265 267H149Q136 248 153 219Z',red)+L('M148 256H263',white,7)+
   L('M181 225L177 235M193 230L187 239',white,6)+
   arm('M115 169Q83 219 119 223')+sleeve(121,156,24)+G(apoio,119,223,16)+
   arm('M205 172Q249 198 234 216')+sleeve(197,155,-37)+G(apoio,234,216,-25,-.93,.93);break
 case 'brincar':
  result=G(P('M104 210Q61 218 85 284L148 282V225Z',dark)+P('M95 268Q55 279 81 292H137L142 271Z',red)+
    torso,-4,5,0,.9)+
   G(O(194,213,61,61,yellow,ink,5)+B('M140 187Q164 163 198 156Q167 179 196 215Q147 210 150 250Q127 220 140 187M196 215Q233 180 240 179Q255 202 251 219Q225 197 196 215M196 215Q242 247 221 263Q196 275 172 266Q207 252 196 215',red)+O(196,215,11,11,white,ink,3),3,9)+
   arm('M198 165C237 146 287 179 261 195')+sleeve(186,174,-111)+G(apoio,261,195,-12,-1,1)+G(face(id,147,113,-8),-4,5,0,.9)+
   arm('M89 181Q69 220 128 211')+sleeve(98,168,39)+G(apoio,128,211,-11);break
 case 'passear':
  result=G(P('M108 154Q48 131 46 194L47 251Q66 272 115 251Z',yellow)+L('M65 189H95M61 203V222',red,5)+
   legs+person('passear',rest+arm('M220 185L250 174')+sleeve(203,189,-100),
    L('M121 171L133 255',ink,23)+L('M121 171L133 255',yellow,14)+G(indicador,250,174,-13),161,111,6),7,1,0,.85);break
 case 'eu':
  result=person(id,rest+arm('M211 199C240 220 237 234 214 229')+sleeve(203,185,-29),
   G(indicador,214,229,12,-1,1),160,108,5);break
 case 'quero':
  result=person(id,pair(arm('M106 199Q95 215 102 227')+sleeve(113,182,29)),
   pair(G(concha,102,231,-2,-1,1)));break
 case 'nao-quero':
  result=person(id,pair(arm('M109 201C95 249 60 247 60 225')+sleeve(118,185,17)),
   pair(G(palma,60,225,-8,-1,1)),147,108,-12);break
 case 'mais':
  result=person(id,pair(arm('M105 199C74 242 90 245 112 235')+sleeve()),
   pair(G(juntar,112,235,-22)));break
 case 'acabou':
  result=person('normal',pair(arm('M98 192Q82 201 63 189')+sleeve(112,185,72)+
   G(paraCima,63,189,12,-.94,.94)),'',160,116);break
 case 'ola':result=person(id,rest+mirror(raised),'',160,109,-5);break
 case 'nao':
  result=person(id,pair(arm('M111 193Q89 227 99 251')+sleeve()),
   pair(arm('M99 251L185 202')+G(perfilMao,185,202,59)));break
 case 'pausa':
  result=person(id,arm('M108 206Q91 247 78 246')+arm('M212 206C238 252 152 289 152 265')+pair(sleeve()),
   arm('M78 246Q74 199 124 199')+G(perfilMao,152,265)+G(perfilMao,124,199,90));break
 case 'gostei':
  result=person(id,rest+arm('M214 201Q250 254 261 196')+sleeve(203,184,-27),
   G(positivo,261,196,-6),150,110,-6);break
 case 'perfil':{
  const side=(perfil===1?O(122,65,32,32,cabelo,ink,5)+O(177,51,26,26,cabelo,ink,5):'')+P('M108 100Q116 57 165 62Q216 61 217 119L227 128Q229 137 216 136Q212 173 174 173Q112 171 108 100Z',pele)+
   P('M112 145Q78 108 109 65L97 69Q108 39 146 43L141 31Q162 22 181 40Q201 28 214 38L204 44Q237 48 225 92Q193 90 177 77Q181 89 187 95L156 87L148 116Q124 108 131 143Z',cabelo)+
   (tween?P('M128 160L163 173L184 164L188 182L157 189L112 168Z',sombra):'')+O(138,125,14,15,pele,ink)+O(199,115,6,10)+O(200,111,2,2,white)+O(179,133,12,6,rubor)+L('M196 145Q202 151 212 147')
  result=G(P('M131 255H183L179 301H198Q210 303 213 315H129Z',dark)+P('M130 299H192Q213 300 214 316H129Z',blue)+P('M130 169Q166 142 185 177Q203 206 192 263H117Z',teal)+arm('M149 197L150 239')+sleeve(150,184,0)+G(solta,150,239)+side,20,4,0,.875);break
 }
 case 'sentado':
  result=G(person('normal',''),24,-8,0,.85)+
   pair(P('M160 221Q125 202 94 222Q63 242 87 264L147 260L160 255Z',dark)+P('M136 224Q112 208 101 238Q93 265 124 273Q149 281 149 257Z',red)+L('M136 252L113 243',white,5))+
   pair(arm('M114 161Q102 196 106 216',21)+sleeve(120,148,21)+G(solta,106,216,-22,.9));break
 case 'frente':result=G(legs+person('normal'),20,4,0,.87);break
 default:throw new Error('Sem ilustração para '+id)
 }
 return `<g stroke-linecap="round" stroke-linejoin="round">${result}</g>`
}

export function desenho(id,perfil=0){
 return `<svg viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="160" cy="150" r="136" fill="var(--suave)"/>${cena(id,perfil)}</svg>`
}
