// confere a conta do nivel com os dados do site
const fs=require('fs'),as=require('assert');global.window=global;global.localStorage={getItem:()=>null,setItem(){}};
const R=__dirname+'/../',le=f=>fs.readFileSync(R+f,'utf8'),el=()=>({v:'',get value(){return this.v},set value(x){this.v=String(x)},innerHTML:'',textContent:'',style:{}}),E={};
global.document={querySelector:s=>E[s]??=el(),querySelectorAll:()=>[]};
const D=Date.now;if(process.argv[2])Date.now=()=>D()+process.argv[2]*864e5; // node robo/testa.js 30 = daqui a 30 dias
eval(['dados.js','insignias.js','lista.js','cartas.js','comum.js'].map(le).join('\n')+'\n'+le('nivel.js').replace(/\}\s*$/,';global.X={xpTotal,plano,conjuntos,todas}}'));
const {xpTotal,plano,conjuntos,todas}=X;
as.equal(xpTotal({de:0,ate:100,xp:null}),55000);as.equal(xpTotal({de:0,ate:10,xp:null}),1000);
as(new Set(conjuntos.map(c=>c.id)).size===conjuntos.length,'conjunto repetido');
for(const c of conjuntos){as(c.insignias?.length===5,c.nome);as(c.cartas.length>=5&&c.cartas.every(x=>x.preco>0&&x.arte&&x.mercado.startsWith(c.id+'-')),c.nome)}
console.log(conjuntos.length,'conjuntos',conjuntos.length*5,'insignias');
for(const [de,ate] of [[3,10],[21,50],[21,100],[0,1000]]){const p=plano({de,ate,xp:null});as.equal(p.falta,0);console.log(de,'->',ate,'insignias',p.soma,'estimadas',p.uns,'R$',p.total/100,p.linhas.slice(0,4).map(l=>l.vezes+'x '+l.c.nome).join(', '));
  // nenhuma insignia de fora pode ser mais barata que uma de dentro
  const usa=new Set(p.linhas.map(l=>l.c.id)), pior=Math.max(...p.linhas.map(l=>l.c.custo));as(todas.every(c=>usa.has(c.id)||c.falta||c.custo>=pior),'ficou uma mais barata de fora')}
as(todas.length>10000&&todas.filter(c=>!c.falta).slice(0,20).every(c=>c.cartas.length||/hentai/i.test(c.nome)||c.id===282070),'barata sem as cartas');
let a=0;for(let n=1;n<=300;n++){const t=plano({de:0,ate:n,xp:null}).total;as(t>a,'custo parou no nivel '+n);a=t}
