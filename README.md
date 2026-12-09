# QuimiTetris

Jogo educativo de química inspirado em Tetris. Encaixe os átomos que caem, forme substâncias e cumpra missões para liberar novos elementos.

Projeto do curso de Ciência da Computação da UNIFAP, desenvolvido por Ema Miranda e José Olímpio. Ainda em fase de teste.

## Como abrir

**[Jogar agora](https://emamira.github.io/QuimiTetris/)**, direto no navegador, pelo computador ou celular.

Para jogar sem internet, baixe o projeto e abra o arquivo `index.html`. Não é preciso instalar nada.

## Como jogar

Na primeira partida, um tutorial de três passos ensina a montar a água. Dá para pular e rever depois em "Ver tutorial".

- Junte átomos vizinhos para formar as substâncias do receituário. O **átomo central precisa tocar todos os outros**: H–O–H forma água, mas O–H–H não.
- As reações são automáticas, e reações em cadeia multiplicam os pontos.
- Gases nobres (He e Ne) não reagem: só saem quando a linha fica completa.
- Cumpra a missão de cada nível para avançar.
- Você tem 3 chances. Ao perder a última, pode ganhar mais uma no quiz.
- O recorde (melhor pontuação e maior nível) fica salvo no navegador.
- O álbum reúne as substâncias já formadas. Para abri-lo, use o botão no menu inicial ou na pausa.

### Controles

| Ação | Teclado | Celular |
|---|---|---|
| Mover | ← → ou A D | Botões ou arrastar para os lados |
| Girar | ↑, W ou X | Botão ou tocar no tabuleiro |
| Girar ao contrário | Z | |
| Descer | ↓ ou S | Botão ou arrastar para baixo |
| Encaixar | Espaço | Botão ou deslizar rápido para baixo |
| Pausar | P ou Esc | Botão |
| Silenciar tudo | M | |
| Ajustar o volume | Botão de som | Botão de som |
| Começar ou continuar | Enter | Botão |

### Níveis

| Nível | Elementos novos | Missão |
|---|---|---|
| 1 | H, O | Formar 3 águas |
| 2 | C | Formar 2 gases carbônicos |
| 3 | Na, Cl | Formar 3 sais de cozinha |
| 4 | N | Formar 2 substâncias com nitrogênio (N₂ ou NH₃) |
| 5 | K, Ca | Formar 4 compostos iônicos |
| 6 | Mg | Formar 3 óxidos de metais |
| 7 | He, Ne | Liberar 2 gases nobres |
| 8 | | Formar 4 moléculas com 3 ou mais átomos |
| 9 em diante | | Missões sorteadas |

### Assuntos

No menu inicial, dá para escolher um assunto. Cada um tem seus próprios níveis, missões e recorde, e o quiz acompanha o tema.

| Assunto | O que muda | Link direto |
|---|---|---|
| Completo | O jogo inteiro, com os níveis acima | `index.html` |
| Covalentes | Só não-metais | `index.html?modo=covalentes` |
| Iônicas | Só compostos iônicos reagem | `index.html?modo=ionicas` |
| Gases nobres | Hélio e neônio desde o início | `index.html?modo=nobres` |

O link direto abre o jogo com o assunto já escolhido, útil para o professor enviar à turma.

### Receita secreta

Existe uma substância que não aparece no receituário até ser descoberta.

<details>
<summary>Ver a resposta (contém spoiler)</summary>

É o **sulfeto de hidrogênio (H₂S)**, gás com cheiro de ovo podre e um dos responsáveis pelo mau cheiro do pum.

- **Como formar:** a partir do nível 2, o enxofre (S) começa a cair sem aviso. Junte H–S–H, com o enxofre no centro.
- **O que acontece:** um cientista surge no canto da tela, solta um pum e sai voando. A receita vale 300 pontos e entra no receituário.
- **Depois disso:** a descoberta fica salva no navegador, e a cena se repete sempre que o H₂S é formado.

</details>

## O que mudou desde a primeira versão

### Química

- **Geometria:** o átomo central precisa tocar todos os outros.
- **Receitas novas:** CaCl₂, MgCl₂, Na₂O, K₂O, SO₂ e Na₂S, somando 19, mais uma secreta.
- **Termos corrigidos:** "Substâncias" no placar em vez de "Moléculas", e HCl como "Cloreto de Hidrogênio".
- **Receituário por nível:** mostra só as fórmulas que já dá para montar.
- **Receitas mais claras:** cada uma mostra a posição dos átomos e o tipo de ligação.
- **Ligações visíveis:** traços simples, duplos ou triplos nas covalentes; elétrons transferidos e cargas dos íons nas iônicas.

### Mecânica

- **Tutorial:** três passos jogáveis na primeira partida, com explicação a cada erro.
- **Recorde:** melhor pontuação e maior nível salvos no navegador, com aviso de "Novo recorde!".
- **Álbum de substâncias:** coleção salva no navegador, com tipo de ligação, estado físico, uso no dia a dia e curiosidade.
- **Música e volume:** trilha própria, com volumes separados para música e efeitos.
- **Assuntos:** completo, covalentes, iônicas ou gases nobres.
- **Missões:** 8 níveis com objetivos próprios e, depois, missões sorteadas sem fim.
- **Progressão:** os elementos são liberados aos poucos, com uma explicação curta a cada novidade.
- **Receita secreta:** uma substância escondida, com uma surpresa para quem a descobrir.
- **Quiz da última chance:** 3 perguntas; com 2 acertos, o jogador volta com 1 chance, uma vez por partida.
- **Relatório final:** pontos, nível, tempo, substâncias formadas, revisão dos erros do quiz e uma curiosidade.
- **Gravidade:** os átomos caem assim que a peça encaixa.
- **Linha completa:** remove só os gases nobres.

### Controles

- Menus com setas do teclado e Enter; Esc volta, e tocar fora fecha o álbum e o receituário.
- Menu inicial acessível pela pausa e pelo relatório final.
- Segurar para mover ou descer continuamente.
- Giro nos dois sentidos e tempo para ajustar a peça antes de encaixar.
- Teclas novas: Enter, Esc, Z, X e M.
- No celular, cinco botões grandes e gestos no tabuleiro.
- Pausa automática ao trocar de aba.
- Botão de reiniciar na tela de pausa, para evitar toques acidentais.

### Visual

- Tabuleiro escuro e mais nítido, com telas reorganizadas.
- Formas por família: não-metais quadrados, metais octogonais e gases nobres redondos.
- Animações de queda e de reação: bolhas para gases, gotas para a água e cristais para sais.
- Ícones desenhados no lugar dos emojis.
- Layout próprio para celular, com as receitas em uma gaveta.

### Bugs corrigidos

- Reiniciar durante uma reação afetava a partida nova.
- Girar a peça no topo apagava átomos.
- As receitas ficavam destacadas em verde para sempre.
- O cronômetro seguia contando em segundo plano.
- Enter podia reiniciar a partida sem querer.
- O tabuleiro vazava da tela no celular.

### Código

- O arquivo único de 1.721 linhas foi dividido em 21 arquivos JavaScript e 3 de CSS.

## Organização do código

O jogo usa HTML, CSS e JavaScript puros.

| Arquivo | O que contém |
|---|---|
| `index.html` | Estrutura da página |
| `js/data.js` | Elementos, receitas e curiosidades |
| `js/missions.js` | Níveis e missões |
| `js/modes.js` | Assuntos |
| `js/quiz.js` | Perguntas, quiz e relatório final |
| `js/state.js` | Configurações (velocidade, chances, pontos) e estado da partida |
| `js/board.js` | Colisão, gravidade e linhas |
| `js/chemistry.js` | Detecção das substâncias formadas |
| `js/tutorial.js` | Tutorial |
| `js/record.js` | Recorde |
| `js/album.js` | Álbum de substâncias |
| `js/secret.js` | Receita secreta |
| `js/storage.js` | Dados salvos no navegador |
| `js/pieces.js` | Sorteio e movimento das peças |
| `js/game.js` | Fluxo da partida e pontuação |
| `js/render.js` | Desenho do tabuleiro e animações |
| `js/ui.js` | Placar, avisos e receituário |
| `js/menus.js` | Navegação nos menus |
| `js/input.js` | Teclado, botões e toque |
| `js/audio.js` | Efeitos sonoros |
| `js/music.js` | Música e painel de som |
| `js/main.js` | Inicialização |
| `css/` | Estilos: página, jogo e telas pequenas |

## Uso

Ferramenta pedagógica. É proibido o uso comercial ou lucrativo sem autorização expressa. Protegido pelas Leis nº 9.609/98 e nº 9.610/98.
