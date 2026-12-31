{
const sinal=c=>(c>0?'+':c<0?'−':'')+num(c);
let ordem='sobra', aberto=null;
function paga(j){const n=Math.ceil(j.preco*j.caem/j.volta);return n<=j.caem?`Se paga na ${n}ª das ${j.caem}`:`Não se paga com as ${j.caem}`}
function conta(j){
  const bruto=Math.round(j.volta*1.15), falta=j.total-j.conferidas, l=(a,b,c='')=>`<div class="${c}"><span>${a}</span><span>${b}</span></div>`;
  const [a,b]=j.vendas;
  return `<div class="fatos"><p><b>${paga(j)}</b>${b?`${a===b?a:`${a} a ${b}`} vendas em 24h por carta${j.uns?`, em ${curta(j.cartas[0].em)}`:''}`:'Nenhuma carta vendida em 24h'}</p><a href="${loja(j)}" target="_blank" rel="noopener">Ver na loja da Steam</a></div>
  <div class="evolui">${niveis(j)}</div>
  <div class="dentro"><div><h3>${j.uns?`Preço de cada carta em ${curta(j.cartas[0].em)}`:'Valor de cada carta do conjunto'}</h3><p class="sub antes">Você recebe só ${j.caem} das ${j.total}, por sorteio. Pode vir repetida.</p><table><thead><tr><th>Carta</th><th>Preço</th><th>Você recebe</th><th>Vendas em 24h</th></tr></thead><tbody>${j.cartas.map(c=>{const r=Math.round(c.preco/1.15);return `<tr><td><span class="carta">${arte(c.arte,'')}${esc(c.nome)}</span></td><td>${num(c.preco)}</td><td>${num(r)}</td><td>${c.vendas||'nenhuma'}</td></tr>`}).join('')}</tbody></table>
  <p class="sub">${j.uns?`Esses preços já têm mais de 7 dias. A conta do jogo usa a estimativa de ${quando(DADOS.listaEm)}.`:falta?`Falta conferir o preço de ${falta} das ${j.total} cartas do conjunto. A média usa só ${j.conferidas===1?'a carta acima':`as ${j.conferidas} acima`}, então a volta pode mudar bastante.`:`As ${j.total} cartas do conjunto tiveram o preço conferido.`}</p></div>
  <div><h3>Conta do jogo</h3><div class="soma">${l('Preço médio da carta',rs(j.media))+l('Cartas que caem',`${j.caem} de ${j.total}`)+l('Total no Mercado',rs(bruto))+l('Taxa do Mercado',rs(j.volta-bruto))+l('Volta estimada',rs(j.volta),'total')+l('Preço do jogo',rs(-j.preco))+l('Sobra',sobra(j.sobra,'R$ '),'total')}</div>
  <label><input type="checkbox" data-tenho="${+j.id}" ${meus.has(j.id)?'checked':''}> Já tenho este jogo</label></div>
  <div>${vender(j)}</div>${j.uns?'':`<div>${sorteio(j)}</div>`}</div>`;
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
  const b=[conjuntos[0],DADOS.barata].filter(Boolean).sort((a,b)=>a.custo-b.custo)[0], comprar=j.total-j.caem, cheio=j.uns||j.conferidas===j.total, custo=Math.round((j.uns?j.conjunto/j.total:j.cartas.reduce((s,c)=>s+(c.compra??c.preco),0)/j.conferidas)*comprar);
  const l=(n,d,v,xp)=>`<tr><td>${n}<span class="sub">${d}</span></td><td>${v===null?'falta preço':sinal(v)}</td><td>${xp}</td></tr>`;
  return `<h3>Vender ou fazer insígnia</h3><table><thead><tr><th>O que fazer</th><th>Sobra</th><th>XP</th></tr></thead><tbody>${
    l('Vender as cartas','Você fica com o saldo.',j.sobra,0)
   +l('Guardar e completar este conjunto',cheio?`Compra as ${comprar} que faltam por uns ${rs(custo)}. Se vier repetida, custa mais.`:`Precisa comprar ${comprar} cartas, e nem todas têm preço conferido.`,cheio?-j.preco-custo:null,100)
   +l(`Vender e montar a de ${esc(b.nome)}`,`É a insígnia mais barata: uns ${rs(b.custo)}.`,j.sobra-b.custo,100)}</tbody></table>
  <p class="sub"><a href="insignias.html">Ver as insígnias mais baratas</a></p>`;
}
function linha(j){
  const on=aberto===j.id;
  return `<article class="jogo ${on?'aberto':''}" data-id="${+j.id}"><div class="linha"><img class="capa" src="${esc(j.img)}" alt="">
  <div class="titulo"><button class="abre" aria-expanded="${on}" aria-controls="c${+j.id}">${esc(j.nome)}</button><p class="sub">Caem ${j.caem} de ${j.total} cartas</p></div>
  <div class="mao" aria-hidden="true">${[...j.cartas,...j.outras].slice(0,j.caem).map(c=>arte(c.arte,'arte')).join('')}</div>${insignia(j,1)}
  <div class="n preco">${rs(j.preco)}</div><div class="n caixa-sobra">${j.uns?'uns ':''}${sobra(j.sobra,'R$ ')}</div></div>
  <div class="conta" id="c${+j.id}"><div>${on?conta(j):''}</div></div></article>`;
}
function grupo(id,nome,texto,l,abre){
  return l.length?`<details class="grupo" id="${id}" ${abre||$('#'+id)?.open?'open':''}><summary><b>${nome}</b> ${l.length} ${l.length===1?'jogo':'jogos'}</summary><p>${texto}</p>${l.map(linha).join('')}</details>`:'';
}
function lista(){
  const q=$('#busca').value.trim().toLowerCase(), max=+$('#max').value, mostra=$('#tenho').checked;
  $('#maxVal').textContent=rs(max);
  $$('[data-ordem]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ordem===ordem));
  const cmp={sobra:(a,b)=>b.sobra-a.sobra,preco:(a,b)=>a.preco-b.preco||b.sobra-a.sobra,vendas:(a,b)=>b.vendas[0]-a.vendas[0]||b.sobra-a.sobra}[ordem];
  const l=jogos.filter(j=>j.preco<=max&&j.nome.toLowerCase().includes(q)&&(mostra||!meus.has(j.id))).sort(cmp);
  $('#lista').innerHTML=l.filter(j=>!j.lenta).map(linha).join('')
    +grupo('lentos','Venda lenta','Alguma carta vendeu menos de 5 vezes em 24h. Pode levar mais de um dia para vender.',l.filter(j=>j.lenta&&!j.paradas),q)
    +grupo('parados','Carta sem venda','Alguma carta não vendeu nada em 24h. O valor dela é só o que pedem no anúncio, então a sobra pode não existir.',l.filter(j=>j.paradas),q)
    ||'<p class="nada">Nenhum jogo com esse filtro.</p>';
}
$('#lista').onclick=e=>{
  const b=e.target.closest('.abre'); if(!b) return;
  const el=b.closest('.jogo'), id=+el.dataset.id, abrir=aberto!==id;
  $$('.aberto').forEach(x=>{x.classList.remove('aberto');x.querySelector('.abre').setAttribute('aria-expanded',false)});
  aberto=abrir?id:null; if(!abrir) return;
  el.querySelector('.conta>div').innerHTML=conta(jogos.find(j=>j.id===id)); el.offsetHeight; el.classList.add('aberto'); b.setAttribute('aria-expanded',true);
};
$('#lista').onchange=e=>{const id=+e.target.dataset.tenho;if(!id)return;e.target.checked?meus.add(id):meus.delete(id);gravar('ja-tenho',[...meus]);if(e.target.checked&&!$('#tenho').checked)aberto=null;lista()};

$$('[data-ordem]').forEach(b=>b.onclick=()=>{ordem=b.dataset.ordem;lista()});
document.addEventListener('click',e=>{if(!e.target.closest('.filtros'))$('.filtros').open=false});
['busca','max','tenho'].forEach(i=>$('#'+i).oninput=lista);
const ps=jogos.map(j=>j.preco), m=$('#max'); m.min=Math.ceil(Math.min(...ps)/25)*25; m.max=Math.ceil(Math.max(...ps)/25)*25; m.value=m.max;
rodapeData(DADOS.coletado,DADOS.coletadoJogos);
lista();
}
