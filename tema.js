// Roda no <head>, antes de a pagina aparecer, para nao piscar no tema errado
{
const raiz=document.documentElement;
try{if(localStorage.getItem('tema')==='escuro')raiz.dataset.tema='escuro'}catch{}
document.addEventListener('DOMContentLoaded',()=>{
  const b=document.getElementById('tema'), nome=()=>{const t=raiz.dataset.tema?'Mudar para o modo claro':'Mudar para o modo escuro';b.title=t;b.setAttribute('aria-label',t)};
  b.onclick=()=>{
    if(raiz.dataset.tema) delete raiz.dataset.tema; else raiz.dataset.tema='escuro';
    try{localStorage.setItem('tema',raiz.dataset.tema||'claro')}catch{}
    nome();
  };
  nome();
});
}
