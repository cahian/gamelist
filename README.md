# Gamelist · Nintendo

[Abrir minha Gamelist](https://cahian.github.io/gamelist/) · [Catálogo por console](https://cahian.github.io/gamelist/consoles.html) · [Top Backloggd · Nintendo](https://cahian.github.io/backlog/)

A Gamelist reúne o snapshot de **407 jogos** das listas pessoais do IGN: Backlog, Wishlist, Jogando, Pausados e Desisti. A Wishlist é uma dessas listas (228 jogos no snapshot de 6 de dezembro de 2026), não o catálogo inteiro. A tela pública prioriza títulos com uma versão Nintendo identificada e mantém todas as listas pessoais como filtros.

## Consoles Nintendo e compras

O console recomendado é a versão Nintendo mais atual encontrada. Jogos identificados para Nintendo Switch aparecem com recomendação de Switch 2 por retrocompatibilidade; confira o título na [lista oficial de compatibilidade](https://www.nintendo.com/pt-br/gaming-systems/switch-2/transfer-guide/compatible-games/) antes de comprar.

O status simplificado separa **cartucho/disco completo**, **mídia física que exige download**, **formato físico a confirmar** e **mídia física não confirmada**. Não encontrar informação física não significa que o jogo seja só digital. A Nintendo explica que Game-Key Cards exigem baixar o jogo completo em seu [guia oficial](https://pt-americas-support.nintendo.com/app/answers/detail/a_id/69920/p/1095).

Os links de compra abrem a categoria apropriada da loja Nintendo e buscas por título na Amazon e no Mercado Livre. São buscas, sem garantia de preço ou estoque. Quando um jogo tem correspondência no Top Backloggd, a página também oferece um link para a ficha compartilhada.

Jogos sem lançamento Nintendo identificado ficam ocultos na interface, mas os 407 registros originais continuam em `data.js`. Para reexibi-los, altere `MOSTRAR_FORA_DA_NINTENDO` para `true` em [nintendo.js](nintendo.js). Essa mudança também os disponibiliza novamente nos filtros e na rotação.

## Listas e rotação

Use as abas Backlog, Wishlist, Jogando, Pausados e Desisti para filtrar a lista original; “Minha rotação” mostra os três títulos escolhidos. A seleção é manual, salva no `localStorage` deste navegador e pode ser transferida por link. A rotação também filtra jogos sem plataforma Nintendo enquanto o recorte Nintendo estiver ativo.

Metacritic mantém as notas de crítica e usuários do snapshot; HowLongToBeat informa campanha, campanha com extras e 100%. A tabela mostra crítica, usuários, duração, console recomendado, status físico e links de compra. A página de consoles oferece os mesmos dados em cartões agrupados entre Switch 2 nativo, Switch 2 retrocompatível e outros consoles Nintendo.

## Dados e arquivos

- `data.js`: snapshot pessoal do IGN e metadados associados. O job diário pode regenerar esse arquivo; ele mantém os jogos ocultos também.
- `consoles.html`: cartões por console, usando os mesmos 407 registros pessoais da página principal.
- `nintendo.js`: identificação de consoles, prioridade de versão, status físico e links de compra. A constante no início do arquivo controla a exibição dos jogos sem console Nintendo.
- `nintendo-catalog.js` no repositório Backlog: catálogo compartilhado com plataformas e status físico, gerado por `scripts/exportar_nintendo.py`. A Gamelist carrega a versão publicada desse arquivo.
- `index.html`, `app.js` e `consoles.html`: interfaces estáticas, sem build.
- `rotation.js`, `rotation-ui.js` e `rotation.css`: seleção manual e compartilhamento da rotação.
- `catalog.json` e `scripts/refresh.py`: lista de entrada do snapshot e atualização dos metadados.

Os dados de mídia têm cobertura parcial e usam correspondência por título quando ainda não há vínculo direto. A interface deixa esses casos como “Mídia física não confirmada”, sem presumir formato digital.
