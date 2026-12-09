# CineByte — venda de ingressos de cinema

Projeto Final de Programação Web I (IFCE - Campus Maracanaú, prof. Daniel Ferreira).

## 1. Nome e tema do sistema

**CineByte** é uma bilheteria fictícia de cinema. O usuário preenche o formulário, e cada envio válido gera um cartão em forma de ingresso na lista, com o valor calculado. Os filmes e o cinema são inventados.

Feito com HTML, CSS e JavaScript puro (manipulação do DOM), sem frameworks. Para testar, abra o `index.html` no navegador.

## 2. Campos da Byte Burger e seus equivalentes

| Byte Burger | Elemento | CineByte |
|---|---|---|
| Nome do cliente | `input type="text"` (obrigatório) | Nome do cliente |
| Telefone | `input type="tel"` (opcional) | Telefone |
| Lanche | `select` (obrigatório, 4 opções com `data-preco`) | Filme |
| Tamanho | `radio` (obrigatório, `data-preco`) | Tipo de sala (2D, 3D, VIP) |
| Quantidade | `input type="number"` (mín. 1, máx. 10, inicial 1) | Quantidade de ingressos |
| Adicionais | `checkbox` (5 opções com `data-preco`) | Extras (pipoca, refrigerante, chocolate, nachos, combo duplo) |
| Nível de pimenta | `input type="range"` (valor exibido ao vivo) | Empolgação com o filme (0 a 5) |
| Entrega | `radio` (obrigatório) | Retirada do ingresso (bilheteria ou e-ticket) |
| Horário | `input type="time"` (obrigatório) | Horário da sessão |
| Observações | `textarea` (opcional) | Observações |
| *(campo novo)* | `input type="text"` (opcional) | Cupom de desconto |
| *(campo novo)* | `input type="date"` (obrigatório) | Data da sessão |

Fórmula do valor: `(filme + sala + soma dos extras) × quantidade × (1 − desconto do cupom)`.

## 3. Recursos novos e pontos de extensão

| Recurso | Nível | Pontos |
|---|---|---|
| Valor do pedido exibido em tempo real enquanto o formulário é preenchido | 1 | 1 |
| Botão que marca o ingresso como usado (`classList.toggle()`) | 1 | 1 |
| Indicador visual no cartão de acordo com o range (estrelas ★☆) | 1 | 1 |
| Layout responsivo com `@media` | 1 | 1 |
| Novo campo com nova regra de cálculo (cupom de desconto) | 1 | 1 |
| Busca por nome enquanto o usuário digita (evento `input`) | 2 | 2 |
| Filtro da lista por tipo de sala | 2 | 2 |
| Ordenação da lista (maior valor, data e horário, nome) | 2 | 2 |
| Validações extras (telefone, horário dentro do expediente, data que não aceita dia passado) | 2 | 2 |
| Alternância entre tema claro e escuro, guardada em `localStorage` | 2 | 2 |
| Painel de resumo (ingressos por sala, filme mais pedido, ticket médio) | 2 | 2 |
| Edição de um ingresso já criado | 3 | 3 |
| Persistência dos ingressos em `localStorage` | 3 | 3 |
| Janela de confirmação própria (modal) antes de remover | 3 | 3 |
| **Total** | | **24** |

## 4. Como testar cada recurso novo

- **Valor em tempo real:** escolha um filme, uma sala, marque extras e mude a quantidade. A linha "Valor do pedido" acima dos botões muda a cada alteração.
- **Marcar como usado:** adicione um ingresso e clique em "Marcar como usado". O cartão fica verde. Clique em "Desmarcar uso" para voltar.
- **Estrelas:** mexa no controle de empolgação e adicione o ingresso. O cartão mostra as estrelas correspondentes (ex.: ★★★☆☆).
- **Responsivo:** reduza a largura da janela (ou abra o modo celular do navegador). As duas colunas viram uma só e os campos se ajustam.
- **Cupom:** digite `CINE10` (10% de desconto) ou `PROMO20` (20%). O valor da prévia diminui e o cartão mostra o cupom aplicado. Um código qualquer gera a mensagem "Cupom inválido." e nenhum ingresso é criado.
- **Busca:** com vários ingressos na lista, digite parte de um nome no campo "Buscar por nome". Só os cartões que combinam continuam visíveis.
- **Filtro:** escolha 2D, 3D ou VIP em "Filtrar por sala". Se nenhum cartão combinar, aparece uma mensagem própria. Busca e filtro funcionam juntos.
- **Ordenação:** em "Ordenar por", troque entre ordem de inclusão, maior valor, data e horário, e nome. A lista se reorganiza na hora.
- **Validações extras:** digite um telefone com poucos números (ex.: `123`), escolha uma data de ontem ou um horário fora de 10:00 às 23:00. Cada problema gera uma mensagem e nenhum ingresso é criado. O campo de data também não deixa escolher dias anteriores a hoje. Se a sessão for hoje, o horário também não pode já ter passado.
- **Tema claro/escuro:** clique no botão do cabeçalho. Recarregue a página: o tema escolhido continua.
- **Painel de resumo:** adicione ingressos de salas e filmes diferentes. O painel no topo da lista mostra os ingressos por sala, o filme mais pedido e o ticket médio. Ao remover ingressos, ele se atualiza.
- **Edição:** clique em "Editar" em um cartão. Os dados voltam ao formulário e o botão vira "Salvar alterações". Mude algo e salve: o cartão é atualizado. O botão "Limpar" cancela a edição.
- **Persistência:** adicione ingressos, marque um como usado e recarregue a página (F5). A lista, os estados e os totais voltam como estavam.
- **Modal:** clique em "Remover". Uma janela pede a confirmação. "Cancelar", a tecla Esc ou um clique fora da janela fecham sem remover. "Remover" apaga o ingresso.

## 5. Uso de IA

- **Ferramenta utilizada:** Claude (Anthropic) e GitHub (copilot)
- **Para que foi utilizada:** adaptar a página Byte Burger (AP03) para este Projeto Final, trocar o tema para o CineByte, implementar os recursos novos da Seção 3 e escrever este README. A IA escreveu a maior parte do código das versões entregues dos três arquivos.

o Git hub copilot foi usado para a progamação mais rapida e para comparar o codigo com o do autor, e com a IA utilizada que foi o claude
- **Partes geradas ou modificadas com ajuda da IA:**
  - `index.html`: estrutura semântica (`header`, `main`, `section`, `fieldset`/`legend`), campos do tema de cinema, campos de cupom e data, painel de resumo e modal;
  - `script.js`: funções `formatarMoeda`, `montarEstrelas`, `obterDesconto`, `cupomValido`, `calcularSubtotal`, `atualizarPrevia`, `aplicarFiltros`, `ordenarLista`, `atualizarPainel`, `iniciarEdicao`, `salvarPedidos`, `carregarPedidos`, `abrirModal`, `fecharModal`, `removerPedido` e `aplicarTema`, além de mudanças em `validarPedido`, `criarCartao` e `atualizarResumo`;
  - `style.css`: novo visual (cortina, letreiro e cartões em formato de ingresso), variáveis de cor para os temas claro e escuro, estilos do painel e do modal e o bloco `@media`.
- **Exemplos de prompts utilizados:**
  - "melhore esse designer desse projeto com o css e me ajude a comprender a codificação";
  - "funções javaScript como usar";
  - "como usar o localstorege no javaScript";
  - "como alterar temas para claro ou escuro nesse projeto";
  - "como fazer uma função cupom, ordem de valor, de inclusão e de A a Z usando javaScript";
  - "me ajude a montar um css basico para um projeto de um site de bilheteria de cinema que eu enteda o codigo e como funciona cada função";
- **O que o aluno alterou, corrigiu ou aprendeu:** *[preencher com suas palavras depois de testar e estudar o código: o que você mudou, o que corrigiu e o que aprendeu com cada recurso]*
