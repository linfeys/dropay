"""Atualiza em dados.js o preco dos jogos na loja da Steam, em reais.

O preco das cartas fica de fora: o Mercado da Steam recusa consultas
deste robo (429 ja na primeira), entao elas sao conferidas a mao.
Uso: python robo/precos.py
"""
import json, sys, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent.parent / 'dados.js'
HOJE = datetime.now(timezone(timedelta(hours=-3))).strftime('%Y-%m-%d')


def main():
    texto = ARQUIVO.read_text(encoding='utf8')
    i = texto.index('{')
    dados = json.loads(texto[i:texto.rindex('}') + 1])
    ids = ','.join(str(j['id']) for j in dados['jogos'])
    pedido = urllib.request.Request(
        f'https://store.steampowered.com/api/appdetails?appids={ids}&cc=br&filters=price_overview',
        headers={'User-Agent': 'Dropay/1.0'})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        loja = json.load(r)

    mudou = faltou = 0
    for j in dados['jogos']:
        x = loja.get(str(j['id'])) or {}
        if not x.get('success'):
            faltou += 1  # sem resposta: fica o preco antigo, com a data antiga
            continue
        d = x.get('data')
        p = d.get('price_overview') if isinstance(d, dict) else None
        if p and p['currency'] != 'BRL':
            sys.exit('A loja nao respondeu em reais. Nada foi salvo.')
        antes = (j['preco'], j.get('semPreco', False))
        j['semPreco'] = not p  # respondeu, mas o jogo nao esta a venda
        j['em'] = HOJE
        if p:
            j.update(preco=p['final'], cheio=p['initial'], desc=p['discount_percent'])
        mudou += antes != (j['preco'], j['semPreco'])
    if faltou == len(dados['jogos']):
        sys.exit('A loja nao respondeu por nenhum jogo. Nada foi salvo.')

    dados['coletadoJogos'] = min(j['em'] for j in dados['jogos'])
    novo = ARQUIVO.with_suffix('.novo')
    novo.write_text(texto[:i] + json.dumps(dados, ensure_ascii=False, indent=1) + ';\n', encoding='utf8')
    novo.replace(ARQUIVO)
    print(f'{len(dados["jogos"])} jogos, {mudou} precos mudaram, {faltou} sem resposta.')


if __name__ == '__main__':
    main()
