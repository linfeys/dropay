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
// Preco conferido na Steam vale 7 dias; depois entra a estimativa da lista, que o robo le de hora em hora (uns)
const velho=c=>Date.now()-Math.min(...c.cartas.map(x=>+dia(x.em)))>7*864e5;
function comEstimativa(j){
  if(!j.conjunto||!velho(j)) return j;
  const media=j.conjunto/j.total;
  return {...j,uns:true,media:Math.round(media),volta:Math.round(media*j.caem/1.15)};
}
const jogos=DADOS.jogos.filter(j=>!j.semPreco&&j.conferidas).map(comEstimativa).map(j=>({...j,sobra:j.volta-j.preco,lenta:j.vendas[0]<5,paradas:j.cartas.filter(c=>!c.vendas).length}));
const tenho=ler('ja-tenho',[]), meus=new Set(Array.isArray(tenho)?tenho.filter(Number.isInteger):[]);

// Conjuntos com o preco de todas as cartas conferido, do mais barato ao mais caro
const noMercado=c=>'https://steamcommunity.com/market/listings/753/'+encodeURIComponent(c.mercado);
const conjuntos=[...INSIGNIAS.conjuntos.filter(c=>c.cartas.every(x=>x.preco)),...DADOS.jogos.filter(j=>j.conferidas===j.total)].filter(c=>!velho(c))
  .map(c=>{const cartas=c.cartas.map(x=>({...x,preco:x.compra??x.preco}));return {...c,cartas,custo:cartas.reduce((s,x)=>s+x.preco,0)}}).sort((a,b)=>a.custo-b.custo);
// Insignia de todos os jogos: vale o preco conferido; sem ele, o estimado da lista.js (uns). falta = alguma carta sem anuncio
function todasInsignias(){
  const certo=new Map(conjuntos.map(c=>[c.id,c])), semPreco=c=>({...c,cartas:c.cartas.map(({preco,compra,...x})=>x)}), det=new Map([...CARTAS,...INSIGNIAS.conjuntos.map(semPreco),...DADOS.jogos.filter(j=>!j.outras.length).map(semPreco)].map(c=>[c.id,c]));
  return LISTA.itens.map(([id,nome,n,custo,venda])=>({...(certo.get(id)||{cartas:[],...det.get(id),id,nome,custo,uns:true}),n,falta:!venda}))
    .sort((a,b)=>a.custo-b.custo||a.nome.localeCompare(b.nome));
}
const custoDe=(c,v=1)=>(c.uns?'uns ':'')+rs(c.custo*v);
const selo=(c,n)=>insignia(c,n)||'<span class="insignia vazia"></span>';
const buscaMercado=c=>`https://steamcommunity.com/market/search?appid=753&category_753_Game%5B%5D=tag_app_${+c.id}&category_753_cardborder%5B%5D=tag_cardborder_0&category_753_item_class%5B%5D=tag_item_class_2`;
const cartasDe=(c,titulo)=>(c.cartas.length?`<h3>${titulo}</h3><ol class="soltas">${c.cartas.map(x=>`<li><a href="${esc(noMercado(x))}" target="_blank" rel="noopener">${arte(x.arte,'arte')}<span>${esc(x.nome)}</span>${x.preco?`<b>${rs(x.preco)}</b>`:''}</a></li>`).join('')}</ol>`:'')
  +(c.uns?`<p class="sub">${c.cartas.length?'O preço deste conjunto é estimado.':'Ainda não tenho as cartas deste jogo aqui.'} <a href="${buscaMercado(c)}" target="_blank" rel="noopener">Ver o preço de cada carta na Steam</a></p>`:'')+niveis(c);
const quando=s=>`${curta(s.slice(0,10))} às ${s.slice(11).replace(':','h')}`;
const rodapeLista=()=>$('#data').textContent=`Estimativas de ${quando(LISTA.em)}.${conjuntos.length?' Os conferidos têm menos de 7 dias.':''}`;

// Datas da pagina de eventos do Steamworks. Sem fim = ainda nao anunciada.
const PROMOCOES=[{nome:'Inverno',ini:'2026-12-17',fim:'2027-01-04'},{nome:'Primavera',ini:'2027-03-18',fim:'2027-03-25'},{nome:'Verão',ini:'2027-06-24',fim:'2027-07-08'},{nome:'Outono 2027'}];
function avisoPromo(hoje=new Date(new Date().setHours(0,0,0,0))){
  const l=PROMOCOES.filter(p=>p.fim&&dia(p.fim)>=hoje), agora=l.find(p=>dia(p.ini)<=hoje), prox=l.find(p=>dia(p.ini)>hoje);
  return (agora?`Promoção de ${agora.nome} até ${curta(agora.fim)}. `:'')+(prox?`Próxima${agora?'':' promoção'}: ${curta(prox.ini)}`:agora?'':'Próxima promoção: sem data');
}
// Jogos e cartas sao conferidos em dias diferentes, entao cada um mostra a sua data
function rodapeData(cartas,jogos){
  const dias=Math.floor((Date.now()-dia(cartas))/864e5), estima=dias>=7&&DADOS.listaEm, d=s=>curta(s).split('/').map(x=>x.padStart(2,'0')).join('/');
  $('#data').innerHTML=`<span>${avisoPromo()}.</span> <span>Preço dos jogos: ${d(jogos)}. Das cartas: ${estima?`estimativa de ${quando(estima)}`:d(cartas)+(dias>1?`, há ${dias} dias`:'')}.</span>`;
}
