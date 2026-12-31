# Dropay

Jogos baratos da Steam e quanto as cartas de cada um devolvem, em reais. Para quem quer subir o nível da conta gastando pouco.

**Site: https://dropay-cartas.vercel.app**

![Lista de jogos do Dropay](docs/lista.png)

## O que tem

- **Insígnias:** preço da insígnia de cada jogo, da mais barata para a mais cara.
- **Jogos:** preço, cartas que caem, volta estimada e sobra. Clicar no jogo abre a conta inteira.
- **Subir de nível:** você diz seu nível e onde quer chegar. O site mostra as insígnias mais baratas para isso.
- **Carteira:** anote o que pagou e o que recebeu, e compare com a estimativa. Fica salva só no seu navegador.

## Como a conta é feita

- Cai cerca de metade do conjunto de cartas de cada jogo, por sorteio. Conjunto ímpar arredonda para cima, segundo relatos de jogadores.
- Volta estimada = preço médio das cartas conferidas × cartas que caem ÷ 1,15. A divisão tira a taxa do Mercado.
- Sobra = volta estimada − preço do jogo.

**A volta é uma estimativa, não uma garantia.** O preço das cartas muda, o sorteio varia e muitos jogos ainda têm cartas sem preço conferido. O dinheiro cai como saldo na Carteira Steam e não pode ser sacado.

## De onde vêm os preços

- **Jogos:** `robo/precos.py` consulta a loja da Steam a cada hora.
- **Insígnias:** `robo/lista.py` lê a cada hora a [lista da Steam Card Exchange](https://www.steamcardexchange.net/index.php?badgeprices), em dólar, e estima o valor em reais. No site, preço com "uns" é estimado. Preço de carta conferido na Steam vale 7 dias; depois disso, entra a estimativa.
- **Cartas:** conferidas à mão no Mercado da Steam. O site mostra a data.

## Rodar no seu computador

Precisa só do Python 3.

```
python -m http.server 4173
```

Depois abra http://localhost:4173. Para atualizar o preço dos jogos: `python robo/precos.py`.

## Aviso

Projeto de fã, feito com ajuda de IA. Sem ligação com a Valve ou a Steam. O código usa a licença MIT. Capas, cartas e nomes dos jogos são dos donos de cada um e não fazem parte da licença.
