# MVP: level 1 no celular

Objetivo: abrir um link no celular, jogar o level 1 e responder se **desenhar e ver o açúcar escorrer é gostoso**.

## Escopo

**Dentro:** um bico, açúcar branco, linhas, uma caneca, contador, vitória, reiniciar, desfazer, retrato.

**Fora:** cores, gravidade, teletransporte, som, menu, várias fases, progresso salvo, desktop, lojas.

## Stack

| Peça | Escolha | Motivo |
|---|---|---|
| Linguagem | TypeScript | Tipos ajudam nas fases como dados |
| Build | Vite | Rápido, gera site estático |
| Desenho | Canvas 2D | Um bitmap de 180×320 por quadro é leve; WebGL seria excesso |
| Motor de jogo | Nenhum | A física é própria; Phaser só acrescentaria peso |
| Testes | Vitest na simulação, Playwright na tela | Já há Chromium no ambiente |

Web primeiro: testa-se por link, sem loja. Se der certo, vira PWA ou app via Capacitor.

```
src/
  sim/      grade, grãos, linhas, canecas (sem DOM)
  levels/   fases como dados
  render/   canvas
  input/    toque -> traços
  main.ts   laço de passo fixo, botões e vitória
```

## Tela

- Mundo 360×640 em escala uniforme, centralizado. O que sobra da tela recebe a cor de fundo.
- Referência mínima: 360×640. Conferir também 390×844.
- Botões de reiniciar e desfazer com pelo menos 44 px, respeitando `safe-area-inset`.
- Nada essencial a menos de 24 unidades das bordas.
- Bloquear gestos do navegador com `touch-action: none` no canvas **e** `preventDefault` em `touchmove` não passivo. Só `overscroll-behavior` não basta: há [relatos de falha no iOS](https://bugs.webkit.org/show_bug.cgi?id=275947).

## Level 1

Ensina uma única ideia: ligar o bico à caneca com uma linha. Desenho próprio, não copiado.

```ts
{
  id: 1,
  emitters: [{ x: 100, y: 110, rate: 40 }],
  cups: [{ x: 250, y: 500, w: 60, h: 56, target: 100 }],
  solids: [],
  hint: "Desenhe um caminho até a caneca",
}
```

`x` e `y` da caneca são o canto superior esquerdo. Sem linha, o açúcar cai reto e passa longe da caneca. Uma rampa descendo para a direita, de uns 45°, resolve. Há espaço para soluções diferentes. Valores iniciais, a ajustar jogando.

## Critérios de aceite

Verificado por teste automático (`npm test` e `npm run e2e`):

- [x] Sem desenhar nada, a caneca continua em 100.
- [x] Um traço de referência vence a fase, sempre igual para a mesma semente. Três caminhos diferentes vencem com 10 sementes cada, entre 4 e 7 s nas medições.
- [x] Açúcar não atravessa linha, nem em traço rápido.
- [x] Desfazer remove só o último traço; reiniciar volta ao estado inicial.
- [x] Ao chegar em 0 aparece a vitória, com opção de jogar de novo.
- [x] Jogável por toque emulado em 360×560, 360×640, 390×844 e 412×915.

Falta verificar em aparelhos reais:

- [ ] A página não rola, não dá zoom e não recarrega ao desenhar, em iPhone e Android. Emulado no Chromium, passou; o Safari não foi testado.
- [ ] 60 quadros por segundo com 2.000 grãos num celular intermediário (abrir com `#fps`). Emulado com CPU 6x mais lenta: 54 com 709 grãos.

## Perguntas que o MVP responde

1. A velocidade de queda e a vazão estão boas?
2. O dedo tapa o que se está desenhando? Se sim, testar traço deslocado para cima.
3. A falta de impulso no fim da rampa incomoda?
4. O grão de 2 unidades é visível num celular pequeno?

## Roadmap

1. ✅ Pesquisa e mecânicas
2. ✅ MVP com o level 1 (falta a avaliação em celular)
3. Duas canecas, obstáculos, 5 fases, seleção de fases e progresso salvo
4. Filtros e canecas coloridas (o coração do jogo)
5. Gravidade, tela contínua, teletransporte
6. Som, visual final, botão 2x, nome definitivo, PWA
7. Pacote de Natal e fases de apagar
