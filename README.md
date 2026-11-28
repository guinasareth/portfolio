# Portfólio de Gui Nasareth

Site pessoal para apresentar minha formação em Ciência da Computação, meus projetos, minha experiência no BRB e meus interesses em desenho, animes, música e games. O projeto usa HTML5, CSS3 e JavaScript puro e funciona sem etapa de compilação.

[Acessar o portfólio publicado](https://guinasareth.github.io/portfolio/)

## Estrutura

```text
portfolio/
├── index.html
├── pages/
│   └── devsolidario.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── main.js
│   └── animations.js
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
├── .nojekyll
├── CREDITS.md
└── README.md
```

- `index.html` contém as seções do portfólio. A página do DevSolidário detalha a proposta e os fluxos demonstrados no MVP.
- `style.css` concentra o tema e os componentes. `responsive.css` adapta a navegação e os layouts a diferentes larguras.
- `main.js` controla o menu, o progresso de rolagem, a galeria, os pôsteres e os contatos. `animations.js` controla as entradas em perspectiva, a inclinação pelo cursor e a rotação do monograma. As animações respeitam a preferência de movimento reduzido.
- `assets/` contém as imagens otimizadas, as fontes locais e o favicon. Consulte [CREDITS.md](CREDITS.md) para as fontes e as licenças.

## Visualizar localmente

Abra `index.html` no navegador. Para testar com HTTP local, execute na pasta do projeto:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Acesse [localhost:8000](http://127.0.0.1:8000). O botão de cópia usa a área de transferência do navegador, disponível em localhost e no GitHub Pages via HTTPS.

## Explorar a galeria

Use **Todos**, **No papel** ou **Digital** para filtrar as imagens. Ao abrir uma delas, navegue com **Anterior** e **Próximo**, as setas do teclado ou um gesto horizontal sobre a imagem. Pressione **Esc** para fechar.

## Interações em 3D

Use **Girar em 3D** na abertura para dar uma volta completa no monograma. Em telas com mouse, passe o cursor pelas imagens dos projetos, desenhos e pôsteres para incliná-las. Na seção de animes, selecione um pôster para abrir a sinopse correspondente.
