{
let modo=ler('modo','retorno'), grana=ler('grana',1000);
if(!['retorno','jogos'].includes(modo)) modo='retorno';
if(!(Number.isInteger(grana)&&grana>=100&&grana<=50000)) grana=1000;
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
rodapeData(DADOS.coletado,DADOS.coletadoJogos);
$('#grana').value=num(grana);compra();
}
