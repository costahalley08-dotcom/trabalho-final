const formulario = document.getElementById("form-pedido");
const tituloForm = document.getElementById("titulo-form");

const nome = document.getElementById("nome");
const telefone = document.getElementById("telefone");
const filme = document.getElementById("filme");
const quantidade = document.getElementById("quantidade");
const empolgacao = document.getElementById("empolgacao");
const valorEmpolgacao = document.getElementById("valor-empolgacao");
const dataSessao = document.getElementById("data");
const horario = document.getElementById("horario");
const cupom = document.getElementById("cupom");
const observacoes = document.getElementById("observacoes");
const previa = document.getElementById("previa");

const btnAdicionar = document.getElementById("btn-adicionar");

const mensagens = document.getElementById("mensagens");
const contador = document.getElementById("contador");
const listaPedidos = document.getElementById("lista-pedidos");
const totalGeral = document.getElementById("total-geral");

const busca = document.getElementById("busca");
const filtroSala = document.getElementById("filtro-sala");
const ordenar = document.getElementById("ordenar");
const semResultado = document.getElementById("sem-resultado");

const painelSalas = document.getElementById("painel-salas");
const painelFilme = document.getElementById("painel-filme");
const painelTicket = document.getElementById("painel-ticket");

const btnTema = document.getElementById("btn-tema");

const modal = document.getElementById("modal");
const modalTexto = document.getElementById("modal-texto");
const btnModalConfirmar = document.getElementById("modal-confirmar");
const btnModalCancelar = document.getElementById("modal-cancelar");

// cupons de desconto: código -> percentual (0.1 = 10%)
const CUPONS = {
    CINE10: 0.1,
    PROMO20: 0.2
};

// expediente do cinema
const ABERTURA = "10:00";
const FECHAMENTO = "23:00";

// chaves usadas no localStorage
const CHAVE_PEDIDOS = "cinebyte-pedidos";
const CHAVE_TEMA = "cinebyte-tema";

// dados de todos os ingressos (é o que fica salvo no localStorage)
let pedidos = [];
let proximoId = 1;

// id do ingresso que está sendo editado (null = formulário em modo "novo")
let idEmEdicao = null;

// ingresso que aguarda confirmação no modal de remoção
let pedidoParaRemover = null;


/* ---------- funções de apoio ---------- */

function formatarMoeda(valor) {

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function montarEstrelas(nivel) {

    return "★".repeat(nivel) + "☆".repeat(5 - nivel);
}

function dataDeHoje() {

    const agora = new Date();

    const mes = String(agora.getMonth() + 1).padStart(2, "0");

    const dia = String(agora.getDate()).padStart(2, "0");

    return agora.getFullYear() + "-" + mes + "-" + dia;
}

function horaAgora() {

    const agora = new Date();

    const horas = String(agora.getHours()).padStart(2, "0");

    const minutos = String(agora.getMinutes()).padStart(2, "0");

    return horas + ":" + minutos;
}

// "2026-12-25" -> "25/12/2026"
function formatarData(dataIso) {

    const partes = dataIso.split("-");

    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function lerArmazenamento(chave) {

    try {

        return localStorage.getItem(chave);

    } catch (erro) {

        return null;
    }
}

function salvarArmazenamento(chave, valor) {

    try {

        localStorage.setItem(chave, valor);

    } catch (erro) {

        // se o navegador bloquear o localStorage, o sistema continua funcionando
    }
}

function obterRadioMarcado(nomeDoGrupo) {

    const opcoes = document.querySelectorAll(
        'input[name="' + nomeDoGrupo + '"]'
    );

    for (const opcao of opcoes) {

        if (opcao.checked) {
            return opcao;
        }
    }

    return null;
}

function marcarRadio(nomeDoGrupo, valor) {

    const opcoes = document.querySelectorAll(
        'input[name="' + nomeDoGrupo + '"]'
    );

    opcoes.forEach(function (opcao) {

        opcao.checked = opcao.value === valor;
    });
}

function obterExtras() {

    const marcados = document.querySelectorAll(
        'input[name="extra"]:checked'
    );

    const nomes = [];
    let soma = 0;

    marcados.forEach(function (item) {

        nomes.push(item.value);

        soma = soma + Number(item.dataset.preco);
    });

    return {
        nomes: nomes,
        soma: soma
    };
}


/* ---------- cálculo e prévia do valor ---------- */

// devolve o desconto do cupom digitado (0 se estiver vazio ou for inválido)
function obterDesconto() {

    const codigo = cupom.value.trim().toUpperCase();

    if (CUPONS[codigo] === undefined) {

        return 0;
    }

    return CUPONS[codigo];
}

function cupomValido() {

    const codigo = cupom.value.trim().toUpperCase();

    return codigo === "" || CUPONS[codigo] !== undefined;
}

// (filme + sala + soma dos extras) x quantidade, com o desconto do cupom
function calcularSubtotal() {

    const opcaoFilme = filme.options[filme.selectedIndex];

    const precoFilme = Number(opcaoFilme.dataset.preco) || 0;

    const salaSelecionada = obterRadioMarcado("sala");

    let precoSala = 0;

    if (salaSelecionada !== null) {

        precoSala = Number(salaSelecionada.dataset.preco);
    }

    const extras = obterExtras();

    const qtd = Number(quantidade.value) || 0;

    const bruto = (precoFilme + precoSala + extras.soma) * qtd;

    return bruto * (1 - obterDesconto());
}

// mostra o valor enquanto o formulário é preenchido
function atualizarPrevia() {

    let texto = "Valor do pedido: " + formatarMoeda(calcularSubtotal());

    if (obterDesconto() > 0) {

        texto = texto + " (cupom aplicado)";
    }

    previa.textContent = texto;
}


/* ---------- validação ---------- */

function limparErros() {

    mensagens.textContent = "";

    const camposComErro = document.querySelectorAll(".erro");

    camposComErro.forEach(function (campo) {

        campo.classList.remove("erro");
    });
}

function validarPedido() {

    limparErros();

    let valido = true;

    function mostrarErro(campo, mensagem) {

        const paragrafo = document.createElement("p");

        paragrafo.textContent = mensagem;

        mensagens.appendChild(paragrafo);

        campo.classList.add("erro");

        valido = false;
    }

    if (nome.value.trim() === "") {

        mostrarErro(nome, "Informe o nome do cliente.");
    }

    // telefone é opcional, mas se for preenchido precisa ter DDD + número
    const digitosTelefone = telefone.value.replace(/\D/g, "");

    if (telefone.value.trim() !== "" && (digitosTelefone.length < 10 || digitosTelefone.length > 11)) {

        mostrarErro(telefone, "Telefone inválido. Use o DDD e o número, ex.: (85) 99999-9999.");
    }

    if (filme.value === "") {

        mostrarErro(filme, "Selecione um filme.");
    }

    const sala = obterRadioMarcado("sala");

    if (sala === null) {

        const salas = document.querySelectorAll(
            'input[name="sala"]'
        );

        mostrarErro(salas[0], "Selecione o tipo de sala.");

        salas.forEach(function (item) {
            item.classList.add("erro");
        });
    }


    const retirada = obterRadioMarcado("retirada");

    if (retirada === null) {

        const retiradas = document.querySelectorAll(
            'input[name="retirada"]'
        );

        mostrarErro(retiradas[0], "Selecione como retirar o ingresso.");

        retiradas.forEach(function (item) {
            item.classList.add("erro");
        });
    }


    const qtdValida = Number(quantidade.value);

    if (quantidade.value === "" || !Number.isInteger(qtdValida) || qtdValida < 1 || qtdValida > 10) {

        mostrarErro(quantidade, "A quantidade deve ser de 1 a 10.");
    }


    if (dataSessao.value === "") {

        mostrarErro(dataSessao, "Informe a data da sessão.");

    } else if (dataSessao.value < dataDeHoje()) {

        mostrarErro(dataSessao, "A data da sessão não pode ser no passado.");
    }


    if (horario.value === "") {

        mostrarErro(horario, "Informe o horário da sessão.");

    } else if (horario.value < ABERTURA || horario.value > FECHAMENTO) {

        mostrarErro(horario, "O cinema funciona das " + ABERTURA + " às " + FECHAMENTO + ".");

    } else if (dataSessao.value === dataDeHoje() && horario.value <= horaAgora()) {

        mostrarErro(horario, "Esse horário já passou. Escolha uma sessão mais tarde.");
    }


    if (!cupomValido()) {

        mostrarErro(cupom, "Cupom inválido.");
    }

    return valido;
}


/* ---------- lista: ordenar, filtrar, contador e painel ---------- */

function ordenarLista() {

    const cartoes = Array.from(document.querySelectorAll(".card-pedido"));

    const criterio = ordenar.value;

    cartoes.sort(function (a, b) {

        if (criterio === "valor") {

            return Number(b.dataset.subtotal) - Number(a.dataset.subtotal);
        }

        if (criterio === "sessao") {

            return a.dataset.sessao.localeCompare(b.dataset.sessao);
        }

        if (criterio === "nome") {

            return a.dataset.nome.localeCompare(b.dataset.nome, "pt-BR");
        }

        return Number(a.dataset.ordem) - Number(b.dataset.ordem);
    });

    // appendChild move o cartão para o fim da lista, na nova ordem
    cartoes.forEach(function (cartao) {

        listaPedidos.appendChild(cartao);
    });
}

// mostra só os cartões que combinam com a busca por nome e com o filtro de sala
function aplicarFiltros() {

    const termo = busca.value.trim().toLowerCase();

    const salaEscolhida = filtroSala.value;

    const cartoes = document.querySelectorAll(".card-pedido");

    let visiveis = 0;

    cartoes.forEach(function (cartao) {

        const combinaNome = cartao.dataset.nome.includes(termo);

        const combinaSala = salaEscolhida === "" || cartao.dataset.sala === salaEscolhida;

        const mostrar = combinaNome && combinaSala;

        cartao.hidden = !mostrar;

        if (mostrar) {

            visiveis = visiveis + 1;
        }
    });

    semResultado.hidden = !(cartoes.length > 0 && visiveis === 0);
}

// ingressos por sala, filme mais pedido e ticket médio (tudo lido dos cartões)
function atualizarPainel() {

    const cartoes = document.querySelectorAll(".card-pedido");

    const porSala = { "2D": 0, "3D": 0, "VIP": 0 };

    const porFilme = {};

    let total = 0;

    cartoes.forEach(function (cartao) {

        const qtd = Number(cartao.dataset.quantidade);

        porSala[cartao.dataset.sala] = porSala[cartao.dataset.sala] + qtd;

        porFilme[cartao.dataset.filme] = (porFilme[cartao.dataset.filme] || 0) + qtd;

        total = total + Number(cartao.dataset.subtotal);
    });

    painelSalas.textContent =
        "Ingressos por sala: 2D " + porSala["2D"] +
        " | 3D " + porSala["3D"] +
        " | VIP " + porSala["VIP"];

    let maisPedido = "";

    let maiorQuantidade = 0;

    for (const nomeFilme in porFilme) {

        if (porFilme[nomeFilme] > maiorQuantidade) {

            maisPedido = nomeFilme;

            maiorQuantidade = porFilme[nomeFilme];
        }
    }

    if (maisPedido === "") {

        painelFilme.textContent = "Filme mais pedido: -";

        painelTicket.textContent = "Ticket médio por pedido: -";

    } else {

        painelFilme.textContent =
            "Filme mais pedido: " + maisPedido +
            " (" + maiorQuantidade + " ingresso(s))";

        painelTicket.textContent =
            "Ticket médio por pedido: " + formatarMoeda(total / cartoes.length);
    }
}

function atualizarResumo() {

    const cartoes = document.querySelectorAll(".card-pedido");

    let total = 0;

    cartoes.forEach(function (cartao) {

        total = total + Number(cartao.dataset.subtotal);
    });

    contador.textContent =
        cartoes.length + " ingresso(s) registrado(s)";


    totalGeral.textContent =
        "Total geral: " + formatarMoeda(total);

    const mensagemVazia = listaPedidos.querySelector(".mensagem-vazia");

    if (cartoes.length === 0) {

        if (mensagemVazia === null) {

            const paragrafo = document.createElement("p");

            paragrafo.className = "mensagem-vazia";

            paragrafo.textContent = "Nenhum ingresso registrado.";

            listaPedidos.appendChild(paragrafo);
        }

    } else {

        if (mensagemVazia !== null) {

            mensagemVazia.remove();
        }
    }

    ordenarLista();

    aplicarFiltros();

    atualizarPainel();
}


/* ---------- cartão do ingresso ---------- */

function criarCartao(dados) {

    const cartao = document.createElement("article");

    cartao.className = "card-pedido";

    cartao.dataset.subtotal = dados.subtotal.toFixed(2);

    cartao.dataset.ordem = dados.id;

    cartao.dataset.nome = dados.nome.toLowerCase();

    cartao.dataset.filme = dados.filme;

    cartao.dataset.sala = dados.sala;

    cartao.dataset.quantidade = dados.quantidade;

    cartao.dataset.sessao = dados.data + " " + dados.horario;

    if (dados.usado) {

        cartao.classList.add("pedido-pronto");
    }

    const titulo = document.createElement("h3");

    titulo.textContent =
        dados.nome + " — " +
        dados.filme + " (" +
        dados.sala + ")";

    cartao.appendChild(titulo);

    const informacoes = document.createElement("p");

    informacoes.textContent =
        "Qtd: " + dados.quantidade +
        " | Sessão: " + formatarData(dados.data) + " às " + dados.horario +
        " | Retirada: " + dados.retirada;

    cartao.appendChild(informacoes);

    if (dados.telefone !== "") {

        const telefoneCliente = document.createElement("p");

        telefoneCliente.textContent =
            "Telefone: " + dados.telefone;

        cartao.appendChild(telefoneCliente);
    }


    const nivelEmpolgacao = document.createElement("p");

    nivelEmpolgacao.textContent =
        "Empolgação: " + montarEstrelas(dados.empolgacao) +
        " (" + dados.empolgacao + "/5)";

    cartao.appendChild(nivelEmpolgacao);

    if (dados.extras.length > 0) {

        const listaExtras = document.createElement("ul");

        dados.extras.forEach(function (nomeExtra) {

            const item = document.createElement("li");

            item.textContent = nomeExtra;

            listaExtras.appendChild(item);
        });

        cartao.appendChild(listaExtras);
    }

    if (dados.cupom !== "") {

        const cupomAplicado = document.createElement("p");

        cupomAplicado.textContent =
            "Cupom: " + dados.cupom +
            " (-" + Math.round(dados.desconto * 100) + "%)";

        cartao.appendChild(cupomAplicado);
    }

    if (dados.observacoes !== "") {

        const observacao = document.createElement("p");

        observacao.textContent =
            "Obs.: " + dados.observacoes;

        cartao.appendChild(observacao);
    }


    const paragrafoSubtotal = document.createElement("p");

    paragrafoSubtotal.className = "subtotal";

    paragrafoSubtotal.textContent =
        "Subtotal: " + formatarMoeda(dados.subtotal);

    cartao.appendChild(paragrafoSubtotal);


    const acoes = document.createElement("div");

    acoes.className = "acoes";

    const btnPronto = document.createElement("button");

    btnPronto.type = "button";

    btnPronto.className = "btn-pronto";

    if (dados.usado) {

        btnPronto.textContent = "Desmarcar uso";

    } else {

        btnPronto.textContent = "Marcar como usado";
    }

    btnPronto.addEventListener("click", function () {

        cartao.classList.toggle("pedido-pronto");

        dados.usado = cartao.classList.contains("pedido-pronto");

        if (dados.usado) {

            btnPronto.textContent = "Desmarcar uso";

        } else {

            btnPronto.textContent = "Marcar como usado";
        }

        salvarPedidos();
    });

    acoes.appendChild(btnPronto);

    const btnEditar = document.createElement("button");

    btnEditar.type = "button";

    btnEditar.className = "btn-editar";

    btnEditar.textContent = "Editar";

    btnEditar.addEventListener("click", function () {

        iniciarEdicao(dados);
    });

    acoes.appendChild(btnEditar);

    const btnRemover = document.createElement("button");

    btnRemover.type = "button";

    btnRemover.className = "btn-remover";

    btnRemover.textContent = "Remover";

    btnRemover.addEventListener("click", function () {

        abrirModal(dados);
    });

    acoes.appendChild(btnRemover);

    cartao.appendChild(acoes);

    return cartao;
}

function buscarCartao(id) {

    return listaPedidos.querySelector('.card-pedido[data-ordem="' + id + '"]');
}


/* ---------- edição ---------- */

function entrarModoEdicao() {

    btnAdicionar.textContent = "Salvar alterações";

    tituloForm.textContent = "Editando ingresso";
}

function sairModoEdicao() {

    idEmEdicao = null;

    btnAdicionar.textContent = "Adicionar ingresso";

    tituloForm.textContent = "Novo ingresso";
}

// devolve os dados do cartão para o formulário
function iniciarEdicao(dados) {

    limparErros();

    idEmEdicao = dados.id;

    nome.value = dados.nome;

    telefone.value = dados.telefone;

    filme.value = dados.filme;

    marcarRadio("sala", dados.sala);

    quantidade.value = dados.quantidade;

    const checkboxes = document.querySelectorAll('input[name="extra"]');

    checkboxes.forEach(function (item) {

        item.checked = dados.extras.includes(item.value);
    });

    empolgacao.value = dados.empolgacao;

    valorEmpolgacao.textContent = dados.empolgacao;

    marcarRadio("retirada", dados.retirada);

    dataSessao.value = dados.data;

    horario.value = dados.horario;

    cupom.value = dados.cupom;

    observacoes.value = dados.observacoes;

    entrarModoEdicao();

    atualizarPrevia();

    nome.focus();
}


/* ---------- persistência ---------- */

function salvarPedidos() {

    salvarArmazenamento(CHAVE_PEDIDOS, JSON.stringify(pedidos));
}

function carregarPedidos() {

    const texto = lerArmazenamento(CHAVE_PEDIDOS);

    if (texto === null) {

        return;
    }

    try {

        const lista = JSON.parse(texto);

        if (!Array.isArray(lista)) {

            return;
        }

        lista.forEach(function (dados) {

            const cartao = criarCartao(dados);

            pedidos.push(dados);

            proximoId = Math.max(proximoId, dados.id + 1);

            listaPedidos.appendChild(cartao);
        });

    } catch (erro) {

        // dados salvos com problema: o sistema começa com a lista como estiver
    }
}


/* ---------- modal de confirmação ---------- */

function abrirModal(dados) {

    pedidoParaRemover = dados;

    modalTexto.textContent =
        "Remover o ingresso de " + dados.nome +
        " para " + dados.filme + "? Essa ação não pode ser desfeita.";

    modal.hidden = false;

    btnModalCancelar.focus();
}

function fecharModal() {

    modal.hidden = true;

    pedidoParaRemover = null;
}

function removerPedido(dados) {

    const cartao = buscarCartao(dados.id);

    if (cartao !== null) {

        cartao.remove();
    }

    pedidos = pedidos.filter(function (pedido) {

        return pedido.id !== dados.id;
    });

    // se o ingresso removido estava aberto para edição, limpa o formulário
    if (idEmEdicao === dados.id) {

        formulario.reset();
    }

    salvarPedidos();

    atualizarResumo();
}

btnModalConfirmar.addEventListener("click", function () {

    if (pedidoParaRemover !== null) {

        removerPedido(pedidoParaRemover);
    }

    fecharModal();
});

btnModalCancelar.addEventListener("click", fecharModal);

// clicar fora da caixa fecha o modal
modal.addEventListener("click", function (event) {

    if (event.target === modal) {

        fecharModal();
    }
});

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && !modal.hidden) {

        fecharModal();
    }
});


/* ---------- tema claro / escuro ---------- */

function aplicarTema(tema) {

    document.body.classList.toggle("tema-claro", tema === "claro");

    if (tema === "claro") {

        btnTema.textContent = "Mudar para tema escuro";

    } else {

        btnTema.textContent = "Mudar para tema claro";
    }
}

btnTema.addEventListener("click", function () {

    let novoTema = "claro";

    if (document.body.classList.contains("tema-claro")) {

        novoTema = "escuro";
    }

    aplicarTema(novoTema);

    salvarArmazenamento(CHAVE_TEMA, novoTema);
});


/* ---------- eventos do formulário ---------- */

empolgacao.addEventListener("input", function () {
    valorEmpolgacao.textContent = empolgacao.value;
});

formulario.addEventListener("input", atualizarPrevia);

formulario.addEventListener("change", atualizarPrevia);

btnAdicionar.addEventListener("click", function (event) {

    event.preventDefault();


    if (!validarPedido()) {

        return;
    }


    const salaSelecionada = obterRadioMarcado("sala");

    const retiradaSelecionada = obterRadioMarcado("retirada");

    const extras = obterExtras();

    const descontoCupom = obterDesconto();

    const dadosPedido = {

        id: proximoId,

        nome: nome.value.trim(),

        telefone: telefone.value.trim(),

        filme: filme.value,

        sala: salaSelecionada.value,

        quantidade: Number(quantidade.value),

        extras: extras.nomes,

        retirada: retiradaSelecionada.value,

        data: dataSessao.value,

        horario: horario.value,

        empolgacao: Number(empolgacao.value),

        cupom: descontoCupom > 0 ? cupom.value.trim().toUpperCase() : "",

        desconto: descontoCupom,

        observacoes: observacoes.value.trim(),

        subtotal: calcularSubtotal(),

        usado: false
    };


    if (idEmEdicao === null) {

        proximoId = proximoId + 1;

        pedidos.push(dadosPedido);

        listaPedidos.appendChild(criarCartao(dadosPedido));

    } else {

        // mantém o id e o estado "usado" do ingresso que está sendo editado
        const posicao = pedidos.findIndex(function (pedido) {

            return pedido.id === idEmEdicao;
        });

        dadosPedido.id = idEmEdicao;

        dadosPedido.usado = pedidos[posicao].usado;

        pedidos[posicao] = dadosPedido;

        listaPedidos.replaceChild(
            criarCartao(dadosPedido),
            buscarCartao(idEmEdicao)
        );
    }

    salvarPedidos();

    atualizarResumo();

    formulario.reset();

    valorEmpolgacao.textContent = empolgacao.value;

    limparErros();

    nome.focus();

});

formulario.addEventListener("reset", function () {

    limparErros();

    sairModoEdicao();

    valorEmpolgacao.textContent = "0";

    previa.textContent = "Valor do pedido: " + formatarMoeda(0);
});

busca.addEventListener("input", aplicarFiltros);

filtroSala.addEventListener("change", aplicarFiltros);

ordenar.addEventListener("change", ordenarLista);


/* ---------- início da página ---------- */

// o campo de data não aceita dias anteriores a hoje
dataSessao.min = dataDeHoje();

aplicarTema(lerArmazenamento(CHAVE_TEMA) === "claro" ? "claro" : "escuro");

carregarPedidos();

atualizarPrevia();

atualizarResumo();
