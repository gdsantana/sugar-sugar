# Pesquisa: a série *sugar, sugar*

Pesquisa feita em 24/12/2026.

**Limite desta pesquisa:** a rede do ambiente bloqueou o acesso direto aos sites. As informações vêm de trechos e resumos devolvidos pela busca, não da leitura completa das páginas, e nenhum dos jogos foi jogado. O que está marcado com ⚠️ tem fonte fraca, única ou contraditória.

## Versões

| Versão | Lançamento | Fases | O que se destaca |
|---|---|---|---|
| **sugar, sugar** (web) | fev/2011 | 30 | Base de tudo: linhas, canecas com contador, filtros de cor, botão de gravidade. Terminar libera o modo livre [1][2][3] |
| **The Christmas Special** (web) | dez/2011 | 24 | Tema natalino, com corantes que mudam a cor e botões de gravidade [4][5] |
| **sugar, sugar 2** (web) | jun/2012 | 30 | Mesma base, com teletransporte, gravidade e filtros de cor [6][7] |
| **sugar, sugar** (app) | 2012 | 35 no início ⚠️, depois 125 | Refeito para celular, com modo sandbox [8][9] |
| **sugar, sugar 3** (web) | jun/2015 | 30 | Teletransportes, gravidade, portões de cor e **caneca exclusiva**: um grão da cor errada e a fase é perdida [10][11] |
| **sugar (game)** (app) | out/2021 | 180 em abr/2023, depois 210 | Versão moderna: filtros, teletransportes, xícaras empilháveis, reserva extra de açúcar e fases em que se **apaga** em vez de desenhar [12][13][14] |

As três versões web numeradas voltaram em HTML5 em 2021, em parceria com o Poki.

### Existe um "sugar, sugar 4"?

Não encontrei nenhum jogo oficial com esse nome. Duas buscas dedicadas só devolveram as outras versões. A continuação de fato é o app **sugar (game)**, de 2021, que serve como nossa "versão 4". Se você jogou um "4" em algum site, me mande o link: pode ser um clone ou um título renomeado pelo portal.

## O que é comum a todas

- Desenhar linhas com mouse ou dedo; o açúcar bate nelas e escorre.
- Cada caneca mostra quanto falta. O número cai a cada grão até 0. O alvo costuma ser 100, mas varia [15][16].
- A fase termina quando todas as canecas chegam a 0.
- Não há limite de tempo.
- Nas versões web não dá para apagar uma linha: só reiniciar a fase [2][10].
- Na maioria das fases web o açúcar não acaba [15]. No app de 2021 há uma carga inicial e uma reserva [13].

## O que jogadores reclamam (oportunidades para nós)

| Reclamação | Onde | Nossa resposta |
|---|---|---|
| Falta de desfazer a última linha | Avaliação do app 2021 [17] | Botão de desfazer já no MVP |
| Não dá para desenhar nas bordas (película, bug) | Avaliações do app [17] | Nenhuma fase exige desenhar perto da borda |
| Tocar no topo puxa as notificações do celular | Avaliações do app [17] | Área de jogo afastada do topo |
| Falta de acelerar o tempo | App e Kongregate [11][17] | Botão 2x, depois do MVP |
| Fases que dependem de rapidez, não de raciocínio | Google Play [14] | Açúcar infinito, sem pressa |
| Reinstalou o app, perdeu o progresso e não pode pular fases | App Store | Seleção de fases, depois do MVP |

## Clones encontrados

- **Remake no MakeCode Arcade** [18]: cada grão é uma posição num array, desenhada como pixel. Antes de andar, o grão verifica se há parede. Canecas e filtros são cores no fundo. É a melhor pista de implementação.
- **EmreBeratKR** e **x-Kiwi-x** (itch.io, Unity): o segundo declara GPL v2; o primeiro não mostra licença. Não reutilizar código.
- **dannyking6/sugar-sugar** (GitHub): build do jogo original redistribuído. Não é open source; não usar.

Não encontrei material do autor sobre como a física original foi feita.

## Propriedade intelectual

A mecânica (desenhar linhas para guiar partículas) pode servir de inspiração. Nome, fases, arte, música e código dos originais, não. Antes de publicar em loja ou portal, trocar o nome de trabalho `sugar-sugar`.

## Fontes

1. https://www.bontegames.com/2011/02/new-bonte-game-sugar-sugar.html
2. https://jayisgames.com/review/sugar-sugar.php e https://kongregate.fandom.com/wiki/Sugar,_sugar
3. https://armorgames.com/play/10638/sugar-sugar
4. https://jayisgames.com/review/sugar-sugar-the-christmas-special.php
5. https://armorgames.com/play/12697/sugar-sugar-the-christmas-special
6. https://jayisgames.com/review/sugar-sugar-2.php
7. https://www.crazygames.com/game/sugar-sugar-2
8. https://jayisgames.com/review/sugar-sugar-mobile.php
9. https://apps.apple.com/us/app/sugar-sugar/id568141784
10. https://jayisgames.com/review/sugar-sugar-3.php
11. https://www.bontegames.com/2015/06/a-new-bontegame-sugar-sugar-3.html e https://www.kongregate.com/games/bontegames/sugar-sugar-3/comments
12. https://www.bontegames.com/2021/10/a-new-bontegame-sugar-game-mobile.html e https://bontegames.fandom.com/wiki/Sugar
13. https://www.148apps.com/reviews/sugar-game-review
14. https://www.bontegames.com/2023/04/sugar-game-update-news.html, https://www.bontegames.com/2023/12/sugar-game-update-news.html e https://play.google.com/store/apps/details?id=air.com.bartbonte.sugar
15. https://www.coolmathgames.com/blog/sugar-sugar-tips-and-tricks
16. https://whatthegamesmean.wordpress.com/2012/04/12/sugar-sugar/
17. Avaliações nas lojas: https://apps.apple.com/us/app/sugar-sugar/id568141784?see-all=reviews e a página do Google Play em [14]
18. https://forum.makecode.com/t/sugar-sugar-arcade-remake/19192
