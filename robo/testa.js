// confere a conta do nivel com os dados do site
const fs=require('fs'),as=require('assert');global.window=global;global.localStorage={getItem:()=>null,setItem(){}};
const R=__dirname+'/../',le=f=>fs.readFileSync(R+f,'utf8'),el=()=>({value:'',innerHTML:'',textContent:''}),E={};
global.document={querySelector:s=>E[s]??=el(),querySelectorAll:()=>[]};
eval(['dados.js','insignias.js','comum.js'].map(le).join('\n')+'\n'+le('nivel.js').replace(/\}\s*$/,';global.X={xpTotal,plano,conjuntos}}'));
const {xpTotal,plano,conjuntos}=X;
as.equal(xpTotal({de:0,ate:100,xp:null}),55000);as.equal(xpTotal({de:0,ate:10,xp:null}),1000);
as(new Set(conjuntos.map(c=>c.id)).size===conjuntos.length,'conjunto repetido');
for(const c of conjuntos){as(c.insignias?.length===5,c.nome);as(c.cartas.length>=5&&c.cartas.every(x=>x.preco>0&&x.arte&&x.mercado.startsWith(c.id+'-')),c.nome)}
console.log(conjuntos.length,'conjuntos',conjuntos.length*5,'insignias');
for(const [de,ate] of [[21,25],[21,50],[21,100],[0,100]]){const p=plano({de,ate,xp:null});console.log(de,'->',ate,'XP',xpTotal({de,ate,xp:null}),'faz',p.soma,'falta',p.falta,'R$',p.custo/100,'total',p.total/100)}
let a=0;for(let n=1;n<=300;n++){const t=plano({de:0,ate:n,xp:null}).total;as(t>a,'custo parou no nivel '+n);a=t}
