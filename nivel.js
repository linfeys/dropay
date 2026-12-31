{
const xpDe=n=>100*Math.ceil(n/10); // XP para sair do nivel n-1 e chegar no n
const feitas=ler('insignias-feitas',{}), VEZES=5;
let meta=ler('meta',{de:8,ate:15,xp:null});
if(![meta?.de,meta?.ate].every(Number.isInteger)||!(meta.xp===null||Number.isInteger(meta.xp))) meta={de:8,ate:15,xp:null};
function xpTotal({de,ate,xp}){let s=xp??xpDe(de+1);for(let n=de+2;n<=ate;n++)s+=xpDe(n);return s}
function nivelCom({de,xp},ganho){let n=de,p=xp??xpDe(de+1);while(ganho>=p){ganho-=p;n++;p=xpDe(n+1)}return n}
function plano(m){
  let falta=Math.ceil(xpTotal(m)/100), soma=0;
  const linhas=conjuntos.map(c=>{const vezes=Math.min(falta,VEZES-(feitas[c.id]||0));falta-=vezes;soma+=vezes;return {c,vezes,nivel:nivelCom(m,soma*100)}});
  // shortcut: o que ainda nao tem conjunto conferido entra pela media dos conferidos, ate haver conjuntos para todos os niveis
  const custo=linhas.reduce((s,l)=>s+l.vezes*l.c.custo,0), media=Math.round(conjuntos.reduce((s,c)=>s+c.custo,0)/conjuntos.length);
  return {linhas,falta,soma,custo,media,total:custo+falta*media};
}
// A insignia muda de imagem a cada vez que e feita: mostra a que a pessoa tera no fim
function linha({c,vezes,nivel}){
  const f=feitas[c.id]||0;
  return `<article class="jogo"><div class="linha"><img class="capa" src="${esc(c.img)}" alt=""><div class="titulo"><b class="abre">${esc(c.nome)}</b><p class="sub">${vezes?`Faça ${vezes} ${vezes===1?'vez':'vezes'}: ${vezes*100} XP<br>Chega no nível ${nivel}`:f>=VEZES?'Já fez as 5 vezes':'Não precisa para esta meta'}</p>${insignia(c,Math.max(1,f+vezes))}</div>
  <div class="fila soltas"><ol>${c.cartas.map(x=>`<li><a href="${esc(noMercado(x))}" target="_blank" rel="noopener" title="${esc(x.nome)}" aria-label="${esc(x.nome)}, ${rs(x.preco)}, abrir no Mercado">${arte(x.arte,'arte')}<span>${num(x.preco)}</span></a></li>`).join('')}</ol></div>
  <div class="n preco"><span class="rotulo">Cada insígnia</span>${num(c.custo)}</div><div class="n caixa-sobra"><span class="rotulo">Total</span><span class="saldo">${vezes?num(vezes*c.custo):'0,00'}</span></div>
  <label class="n fiz"><span class="rotulo">Já fiz</span><select data-id="${+c.id}" aria-label="Quantas vezes já fez a insígnia de ${esc(c.nome)}">${[0,1,2,3,4,5].map(n=>`<option ${n===f?'selected':''}>${n}</option>`).join('')}</select></label>
  <a class="steam" href="https://steamcommunity.com/my/gamecards/${+c.id}/" target="_blank" rel="noopener" aria-label="Abrir a insígnia de ${esc(c.nome)} na Steam">Steam</a></div></article>`;
}
function mostrar(){
  const p=plano(meta), xp=xpTotal(meta), n=Math.ceil(xp/100), usa=p.linhas.filter(l=>l.vezes), fora=p.linhas.filter((l,i)=>!l.vezes&&(feitas[l.c.id]||i<usa.length+5));
  const item=(a,b,c='')=>`<div><dt>${a}</dt><dd class="${c}">${b}</dd></div>`;
  $('#resumo').innerHTML=`<dl class="numeros">${item('Do nível '+meta.de+' ao '+meta.ate,xp.toLocaleString('pt-BR')+' XP')+item('Insígnias',n.toLocaleString('pt-BR'))+item('Custo estimado',(p.falta?'uns ':'')+rs(p.total),'forte')}</dl>`
    +(p.falta?`<p class="falta">${p.soma} ${p.soma===1?'insígnia tem':'insígnias têm'} as cartas listadas abaixo e ${p.soma===1?'custa':'custam'} ${rs(p.custo)}. ${p.falta===1?'A outra ainda não tem':`As outras ${p.falta.toLocaleString('pt-BR')} ainda não têm`} conjunto conferido: entraram pela média de ${rs(p.media)} cada.</p>`:'');
  $('#lista').innerHTML=usa.map(linha).join('')+(fora.length?`<p class="grupo"><b>Fora do caminho</b> <span>Outros conjuntos conferidos.</span></p>`+fora.map(linha).join(''):'');
}
$('#meta').onsubmit=e=>{
  e.preventDefault();
  const v=i=>{const t=$('#'+i).value.trim();return /^\d+$/.test(t)?+t:t===''?null:NaN}, de=v('de'), ate=v('ate'), xp=v('xp'), erro=t=>$('#erro').textContent=t;
  if(de===null||ate===null||!(de>=0&&de<=1000)||!(ate<=1000)) return erro('Digite os dois níveis, de 0 a 1000.');
  if(ate<=de) return erro('O nível que quer precisa ser maior que o seu.');
  if(xp!==null&&!(xp>=1&&xp<=xpDe(de+1))) return erro(`Do nível ${de} para o ${de+1} faltam de 1 a ${xpDe(de+1)} XP. O número certo aparece na sua página de insígnias.`);
  erro('');meta={de,ate,xp};gravar('meta',meta);mostrar();
};
$('#lista').onchange=e=>{const id=e.target.dataset.id;if(!id)return;feitas[id]=+e.target.value;gravar('insignias-feitas',feitas);mostrar();$(`[data-id="${id}"]`).focus()};
$('#de').value=meta.de;$('#ate').value=meta.ate;$('#xp').value=meta.xp??'';
rodapeData(INSIGNIAS.coletado);mostrar();
}
