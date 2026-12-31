// Usado por todas as paginas
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const num=c=>(Math.abs(c)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}), rs=c=>(c<0?'−':'')+'R$ '+num(c);
const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const loja=j=>`https://store.steampowered.com/app/${+j.id}/`;
const arte=(u,c)=>u?`<img class="${c}" src="${esc(u+'/96fx96f')}" alt="" loading="lazy">`:`<span class="${c}"></span>`;
const insignia=(j,n)=>{const x=j.insignias?.[n-1];return x?`<span class="insignia" title="${esc(x.nome)}"><img src="${esc(x.arte)}" alt="" loading="lazy"><span><b>${esc(x.nome)}</b>Insígnia nível ${n}</span></span>`:''};
// Cada nivel da insignia tem nome e imagem proprios
const niveis=j=>j.insignias?.length?`<h3>A insígnia em cada nível</h3><ol class="niveis">${j.insignias.map((x,i)=>`<li><img src="${esc(x.arte)}" alt="" loading="lazy"><span>Nível ${i+1}</span><b>${esc(x.nome)}</b></li>`).join('')}</ol>`:'';
const sobra=(c,q='')=>`<span class="saldo ${c>0?'mais':''}">${c>0?'+':c<0?'−':''}${q}${num(c)}</span>`;
// "1.234,50", "2,5" e "R$ 3" viram centavos; texto invalido vira NaN
const centavos=t=>{t=t.trim().replace(/^R\$\s*/,'');return /^[\d.,]+$/.test(t)?Math.round(parseFloat(t.includes(',')||/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,'').replace(',','.'):t)*100):NaN};
const dia=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}, curta=s=>{const [,m,d]=s.split('-').map(Number);return `${d}/${m}`};

// Jogo fora da venda ou sem nenhuma carta com preco nao entra na lista
const jogos=DADOS.jogos.filter(j=>!j.semPreco&&j.conferidas).map(j=>({...j,sobra:j.volta-j.preco,lenta:j.vendas[0]<5,paradas:j.cartas.filter(c=>!c.vendas).length}));
const meus=new Set(ler('ja-tenho',[]));

// Conjuntos com o preco de todas as cartas conferido, do mais barato ao mais caro
const noMercado=c=>'https://steamcommunity.com/market/listings/753/'+encodeURIComponent(c.mercado);
const conjuntos=[...INSIGNIAS.conjuntos.filter(c=>c.cartas.every(x=>x.preco)),...DADOS.jogos.filter(j=>j.conferidas===j.total&&j.vendas[0]>=5)]
  .map(c=>{const cartas=c.cartas.map(x=>({...x,preco:x.compra??x.preco}));return {...c,cartas,custo:cartas.reduce((s,x)=>s+x.preco,0)}}).sort((a,b)=>a.custo-b.custo);

// Datas da pagina de eventos do Steamworks. Sem fim = ainda nao anunciada.
const PROMOCOES=[{nome:'Inverno',ini:'2026-12-17',fim:'2027-01-04'},{nome:'Primavera',ini:'2027-03-18',fim:'2027-03-25'},{nome:'Verão',ini:'2027-06-24',fim:'2027-07-08'},{nome:'Outono 2027'}];
function avisoPromo(hoje=new Date(new Date().setHours(0,0,0,0))){
  const l=PROMOCOES.filter(p=>p.fim&&dia(p.fim)>=hoje), agora=l.find(p=>dia(p.ini)<=hoje), prox=l.find(p=>dia(p.ini)>hoje);
  return (agora?`Promoção de ${agora.nome} até ${curta(agora.fim)}. `:'')+(prox?`Próxima${agora?'':' promoção'}: ${curta(prox.ini)}`:agora?'':'Próxima promoção: sem data');
}
// Jogos e cartas sao conferidos em dias diferentes, entao cada um mostra a sua data
function rodapeData(cartas,jogos){
  const dias=Math.floor((Date.now()-dia(cartas))/864e5), d=s=>curta(s).split('/').map(x=>x.padStart(2,'0')).join('/');
  $('#data').innerHTML=`<span>${avisoPromo()}.</span> <span>${jogos?`Preço dos jogos: ${d(jogos)}. Das cartas: ${d(cartas)}`:`Preço das cartas: ${d(cartas)}`}${dias>1?`, há ${dias} dias`:''}.</span>`;
}
