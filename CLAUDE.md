# Contexto do projeto: Doce Traço

Jogo mobile de puzzle: açúcar cai, o jogador desenha linhas, cada cor vai para a sua caneca.
Idioma da documentação e dos commits: português.

## Antes de codar
1. Leia `docs/03-mvp.md` (escopo, stack, critérios de aceite).
2. Consulte `docs/02-mecanicas.md` para regras e parâmetros da física.
3. `docs/01-pesquisa.md` só é necessário para dúvidas sobre os jogos de referência.

## Comandos
`npm test` (simulação), `npm run build` e depois `npm run e2e` (joga por toque; imagens em `e2e/saida/`).
`npm run e2e desempenho` mede quadros por segundo. `FASE=3 npm run dificuldade` mede a dificuldade de uma fase.
Fase nova: siga `docs/04-fases.md`; toda fase precisa de solução em `test/solutions.ts`.
Parâmetros da física ficam em `src/sim/constants.ts`.

## Regras
- Só celular em retrato. Não criar versão desktop por enquanto.
- Não copiar código, fases, arte, música ou nome dos jogos originais. Builds "offline" deles no GitHub não são open source.
- A simulação (`sim`) não depende de DOM nem de canvas e é determinística (semente fixa), para ser testada em Node.
- Fases são dados, não código.
- Só web, um arquivo em `dist/`. Sem PWA. Não renomear as chaves `sugar-sugar:` do localStorage: guardam o progresso.
- Áudio é sintetizado em `src/audio/synth.ts`, com composição própria. Sem arquivos de áudio.
- Mudou uma decisão ou um parâmetro? Atualize o documento correspondente no mesmo commit.
