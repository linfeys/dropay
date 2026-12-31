{
const xpDe=n=>100*Math.ceil(n/10); // XP para sair do nivel n-1 e chegar no n
const VEZES=5, feitas=Object.fromEntries(Object.entries(ler('insignias-feitas',{})).filter(([id,n])=>/^\d+$/.test(id)&&Number.isInteger(n)&&n>0&&n<=VEZES));
let meta=ler('meta',{de:8,ate:15,xp:null});
if(![meta?.de,meta?.ate].every(Number.isInteger)||!(meta.xp===null||Number.isInteger(meta.xp))) meta={de:8,ate:15,xp:null};
function xpTotal({de,ate,xp}){let s=xp??xpDe(de+1);for(let n=de+2;n<=ate;n++)s+=xpDe(n);return s}
function nivelCom({de,xp},ganho){let n=de,p=xp??xpDe(de+1);while(ganho>=p){ganho-=p;n++;p=xpDe(n+1)}return n}
const todas=todasInsignias();
function plano(m){
  let falta=Math.ceil(xpTotal(m)/100), soma=0, total=0, uns=0;
  const linhas=[], prontas=todas.filter(c=>feitas[c.id]);
  for(const c of todas){ // ja vem da mais barata para a mais cara
    if(!falta) break;
    const vezes=c.falta?0:Math.min(falta,VEZES-(feitas[c.id]||0));
    if(!vezes) continue;
    falta-=vezes;soma+=vezes;total+=vezes*c.custo;if(c.uns)uns+=vezes;
    linhas.push({c,vezes,nivel:nivelCom(m,soma*100)});
  }
  return {linhas,prontas,falta,soma,uns,total};
}
// A insignia muda de imagem a cada vez que e feita: mostra a que a pessoa tera no fim
function linha({c,vezes=0,nivel}){
  const f=feitas[c.id]||0;
  return `<details class="jogo" data-set="${+c.id}"><summary class="linha">${selo(c,Math.max(1,f+vezes))}<div class="titulo"><b>${esc(c.nome)}</b><p class="sub">${vezes?`Faça ${vezes} ${vezes===1?'vez':'vezes'} e chega no nível ${nivel}`:`Já fez ${f} ${f===1?'vez':'vezes'}`}</p></div>
  <div class="n preco">${custoDe(c)} cada</div><div class="n caixa-sobra"><span class="saldo">${vezes?custoDe(c,vezes):''}</span></div></summary>
  <div class="aberta">${cartasDe(c,vezes>1?`Compre ${vezes} de cada carta`:'Cartas do conjunto')}
  <div class="fatos"><label>Quantas vezes já fiz <select data-id="${+c.id}">${[0,1,2,3,4,5].map(n=>`<option ${n===f?'selected':''}>${n}</option>`).join('')}</select></label>
  <a href="https://steamcommunity.com/my/gamecards/${+c.id}/" target="_blank" rel="noopener">Ver a insígnia na Steam</a></div></div></details>`;
}
let mostra=10;
function mostrar(){
  const p=plano(meta), xp=xpTotal(meta), usa=p.linhas, resto=usa.length-mostra;
  const item=(a,b,c='')=>`<div><dt>${a}</dt><dd class="${c}">${b}</dd></div>`;
  $('#resumo').innerHTML=`<dl class="numeros">${item('XP que precisa',xp.toLocaleString('pt-BR'))+item('Insígnias que precisa',p.soma.toLocaleString('pt-BR'))+item('Custo estimado',(p.uns?'uns ':'')+rs(p.total),'forte')}</dl>`;
  $('#lista').innerHTML=usa.slice(0,mostra).map(linha).join('')+(resto>0?`<button type="button" class="mais" id="mais">Ver mais ${Math.min(50,resto)} de ${resto.toLocaleString('pt-BR')}</button>`:'')
    +(p.prontas.length?`<h2 class="prontas">Insígnias que já fiz</h2>${p.prontas.map(c=>linha({c})).join('')}`:'');
}
$('#lista').onclick=e=>{if(e.target.id!=='mais')return;const n=mostra;mostra+=50;mostrar();$$('#lista summary')[n].focus()};
$('#meta').onsubmit=e=>{
  e.preventDefault();
  const v=i=>{const t=$('#'+i).value.trim();return /^\d+$/.test(t)?+t:t===''?null:NaN}, de=v('de'), ate=v('ate'), xp=v('xp'), erro=t=>$('#erro').textContent=t;
  if(de===null||ate===null||!(de>=0&&de<=1000)||!(ate<=1000)) return erro('Digite os dois níveis, de 0 a 1000.');
  if(ate<=de) return erro('O nível que quer precisa ser maior que o seu.');
  if(xp!==null&&!(xp>=1&&xp<=xpDe(de+1))) return erro(`Do nível ${de} para o ${de+1} faltam de 1 a ${xpDe(de+1)} XP. O número certo aparece na sua página de insígnias.`);
  erro('');meta={de,ate,xp};gravar('meta',meta);mostra=10;mostrar();
};
$('#lista').onchange=e=>{const id=e.target.dataset.id;if(!id)return;feitas[id]=+e.target.value;gravar('insignias-feitas',feitas);mostrar();const s=$(`[data-id="${+id}"]`);if(s){s.closest('details').open=true;s.focus()}};
$('#de').value=meta.de;$('#ate').value=meta.ate;$('#xp').value=meta.xp??'';
// Moldura do nivel, como no perfil da Steam: a cor muda a cada 10 e, do 100 em diante, o desenho muda a cada 100
const CORES=['#9b9b9b','#c02942','#d95b43','#fecc23','#467a3c','#4e8ddb','#7652c9','#c252c9','#542437','#997c52'];
const DESENHOS=['hexagons','shields','books','chevrons','circle2','angle','flag','wings','arrows','crystals'];
function moldura(id){
  const t=$('#'+id).value.trim(), n=+t, ok=/^\d+$/.test(t)&&n<=1000, i=$(`#${id}+.moldura>i`), dez=Math.floor(n%100/10);
  i.textContent=ok?n:'';
  i.style.borderColor=ok&&n<100?CORES[dez]:'transparent';
  i.style.backgroundImage=ok&&n>=100?`url(https://community.akamai.steamstatic.com/public/shared/images/community/levels_${DESENHOS[Math.floor(n/100)-1]}.png)`:'none';
  i.style.backgroundPosition=`0 -${dez*32}px`;
}
['de','ate'].forEach(id=>{$('#'+id).oninput=()=>moldura(id);moldura(id)});
rodapeLista();mostrar();
}
