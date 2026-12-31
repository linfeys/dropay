$('#promocoes').innerHTML=PROMOCOES.map(p=>`<div><dt>${p.nome}</dt><dd>${p.fim?`${dia(p.ini).toLocaleDateString('pt-BR')} a ${dia(p.fim).toLocaleDateString('pt-BR')}`:'Sem data anunciada'}</dd></div>`).join('');
rodapeData(DADOS.coletado,DADOS.coletadoJogos);
