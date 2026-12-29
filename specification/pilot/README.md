# Observatory of the Unknown — v0.1

Registro inaugural: 2026-12-06. Projeto exploratório, não publicado. Nenhuma reivindicação de novidade ou de validação externa.

## Propósito
Transformar perguntas não resolvidas em objetos de investigação verificáveis, preservando a proveniência das contribuições, evidências contrárias e resultados negativos. Uma questão, e não um documento ou uma conversa, é a unidade central.

## Protocolo mínimo
1. Registrar a pergunta e sua origem, sem extrapolar autoria.
2. Separar definições, fatos estabelecidos, conjecturas e analogias.
3. Buscar precedentes e contraexemplos; registrar limites da busca.
4. Formular hipóteses e controles capazes de distingui-las.
5. Executar testes reproduzíveis; conservar código, dados e condições.
6. Revisar o enunciado à luz dos resultados, inclusive negativos.
7. Solicitar revisão independente antes de reivindicar novidade.

## Princípios de governança (propostos)
Consentimento para publicação e identificação; registro versionado de contribuições; direito de contestar atribuições; distinção entre assistência computacional e autoria humana; não presumir direitos de exploração, publicação ou coautoria institucional. Nenhum conteúdo foi publicado ou enviado a terceiros por este piloto.

## OBS-0001
- Pergunta: em que condições restrições geométricas e combinatórias alteram o espaço de estados e sua entropia, e quando isso é informativo sobre organização?
- Origem humana: associação inicial entre círculo de Moser, entropia, equilíbrio e organização da vida, apresentada nesta conversa em 6 de dezembro de 2026. A associação específica com entropia informacional foi solicitada na sequência.
- Contribuição computacional: formalização por contagem de regiões, identificação de identidade binomial e analogia com Sauer–Shelah, especificação e execução do experimento abaixo.
- Estado: exploração matemática e computacional, sem validação física ou novidade estabelecida.

### Fatos e hipóteses
Para n pontos em posição geral na circunferência, R(n)=1+C(n,2)+C(n,4). Para uma variável discreta que identifica a região, H=-sum(p_i log2 p_i), com máximo log2 R(n) quando as regiões são equiprováveis. A cardinalidade não determina a distribuição. A entropia termodinâmica e a entropia de uma variável geométrica não são intercambiáveis.

Hipótese operacional testada: mantendo o número de pontos e o número de regiões, diferentes configurações geométricas podem alterar H quando p_i é proporcional à área. Isso é uma ilustração de propriedades conhecidas da entropia, não um novo teorema.

Hipótese futura: identificar sistemas dinâmicos em que a evolução de restrições e probabilidades prediga viabilidade, organização funcional ou capacidade de recuperação melhor que medidas existentes. Ainda não operacionalizada.

### Experimento executado
Python + Shapely. Disco aproximado por polígono regular de 2048 lados. Pontos aproximadamente dispersos ou concentrados em arco de 0,7 rad; n=2..10; sementes 11,29,47; 54 casos. Os segmentos são representados por retas que cortam o disco. Em cada caso, verificou-se a contagem de regiões, conservação da área total e H<=log2 R. Todos os 54 casos passaram. A localização aleatória uniforme no disco define p_i pela fração de área de cada região. As médias em bits são descritivas, não inferência estatística.

| n | R | H máximo | H disperso | H agrupado |
|---|---|---|---|---|
|6|31|4.9542|4.7954|0.0661|
|10|256|8.0000|7.5153|0.0954|

Limites: configurações deliberadamente contrastantes, três sementes, aproximação poligonal, sem estudo de convergência numérica, sem dados físicos ou biológicos, sem revisão sistemática. Não há trajetória temporal, fluxos energéticos, dissipação ou medida de viabilidade.

### Precedentes identificados (busca exploratória)
- Geometric Partition Entropy: Coarse-Graining a Continuous State Space (2022), https://pmc.ncbi.nlm.nih.gov/articles/PMC9601703/
- Statistical Learning Theory, Growth functions and VC dimension, https://www.cs.ubc.ca/~dsuth/532D/26w1/notes/html/chap_vc.html
- Complexity of null dynamical systems and Sauer--Shelah lemmas (2023 preprint), https://arxiv.org/abs/2310.05353

Nenhum precedente direto Moser + entropia foi identificado nesta busca limitada. Isso não prova ineditismo. A conexão com Sauer–Shelah é uma identidade de expressões combinatórias, não uma demonstração de que as regiões de Moser constituam uma classe de hipóteses de dimensão VC 4.

### Reproduzir
```sh
python -m pip install -r requirements.txt
python experiment.py
```
O arquivo `results.csv` contém resultados individuais. A próxima etapa científica proposta é escolher uma dinâmica explícita, definir o que constitui viabilidade e comparar a capacidade preditiva da métrica contra baselines.
