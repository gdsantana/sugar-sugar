# Fases

Definidas como dados em `src/levels/index.ts`. Todas são desenho próprio.

| # | Nome | O que ensina | Sorte | Tremor 6 | Tremor 12 | Traços |
|---|---|---|---|---|---|---|
| 1 | Primeira linha | Ligar o bico à caneca | 3% | 100% | 100% | 1 |
| 2 | A prateleira | Contornar um obstáculo | 2% | 100% | 100% | 1 |
| 3 | A fresta | Passar por um ponto exato | 2% | 100% | 100% | 1 |
| 4 | Debaixo do telhado | Entrar pelo lado, com rampa rasa | 0% | 98% | 83% | 1 |
| 5 | A escada | Encadear rampas rasas, com vazão baixa | 0% | 100% | 100% | 2 |
| 6 | Duas canecas | Dividir o açúcar | 0% | 70% | 43% | 1 |
| 7 | Alto e baixo | Dividir em alturas diferentes, com obstáculo | 0% | 53% | 35% | 1 |
| 8 | Três cafés | Tudo junto, com dois bicos | 0% | 48% | 50% | 5 |

## Como a dificuldade foi medida

`FASE=3 npm run dificuldade` joga a fase na simulação:

- **Sorte:** de 100 linhas retas aleatórias perto de um bico, quantas vencem em 25 s.
- **Tremor:** a solução de referência com cada ponto deslocado ao acaso em até 6 ou 12 unidades (40 tentativas). Quanto menor, mais precisão a fase exige.
- **Traços:** quantos a solução de referência usa.

São indicadores, não a dificuldade percebida: as amostras são pequenas e medem só uma solução por fase. As fases 6 e 7 ficam bem mais fáceis enchendo uma caneca por vez e desfazendo a linha. A avaliação que vale é a de pessoas jogando.

A ordem veio dessa medição. "Duas canecas" era a quarta e desceu para sexta.

## Decisões

- **Todas as fases ficam abertas.** Não poder pular fases depois de reinstalar é reclamação conhecida no jogo original. As vencidas aparecem marcadas.
- **Progresso** em `localStorage`, só no aparelho. O jogo abre na primeira fase não vencida.
- **O menu pausa** a simulação.
- **Desfazer é livre**, mesmo depois de encher uma caneca, mas custa estrelas.

## Estrelas

Cada fase tem uma meta de linhas, `par`:

| Linhas feitas | Estrelas |
|---|---|
| até a meta | 3 |
| até a meta + 2 | 2 |
| mais que isso | 1 |

- Linhas desfeitas contam. Reiniciar zera a conta. Toques acidentais (menos de 6 unidades) não contam.
- O topo mostra quantas estrelas ainda dá para ganhar na tentativa.
- Vale o melhor resultado. Fases vencidas antes de haver estrelas valem 1.
- A solução em `test/solutions.ts` precisa cumprir a meta; os testes conferem.

## Criar uma fase

1. Acrescente em `src/levels/index.ts`, com `id` na sequência e a meta `par`. Mundo de 360×640.
2. Canecas a pelo menos 24 unidades das bordas; bico com `y` ≥ 120, para não ficar sob os botões em telas baixas.
3. Ponha uma solução em `test/solutions.ts`.
4. `npm test` confere que a solução vence com 5 sementes e que nenhuma caneca recebe açúcar sem desenho.
5. Meça a dificuldade e atualize a tabela acima.
