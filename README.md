# sugar-sugar

Puzzle de física para celular: o açúcar cai, você desenha linhas com o dedo e leva cada cor até a caneca certa. Inspirado na série *sugar, sugar*, de Bart Bonte.

**Status:** 16 fases jogáveis, com cores, estrelas, menu e progresso salvo. Falta avaliar em celulares reais. Próxima etapa: gravidade, tela contínua e teletransporte.

## Rodar

```sh
npm install
npm run dev      # abre também na rede local, para testar no celular
npm test         # simulação
npm run build    # gera dist/index.html, um arquivo único
npm run e2e      # joga todas as fases por toque no build (usa o Playwright do ambiente)
```

Abra com `#fps` no fim do endereço para ver quadros por segundo e número de grãos.

## Documentação

| Documento | Conteúdo |
|---|---|
| [docs/01-pesquisa.md](docs/01-pesquisa.md) | As versões existentes, o que cada uma trouxe, reclamações de jogadores, fontes |
| [docs/02-mecanicas.md](docs/02-mecanicas.md) | Regras do jogo e como a física do açúcar deve funcionar |
| [docs/04-fases.md](docs/04-fases.md) | As fases, a curva de dificuldade medida e como criar uma nova |
| [docs/03-mvp.md](docs/03-mvp.md) | Escopo do MVP, stack, level 1, critérios de aceite e roadmap |

`sugar-sugar` é nome de trabalho. Veja [cuidados com propriedade intelectual](docs/01-pesquisa.md#propriedade-intelectual).
