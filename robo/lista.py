"""Gera lista.js: o preco estimado, em reais, da insignia de cada jogo.
Guarda no dados.js o preco do conjunto dos jogos da aba Jogos.

A Steam Card Exchange publica o preco de todos os conjuntos em dolar.
Uso: python robo/lista.py
"""
import html, json, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

PASTA = Path(__file__).resolve().parent.parent
AGORA = datetime.now(timezone(timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
# shortcut: reais no Mercado por dolar da lista, mediana de 102 conjuntos conferidos nos dois em 31/12/2026.
# Se o dolar mudar muito, medir de novo.
TAXA = 5.57


def salva(arquivo, texto):
    novo = arquivo.with_suffix('.novo')
    novo.write_text(texto, encoding='utf8', newline='\n')
    novo.replace(arquivo)


def main():
    pedido = urllib.request.Request('https://www.steamcardexchange.net/api/request.php?GetBadgePrices_Guest',
                                    headers={'User-Agent': 'Dropay/1.0'})
    with urllib.request.urlopen(pedido, timeout=60) as r:
        dados = json.load(r)['data']
    itens = []
    for (jogo, nome), cartas, preco, _, venda in dados:
        centavos = round(float(preco.strip('$').replace(',', '')) * 100 * TAXA)
        if centavos:
            itens.append([int(jogo), html.unescape(nome).strip(), int(cartas), centavos, int(venda)])
    if len(itens) < 10000:
        raise SystemExit('A lista veio incompleta. Nada foi salvo.')
    itens.sort()  # por jogo, para cada atualizacao mudar poucas linhas
    # venda 0 = alguma carta sem anuncio agora
    texto = ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in itens)
    salva(PASTA / 'lista.js', f'window.LISTA={{"em":"{AGORA}","itens":[\n{texto}\n]}};\n')

    velho = (PASTA / 'dados.js').read_text(encoding='utf8')
    i = velho.index('{')
    d = json.loads(velho[i:velho.rindex('}') + 1])
    preco = {x[0]: x[3] for x in itens}
    for j in d['jogos']:
        j['conjunto'] = preco.get(j['id'])
    barata = min((x for x in itens if x[4]), key=lambda x: x[3])
    d.update(listaEm=AGORA, barata={'nome': barata[1], 'custo': barata[3]})
    salva(PASTA / 'dados.js', velho[:i] + json.dumps(d, ensure_ascii=False, indent=1) + ';\n')
    print(len(itens), 'jogos')


if __name__ == '__main__':
    main()
