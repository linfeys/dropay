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
  return `<details class="jogo" data-set="${+c.id}"><summary class="linha">${insignia(c,Math.max(1,f+vezes))}<div class="titulo"><b>${esc(c.nome)}</b><p class="sub">${vezes?`Faça ${vezes} ${vezes===1?'vez':'vezes'} e chega no nível ${nivel}`:`Já fez ${f} ${f===1?'vez':'vezes'}`}</p></div>
  <div class="n preco">${rs(c.custo)} cada</div><div class="n caixa-sobra"><span class="saldo">${vezes?rs(vezes*c.custo):''}</span></div></summary>
  <div class="aberta"><h3>${vezes>1?`Compre ${vezes} de cada carta`:'Cartas do conjunto'}</h3>
  <ol class="soltas">${c.cartas.map(x=>`<li><a href="${esc(noMercado(x))}" target="_blank" rel="noopener">${arte(x.arte,'arte')}<span>${esc(x.nome)}</span><b>${rs(x.preco)}</b></a></li>`).join('')}</ol>
  <div class="fatos">${insignia(c,Math.max(1,f+vezes))}<label>Quantas vezes já fiz <select data-id="${+c.id}">${[0,1,2,3,4,5].map(n=>`<option ${n===f?'selected':''}>${n}</option>`).join('')}</select></label>
  <a href="https://steamcommunity.com/my/gamecards/${+c.id}/" target="_blank" rel="noopener">Ver a insígnia na Steam</a></div></div></details>`;
}
let todas=false;
function mostrar(){
  const p=plano(meta), xp=xpTotal(meta), n=Math.ceil(xp/100), usa=p.linhas.filter(l=>l.vezes), prontas=p.linhas.filter(l=>!l.vezes&&feitas[l.c.id]), corta=!todas&&usa.length>12;
  const item=(a,b,c='')=>`<div><dt>${a}</dt><dd class="${c}">${b}</dd></div>`;
  $('#resumo').innerHTML=`<dl class="numeros">${item('XP que precisa',xp.toLocaleString('pt-BR'))+item('Insígnias que precisa',n.toLocaleString('pt-BR'))+item('Custo estimado',(p.falta?'uns ':'')+rs(p.total),'forte')}</dl>`
    +(p.falta?`<p class="falta">${p.soma} ${p.soma===1?'insígnia tem':'insígnias têm'} as cartas listadas abaixo e ${p.soma===1?'custa':'custam'} ${rs(p.custo)}. ${p.falta===1?'A outra ainda não tem conjunto conferido: entrou':`As outras ${p.falta.toLocaleString('pt-BR')} ainda não têm conjunto conferido: entraram`} pela média de ${rs(p.media)} cada.</p>`:'');
  $('#lista').innerHTML=(corta?usa.slice(0,10):usa).map(linha).join('')+(corta?`<button type="button" class="mais" id="todas">Ver os outros ${usa.length-10} jogos</button>`:'')
    +(prontas.length?`<h2 class="prontas">Insígnias que já fiz</h2>${prontas.map(linha).join('')}`:'');
}
$('#lista').onclick=e=>{if(e.target.id!=='todas')return;todas=true;mostrar();$$('#lista summary')[10].focus()};
$('#meta').onsubmit=e=>{
  e.preventDefault();
  const v=i=>{const t=$('#'+i).value.trim();return /^\d+$/.test(t)?+t:t===''?null:NaN}, de=v('de'), ate=v('ate'), xp=v('xp'), erro=t=>$('#erro').textContent=t;
  if(de===null||ate===null||!(de>=0&&de<=1000)||!(ate<=1000)) return erro('Digite os dois níveis, de 0 a 1000.');
  if(ate<=de) return erro('O nível que quer precisa ser maior que o seu.');
  if(xp!==null&&!(xp>=1&&xp<=xpDe(de+1))) return erro(`Do nível ${de} para o ${de+1} faltam de 1 a ${xpDe(de+1)} XP. O número certo aparece na sua página de insígnias.`);
  erro('');meta={de,ate,xp};gravar('meta',meta);mostrar();
};
$('#lista').onchange=e=>{const id=e.target.dataset.id;if(!id)return;feitas[id]=+e.target.value;gravar('insignias-feitas',feitas);mostrar();const s=$(`[data-id="${+id}"]`);if(s){s.closest('details').open=true;s.focus()}};
$('#de').value=meta.de;$('#ate').value=meta.ate;$('#xp').value=meta.xp??'';
rodapeData(INSIGNIAS.coletado);mostrar();
}
