# LínguaQuadros

[Abrir LínguaQuadros no GitHub Pages](https://henriqueafonsoruizalmada-gif.github.io/LINGUAQUADROS/)

Escolha uma capa no carrossel. Em Legendas, use English para praticar sem tradução, Ambos para comparar as frases, ou Português (BR) para começar pelo idioma familiar. Salve expressões para revisá-las na estante. As setas do teclado também mudam de quadro.

Oito histórias de três quadros com arte gerada por IA e textos bilíngues. Quatro HQs em cores e quatro histórias originais em estilo mangá, com leitura sequencial da esquerda para a direita. Níveis A1, A2 e B1 indicativos. O curioso caso de Benjamin Button é uma adaptação livre do conto de 1922 de F. Scott Fitzgerald, com texto e tradução novos. As demais histórias são originais. Harry Potter e O Senhor dos Anéis têm links para os sites oficiais, sem reprodução das obras. A seção de páginas pessoais aceita arquivos JPG, PNG e WebP autorizados em ordem de nome, sem envio ao servidor, OCR ou tradução.

A voz depende dos idiomas instalados e do serviço de síntese do navegador. O progresso, o idioma e as expressões ficam no armazenamento local da origem. Limpar os dados do site apaga essas preferências. Imagens pessoais são temporárias e deixam de estar disponíveis ao recarregar.

## Desenvolvimento

Execute `python3 -m http.server 8071 --directory docs` e abra http://localhost:8071/. Para testar, use Python com Playwright e Chromium instalado em /usr/bin/chromium e rode `python3 test.py`. Para a versão pública, configure URL com o endereço completo incluindo a barra final.

Os textos estão em docs/books.js, a interface em docs/app.js e docs/style.css. Cada folha de ilustrações contém quatro linhas de três cenas, apresentadas por posicionamento CSS. O site estático é publicado na raiz da branch gh-pages a partir da árvore docs da main.

Para criar uma cópia HTML independente com imagens embutidas, execute `python3 standalone.py LinguaQuadros.html`. A abertura de arquivos locais e a persistência dependem do navegador.
