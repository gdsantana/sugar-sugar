# Deploy

O jogo é um site estático: `npm run build` gera `dist/index.html`, um único arquivo com código, estilo e fonte embutidos. Não há servidor, banco de dados, chaves nem serviços externos.

| Configuração da hospedagem | Valor |
|---|---|
| Comando de build | `npm ci && npm run build` |
| Pasta publicada | `dist` |
| Node | 22 |

Serve em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages) e em subpastas, porque os caminhos são relativos. Não precisa de regras de rota.

## Antes de publicar

- [ ] Testar em um iPhone e em um Android reais: desenhar rápido, puxar de cima para baixo, som depois do primeiro toque.
- [ ] Abrir com `#fps` e conferir os quadros por segundo.
- [ ] Confirmar o nome. "Doce Traço" não apareceu como jogo existente em duas buscas na web, o que não substitui uma pesquisa de marca (INPI).

## Bom saber

- Navegadores: Safari 16.4 ou mais novo e versões recentes de Chrome, Edge e Firefox.
- O progresso fica no navegador de cada pessoa e é ligado ao endereço do site: trocar de domínio zera as estrelas.
- As chaves salvas começam com `sugar-sugar:`, o nome antigo. Não renomear, para não apagar o progresso de quem já joga.
- Não há versão instalável (PWA), por decisão do projeto.
