{
// Jogo fora da venda ou sem nenhuma carta com preco nao entra na lista
const jogos=DADOS.jogos.filter(j=>!j.semPreco&&j.conferidas).map(j=>({...j,sobra:j.volta-j.preco,lenta:j.vendas[0]<5,paradas:j.cartas.filter(c=>!c.vendas).length}));
const meus=new Set(ler('ja-tenho',[]));
const sinal=c=>(c>0?'+':c<0?'−':'')+num(c);
let ordem='sobra', modo=ler('modo','retorno'), grana=ler('grana',1000), aberto=null;
// Fila: todas as cartas valem a media liquida, porque o sorteio decide quais caem
function fila(j){
  const liq=j.volta/j.caem, corte=j.preco/liq, artes=[...j.cartas,...j.outras].slice(0,j.caem);
  const x=n=>`calc(${n.toFixed(3)} * var(--passo))`;
  return `<div class="fila" role="img" aria-label="${j.caem} cartas de ${rs(Math.round(liq))} contra o preço de ${rs(j.preco)}"><ol>${artes.map(a=>`<li>${arte(a.arte,'arte')}<span>${num(Math.round(liq))}</span></li>`).join('')}</ol>
  <i class="barra" style="width:${x(Math.min(corte,j.caem))}"></i>${corte<j.caem?`<i class="barra mais" style="left:${x(corte)};width:${x(j.caem-corte)}"></i>`:''}<i class="marca ${corte>7?'fim':''}" style="left:${x(corte)}"><span>preço</span></i></div>`;
}
function paga(j){const n=Math.ceil(j.preco*j.caem/j.volta);return n<=j.caem?`Se paga na ${n}ª das ${j.caem}`:`Não se paga com as ${j.caem}`}
function conta(j){
  const bruto=Math.round(j.volta*1.15), falta=j.total-j.conferidas, l=(a,b,c='')=>`<div class="${c}"><span>${a}</span><span>${b}</span></div>`;
  return `<div class="dentro"><div><h3>Valor de cada carta do conjunto</h3><p class="sub antes">Você recebe só ${j.caem} das ${j.total}, por sorteio. Pode vir repetida.</p><table><thead><tr><th>Carta</th><th>Preço no Mercado</th><th>Taxa</th><th>Você recebe</th><th>Vendas em 24h</th></tr></thead><tbody>${j.cartas.map(c=>{const r=Math.round(c.preco/1.15);return `<tr><td><span class="carta">${arte(c.arte,'')}${esc(c.nome)}</span></td><td>${num(c.preco)}</td><td>−${num(c.preco-r)}</td><td>${num(r)}</td><td>${c.vendas||'nenhuma'}</td></tr>`}).join('')}</tbody></table>
  <p class="sub">${falta?`Falta conferir o preço de ${falta} das ${j.total} cartas do conjunto. A média usa só ${j.conferidas===1?'a carta acima':`as ${j.conferidas} acima`}, então a volta pode mudar bastante.`:`As ${j.total} cartas do conjunto tiveram o preço conferido.`}</p></div>
  <div><h3>Conta do jogo</h3><div class="soma">${l('Preço médio da carta',rs(j.media))+l('Cartas que caem',`${j.caem} de ${j.total}`)+l('Total no Mercado',rs(bruto))+l('Taxa do Mercado',rs(j.volta-bruto))+l('Volta estimada',rs(j.volta),'total')+l('Preço do jogo',rs(-j.preco))+l('Sobra',sobra(j.sobra,'R$ '),'total')}</div>
  <label><input type="checkbox" data-tenho="${+j.id}" ${meus.has(j.id)?'checked':''}> Já tenho este jogo</label></div>
  <div>${vender(j)}</div><div>${sorteio(j)}</div></div>`;
}
// O sorteio pode repetir carta: o pior caso e so a mais barata, o melhor e so a mais cara
function extremos(j){
  if(j.conferidas<j.total) return null;
  const p=j.cartas.map(c=>c.preco), v=x=>Math.round(x*j.caem/1.15);
  return {pior:v(Math.min(...p)),melhor:v(Math.max(...p))};
}
function sorteio(j){
  const e=extremos(j), l=(n,v)=>`<tr><td>${n}</td><td>${num(v)}</td><td>${sinal(v-j.preco)}</td></tr>`;
  return `<h3>Se o sorteio for ruim ou bom</h3>`+(e?`<table><thead><tr><th>Sorteio</th><th>Volta estimada</th><th>Sobra</th></tr></thead><tbody>${l(`Pior: só a mais barata, ${j.caem} vezes`,e.pior)+l('Média',j.volta)+l(`Melhor: só a mais cara, ${j.caem} vezes`,e.melhor)}</tbody></table><p class="sub">${e.pior>=j.preco?'Com esses preços, se paga até no pior sorteio.':'No pior sorteio, não se paga.'}</p>`:`<p class="sub">Falta o preço de ${j.total-j.conferidas} das ${j.total} cartas para saber o pior e o melhor caso.</p>`);
}
function vender(j){
  const b=conjuntos[0], comprar=j.total-j.caem, cheio=j.conferidas===j.total, custo=Math.round(j.cartas.reduce((s,c)=>s+(c.compra??c.preco),0)/j.conferidas*comprar);
  const l=(n,d,v,xp)=>`<tr><td>${n}<span class="sub">${d}</span></td><td>${v===null?'falta preço':sinal(v)}</td><td>${xp}</td></tr>`;
  return `<h3>Vender ou fazer insígnia</h3><table><thead><tr><th>O que fazer</th><th>Sobra</th><th>XP</th></tr></thead><tbody>${
    l('Vender as cartas','Você fica com o saldo.',j.sobra,0)
   +l('Guardar e completar este conjunto',cheio?`Compra as ${comprar} que faltam por uns ${rs(custo)}. Se vier repetida, custa mais.${insignia(j,1)}`:`Precisa comprar ${comprar} cartas, e nem todas têm preço conferido.`,cheio?-j.preco-custo:null,100)
   +l(`Vender e montar a de ${esc(b.nome)}`,`É a insígnia mais barata conferida: ${rs(b.custo)}.`,j.sobra-b.custo,100)}</tbody></table>
  <p class="sub"><a href="nivel.html">Ver as insígnias mais baratas</a></p>`;
}
function linha(j){
  const [a,b]=j.vendas, on=aberto===j.id;
  return `<article class="jogo ${on?'aberto':''}" data-id="${+j.id}"><div class="linha"><img class="capa" src="${esc(j.img)}" alt="">
  <div class="titulo"><button class="abre" aria-expanded="${on}" aria-controls="c${+j.id}">${esc(j.nome)}</button><p class="sub">Caem ${j.caem} de ${j.total} cartas<br>${paga(j)}</p></div>
  <div class="n preco"><span class="rotulo">Preço</span>${num(j.preco)}</div>${fila(j)}
  <div class="n volta"><span class="rotulo">Volta estimada</span>${num(j.volta)}</div><div class="n caixa-sobra"><span class="rotulo">Sobra</span>${sobra(j.sobra)}</div>
  <div class="n vende"><span class="rotulo">Vendas em 24h</span>${b===0?'nenhuma':(a===b?a:`${a} a ${b}`)+' <small>por carta</small>'}</div>
  <a class="steam" href="${loja(j)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(j.nome)} na Steam">Steam</a></div>
  <div class="conta" id="c${+j.id}"><div>${on?conta(j):''}</div></div></article>`;
}
function lista(){
  const q=$('#busca').value.trim().toLowerCase(), max=+$('#max').value, mostra=$('#tenho').checked;
  $('#maxVal').textContent=rs(max);
  $$('[data-ordem]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ordem===ordem));
  const cmp={sobra:(a,b)=>b.sobra-a.sobra,preco:(a,b)=>a.preco-b.preco||b.sobra-a.sobra,vendas:(a,b)=>b.vendas[0]-a.vendas[0]||b.sobra-a.sobra}[ordem];
  const l=jogos.filter(j=>j.preco<=max&&j.nome.toLowerCase().includes(q)&&(mostra||!meus.has(j.id))).sort(cmp), rapidos=l.filter(j=>!j.lenta), lentos=$('#lenta').checked?[]:l.filter(j=>j.lenta&&!j.paradas), parados=$('#lenta').checked?[]:l.filter(j=>j.paradas);
  $('#lista').innerHTML=rapidos.map(linha).join('')+(lentos.length?`<p class="grupo"><b>Venda lenta</b> <span>Menos de 5 vendas em 24h em alguma carta. Pode levar mais de um dia para vender.</span></p>`+lentos.map(linha).join(''):'')+(parados.length?`<p class="grupo"><b>Carta sem venda</b> <span>Alguma carta não vendeu nada em 24h. O valor dela é só o que pedem no anúncio, então a sobra pode não existir.</span></p>`+parados.map(linha).join(''):'')||'<p class="nada">Nenhum jogo com esse filtro.</p>';
}
$('#lista').onclick=e=>{
  const b=e.target.closest('.abre'); if(!b) return;
  const el=b.closest('.jogo'), id=+el.dataset.id, abrir=aberto!==id;
  $$('.aberto').forEach(x=>{x.classList.remove('aberto');x.querySelector('.abre').setAttribute('aria-expanded',false)});
  aberto=abrir?id:null; if(!abrir) return;
  el.querySelector('.conta>div').innerHTML=conta(jogos.find(j=>j.id===id)); el.offsetHeight; el.classList.add('aberto'); b.setAttribute('aria-expanded',true);
};
$('#lista').onchange=e=>{const id=+e.target.dataset.tenho;if(!id)return;e.target.checked?meus.add(id):meus.delete(id);gravar('ja-tenho',[...meus]);if(e.target.checked&&!$('#tenho').checked)aberto=null;lista();compra()};

// Mochila 0/1: a melhor combinacao que cabe no saldo
function escolher(lista,saldo,valor){
  const est=new Map([[0,{v:0,itens:[]}]]);
  for(const j of lista) for(const [g,e] of [...est]){
    const n=g+j.preco, v=e.v+valor(j);
    if(n<=saldo&&(!est.has(n)||est.get(n).v<v)) est.set(n,{v,itens:[...e.itens,j]});
  }
  return [...est.values()].reduce((a,b)=>b.v>a.v?b:a).itens;
}
function compra(){
  $$('[name=modo]').forEach(r=>r.checked=r.value===modo);
  let saldo=grana, resto=jogos.filter(j=>!j.lenta&&!meus.has(j.id)&&j.volta/j.preco>=(modo==='retorno'?1:.75)), h='', n=0, i=0;
  while(resto.length){
    const itens=escolher(resto,saldo,j=>(modo==='retorno'?0:1e6)+j.sobra); if(!itens.length) break;
    itens.sort((a,b)=>b.sobra-a.sobra).forEach(j=>saldo+=j.sobra); n+=itens.length;
    h+=`<h3>${++i}ª compra</h3><table><thead><tr><th>Jogo</th><th>Preço</th><th>Volta estimada</th><th>Sobra</th></tr></thead><tbody>${itens.map(j=>`<tr><td><a href="${loja(j)}" target="_blank" rel="noopener">${esc(j.nome)}</a></td><td>${num(j.preco)}</td><td>${num(j.volta)}</td><td>${j.sobra<0?'−':'+'}${num(j.sobra)}</td></tr>`).join('')}<tr class="total"><td colspan="3">Saldo estimado depois de vender as cartas</td><td>${rs(saldo)}</td></tr></tbody></table>`;
    resto=resto.filter(j=>!itens.includes(j));
  }
  $('#resultado').innerHTML=n?`<h3>${n} ${n===1?'jogo novo':'jogos novos'}, começando com ${rs(grana)}</h3>${h}`:'<p>Nenhum jogo cabe nesse saldo.</p>';
}
function calcular(v){
  if(!(v>=100&&v<=50000)){$('#erro').textContent='Digite um valor de R$ 1,00 a R$ 500,00.';return}
  $('#erro').textContent='';grana=v;gravar('grana',v);$('#grana').value=num(v);compra();
}
$('#form').onsubmit=e=>{e.preventDefault();calcular(centavos($('#grana').value))};
$$('[data-v]').forEach(b=>b.onclick=()=>calcular(+b.dataset.v));
$$('[name=modo]').forEach(r=>r.onchange=()=>{modo=r.value;gravar('modo',modo);compra()});
$$('[data-ordem]').forEach(b=>b.onclick=()=>{ordem=b.dataset.ordem;lista()});
['busca','max','lenta','tenho'].forEach(i=>$('#'+i).oninput=lista);
const ps=jogos.map(j=>j.preco), m=$('#max'); m.min=Math.ceil(Math.min(...ps)/25)*25; m.max=Math.ceil(Math.max(...ps)/25)*25; m.value=m.max;
rodapeData(DADOS.coletado,DADOS.coletadoJogos);
$('#promocoes').innerHTML=PROMOCOES.map(p=>`<div><dt>${p.nome}</dt><dd>${p.fim?`${dia(p.ini).toLocaleDateString('pt-BR')} a ${dia(p.fim).toLocaleDateString('pt-BR')}`:'Sem data anunciada'}</dd></div>`).join('');
$('#grana').value=num(grana);
lista();compra();
}
