{
const todas=todasInsignias(), PASSO=50;
let mostra=PASSO;
const ordens={barata:null,cara:(a,b)=>b.custo-a.custo||a.nome.localeCompare(b.nome),nome:(a,b)=>a.nome.localeCompare(b.nome)};
function linha(c){
  return `<details class="jogo"><summary class="linha">${selo(c,1)}<div class="titulo"><b>${esc(c.nome)}</b><p class="sub">${c.n} cartas${c.falta?'. Falta carta à venda agora':''}</p></div>
  <div class="n preco">${c.uns?'estimado':'conferido'}</div><div class="n caixa-sobra"><span class="saldo">${custoDe(c)}</span></div></summary>
  <div class="aberta">${cartasDe(c,'Cartas do conjunto')}</div></details>`;
}
function lista(){
  const q=$('#busca').value.trim().toLowerCase(), n=$('#tamanho').value, f=$('#falta').checked, o=ordens[$('#ordem').value];
  let l=todas.filter(c=>(f||!c.falta)&&(!n||(n==='10'?c.n>=10:c.n===+n))&&c.nome.toLowerCase().includes(q));
  if(o) l.sort(o);
  const resto=l.length-mostra;
  $('#quantos').textContent=`${l.length.toLocaleString('pt-BR')} ${l.length===1?'insígnia':'insígnias'}`;
  $('#lista').innerHTML=l.slice(0,mostra).map(linha).join('')+(resto>0?`<button type="button" class="mais" id="mais">Ver mais ${Math.min(PASSO,resto)}</button>`:'')||'<p class="nada">Nenhuma insígnia com esse filtro.</p>';
}
['busca','ordem','tamanho','falta'].forEach(i=>$('#'+i).oninput=()=>{mostra=PASSO;lista()});
$('#lista').onclick=e=>{if(e.target.id!=='mais')return;const n=mostra;mostra+=PASSO;lista();$$('#lista summary')[n].focus()};
rodapeLista();lista();
}
