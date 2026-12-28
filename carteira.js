{
// A copia pode vir de qualquer arquivo: so passam os campos conhecidos, com o tipo certo
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const valido=l=>Array.isArray(l)&&l.length<=1000&&l.every(x=>x&&typeof x.nome==='string'&&x.nome.length<=200&&int(x.pago,0,1e6)&&Array.isArray(x.vendas)&&x.vendas.length<=200&&x.vendas.every(v=>int(v,1,1e6))
  &&(x.id===undefined||int(x.id,1,1e9))&&(x.caem===undefined&&x.volta===undefined||int(x.caem,1,20)&&int(x.volta,0,1e6)));
const limpar=l=>l.map(({id,nome,pago,vendas,caem,volta})=>({id,nome,pago,vendas,caem,volta}));
let itens=ler('carteira',[]); itens=valido(itens)?limpar(itens):[];
const erro=t=>$('#erro').textContent=t, soma=l=>l.reduce((a,b)=>a+b,0);
// A estimativa fica guardada como estava no dia em que o jogo entrou
const esperado=x=>x.caem?Math.round(x.volta/x.caem*Math.min(x.vendas.length,x.caem)):null;
const guardar=()=>{if(!gravar('carteira',itens))erro('Este navegador não deixou salvar. Baixe uma cópia antes de fechar.');mostrar()};
const dif=c=>(c>0?'+':c<0?'−':'')+num(c);
function mostrar(){
  $('#jogos').innerHTML=DADOS.jogos.filter(j=>!itens.some(x=>x.id===j.id)).map(j=>`<option value="${esc(j.nome)}">`).join('');
  const pago=soma(itens.map(x=>x.pago)), veio=soma(itens.flatMap(x=>x.vendas)), com=itens.filter(x=>x.caem&&x.vendas.length), est=soma(com.map(esperado)), real=soma(com.flatMap(x=>x.vendas));
  const d=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
  $('#resumo').innerHTML=itens.length?`<dl class="numeros">${d('Pago',rs(pago))+d('Recebido',rs(veio))+d('Sobra até agora',sobra(veio-pago,'R$ '))+(com.length?d('Recebido contra a estimativa',dif(real-est)):'')}</dl>`:'';
  $('#lista').innerHTML=itens.map((x,i)=>{
    const n=x.vendas.length, e=esperado(x), r=soma(x.vendas);
    return `<article class="compra-feita"><div><h2>${esc(x.nome)}</h2><p class="sub">Pago ${rs(x.pago)}. ${x.caem?`${n} de ${x.caem} cartas vendidas`:`${n} ${n===1?'carta vendida':'cartas vendidas'}`}</p></div>
    <div>${n?`<ul>${x.vendas.map((v,k)=>`<li>${num(v)} <button type="button" data-tira="${i},${k}" aria-label="Tirar a venda de ${rs(v)}">tirar</button></li>`).join('')}</ul>`:''}
    <form data-venda="${i}"><label>Recebeu por uma carta <input inputmode="decimal" autocomplete="off" maxlength="9"></label><button>Anotar</button></form></div>
    <dl><div><dt>Recebido</dt><dd>${num(r)}</dd></div><div><dt>Estimado para ${n} ${n===1?'carta':'cartas'}</dt><dd>${e===null?'sem dado':num(e)}</dd></div><div><dt>Sobra até agora</dt><dd>${sobra(r-x.pago)}</dd></div></dl>
    <button type="button" class="texto" data-apaga="${i}" aria-label="Apagar ${esc(x.nome)} da carteira">Apagar</button></article>`}).join('')||'<p class="nada">Nenhum jogo anotado ainda.</p>';
}
$('#novo').onsubmit=e=>{
  e.preventDefault();const nome=$('#jogo').value.trim(), pago=centavos($('#pago').value), j=DADOS.jogos.find(j=>j.nome.toLowerCase()===nome.toLowerCase());
  if(!nome) return erro('Digite o nome do jogo.');
  if(!(pago>=0&&pago<=100000)) return erro('Digite o preço que pagou, como 1,74.');
  if(itens.some(x=>x.nome.toLowerCase()===nome.toLowerCase())) return erro('Esse jogo já está na carteira.');
  erro('');itens.unshift(j?{id:j.id,nome:j.nome,pago,vendas:[],caem:j.caem,volta:j.volta}:{nome,pago,vendas:[]});
  if(j) gravar('ja-tenho',[...new Set([...ler('ja-tenho',[]),j.id])]);
  e.target.reset();guardar();
};
$('#lista').onsubmit=e=>{
  e.preventDefault();const i=+e.target.dataset.venda, x=itens[i], v=centavos(e.target.querySelector('input').value);
  if(!(v>=1&&v<=1000000)) return erro('Digite quanto recebeu pela carta, como 0,90.');
  erro('');x.vendas.push(v);guardar();$(`[data-venda="${i}"] input`).focus();
};
$('#lista').onclick=e=>{
  const t=e.target.dataset.tira, a=e.target.dataset.apaga;
  if(t){const [i,k]=t.split(',').map(Number);itens[i].vendas.splice(k,1);guardar()}
  if(a!==undefined&&confirm(`Apagar ${itens[a].nome} da carteira?`)){itens.splice(a,1);guardar()}
};
$('#baixar').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(itens,null,1)],{type:'application/json'}));a.download='carteira-dropay.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#arquivo').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;let l;try{l=JSON.parse(await f.text())}catch{}
  if(!valido(l)) return erro('Esse arquivo não é uma cópia da carteira.');
  if(itens.length&&!confirm('Trocar a carteira atual pela cópia?')) return;
  erro('');itens=limpar(l);guardar();
};
rodapeData(DADOS.coletado,DADOS.coletadoJogos);mostrar();
}
