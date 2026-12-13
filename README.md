# LínguaQuadros

[Abrir a biblioteca bilíngue](https://henriqueafonsoruizalmada-gif.github.io/LINGUAQUADROS/)

A estante reúne **160 contos curtos completos** em português brasileiro e inglês. Há 20 títulos por gênero, com fantasia, magia, clássicos, romance, esporte, ficção científica, mistério e cotidiano. Cada gênero tem seu próprio carrossel.

## Escolha a dificuldade

| Aba | Nível estimado | Histórias |
| --- | --- | ---: |
| Todas | Acervo completo, limpa os filtros | 160 |
| Básico | A1 e A2 | 54 |
| Intermediário | B1 e B2 | 58 |
| Avançado | C1 | 48 |

Os níveis são orientativos, definidos pelo vocabulário, sintaxe e complexidade da narrativa. A seleção se aplica à capa em destaque, às estantes, ao vocabulário visível e às recomendações. Links diretos continuam permitindo abrir uma história específica. Para recuperar todos os títulos e termos salvos, toque em Todas.

## Como ler

Na vertical, o leitor exibe uma página. Na horizontal, exibe duas páginas, da esquerda para a direita. Use as setas laterais para virar a página ou a dupla. A marca de verificação final abre a revisão. Use Voltar abaixo das páginas para sair. O controle Tamanho dos botões ajusta os botões do leitor e guarda a escolha no navegador. Páginas pessoais também usam essa disposição.

Falas aparecem em balões e a narração em caixas. No modo Ambos, falas com a mesma estrutura compartilham um balão. Em telas baixas ou com trechos extensos, role para ver o restante.

Escolha uma capa. Em Legendas, use English para praticar sem tradução, Ambos para comparar as frases ou Português (BR) para começar pelo idioma familiar. Navegue quadro a quadro ou abra “Ler a história inteira” para ver o texto corrido. Cada trecho tem narração por síntese de voz. No modo quadro a quadro, guarde expressões para revisá-las na estante e use a barra de progresso para pular entre cenas. Ao terminar, revise três expressões e siga para outra obra do gênero.

A ponte adormecida tem nove ilustrações, uma por página. As outras sete histórias iniciais têm três cenas reutilizadas ao longo da leitura. Cada conto novo usa uma ilustração temática gerada por IA que acompanha todos os seus trechos. Os carrosséis de mangá usam arte nesse estilo e leitura ocidental. Os clássicos são recontos livres e episódios com desfecho próprio, com a referência da obra de origem no leitor. Não são edições integrais dos livros.

O áudio depende das vozes disponíveis no aparelho. As escolhas, o progresso e o vocabulário ficam no armazenamento local do navegador. As páginas pessoais autorizadas em JPG, PNG e WebP são lidas localmente em ordem de nome, sem upload nem tradução automática.

## Desenvolvimento

- Os textos de origem estão em `collection/originals.json` e `collection/0.json` a `7.json`. Os oito índices antigos permanecem estáveis. Cada coleção adicional contém 19 histórias na ordem das capas, da segunda posição até a vigésima da respectiva folha WebP.
- Execute `python3 build.py` para validar as contagens, os títulos, os trechos e o vocabulário e obter `docs/books.js`. Preserve a ordem dos títulos e trechos ao editar para não deslocar marcadores.
- Rode `python3 -m http.server 8071 --directory docs`. Visite http://localhost:8071/ e execute `python3 test.py` com Playwright para Python e Chromium em /usr/bin/chromium. Para testar a versão publicada, defina URL com o endereço completo incluindo a barra final.
- Para gerar um HTML independente, execute `python3 standalone.py LinguaQuadros.html`. A abertura de arquivos locais depende do navegador.
- O GitHub Pages serve a raiz da branch gh-pages, que recebe apenas o conteúdo de docs. O repositório principal mantém as fontes e testes.
