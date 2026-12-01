document.documentElement.classList.add("js");

function moeda(valor) {
    return "R$ " + valor.toFixed(2).replace(".", ",");
}

function lerCarrinho() {
    try { return JSON.parse(localStorage.getItem("zm_carrinho")) || []; }
    catch (erro) { return []; }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem("zm_carrinho", JSON.stringify(carrinho));
    atualizarContador();
}


function atualizarContador() {
    var total = lerCarrinho().reduce(function (soma, item) { return soma + item.qtd; }, 0);
    var link = document.querySelector('nav a[href="carrinho.html"]');
    var bolinha = document.getElementById("contador-carrinho");
    if (!link) return;
    if (!bolinha) {                                 
        bolinha = document.createElement("span");
        bolinha.id = "contador-carrinho";
        link.appendChild(bolinha);
    }
    bolinha.textContent = total;
    bolinha.style.display = total > 0 ? "inline" : "none";
}

function mostrarAviso(mensagem) {
    var aviso = document.getElementById("aviso");
    if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "aviso";
        document.body.appendChild(aviso);
    }
    aviso.textContent = mensagem;
    aviso.classList.add("mostrar");
    clearTimeout(aviso.temporizador);
    aviso.temporizador = setTimeout(function () { aviso.classList.remove("mostrar"); }, 2000);
}


(function () {
    var arquivo = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("nav a").forEach(function (link) {
        if (link.getAttribute("href") === arquivo) link.classList.add("ativo");
    });
})();

(function () {
    var itens = document.querySelectorAll(".card, .sobre, .faixa, .banner, .caixa-carrinho");
    itens.forEach(function (el) { el.classList.add("revelar"); });
    if (!("IntersectionObserver" in window)) {
        itens.forEach(function (el) { el.classList.add("visivel"); });
        return;
    }
    var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add("visivel"); observador.unobserve(e.target); }
        });
    }, { threshold: 0.12 });
    itens.forEach(function (el) { observador.observe(el); });
})();


(function () {
    var botao = document.createElement("button");
    botao.id = "topo";
    botao.textContent = "↑";
    botao.setAttribute("aria-label", "Voltar ao topo");
    document.body.appendChild(botao);
    botao.onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
    window.addEventListener("scroll", function () {
        botao.classList.toggle("mostrar", window.scrollY > 400);
    });
})();

document.querySelectorAll(".filtro").forEach(function (botao) {
    botao.addEventListener("click", function () {
        var escolhido = botao.dataset.filtro;
        document.querySelectorAll(".filtro").forEach(function (b) { b.classList.remove("ativo"); });
        botao.classList.add("ativo");
        document.querySelectorAll("[data-categoria]").forEach(function (card) {
            card.style.display = (escolhido === "todos" || card.dataset.categoria === escolhido) ? "" : "none";
        });
    });
});

document.querySelectorAll(".add-carrinho").forEach(function (botao) {
    botao.addEventListener("click", function () {
        var card = botao.closest("[data-nome]");
        var nome = card.dataset.nome, preco = Number(card.dataset.preco);
        var carrinho = lerCarrinho();
        var existente = carrinho.find(function (i) { return i.nome === nome; });
        if (existente) existente.qtd++; else carrinho.push({ nome: nome, preco: preco, qtd: 1 });
        salvarCarrinho(carrinho);
        mostrarAviso(nome + " adicionado ao carrinho ✔");
    });
});

var quantidade = 1;  

function calcularTotal() {
    var preco = Number(document.getElementById("produto").value);
    document.getElementById("total").innerHTML = moeda(preco * quantidade);
}

function mais() {
    quantidade = quantidade + 1;
    document.getElementById("quantidade").innerHTML = quantidade;
    calcularTotal();
}

function menos() {
    if (quantidade > 1) {
        quantidade = quantidade - 1;
        document.getElementById("quantidade").innerHTML = quantidade;
        calcularTotal();
    }
}


function desenharCarrinho() {
    var area = document.getElementById("lista-carrinho");
    if (!area) return;                           
    var carrinho = lerCarrinho();
    if (carrinho.length === 0) {
        area.innerHTML = '<p class="observacao">Seu carrinho está vazio. Adicione produtos na página de produtos.</p>';
        document.getElementById("total-carrinho").textContent = moeda(0);
        return;
    }
    var total = 0;
    area.innerHTML = "";
    carrinho.forEach(function (item, i) {
        total += item.preco * item.qtd;
        var linha = document.createElement("div");
        linha.className = "item-carrinho";
        linha.innerHTML = "<span><strong>" + item.nome + "</strong><br>" + moeda(item.preco) + " cada</span>" +
            '<span class="controle-quantidade"><button type="button" data-acao="menos">-</button><span>' + item.qtd +
            '</span><button type="button" data-acao="mais">+</button></span>' +
            '<button type="button" class="remover" data-acao="remover">Remover</button>';
        linha.addEventListener("click", function (e) {   
            var acao = e.target.dataset.acao;
            if (!acao) return;
            if (acao === "mais") carrinho[i].qtd++;
            if (acao === "menos" && carrinho[i].qtd > 1) carrinho[i].qtd--;
            if (acao === "remover") carrinho.splice(i, 1);
            salvarCarrinho(carrinho);
            desenharCarrinho();
        });
        area.appendChild(linha);
    });
    document.getElementById("total-carrinho").textContent = moeda(total);
}


var botaoLimpar = document.getElementById("limpar-carrinho");
if (botaoLimpar) botaoLimpar.onclick = function () { salvarCarrinho([]); desenharCarrinho(); mostrarAviso("Carrinho esvaziado"); };
var botaoFinalizar = document.getElementById("finalizar-carrinho");
if (botaoFinalizar) botaoFinalizar.onclick = function () {
    if (lerCarrinho().length === 0) { mostrarAviso("Seu carrinho está vazio"); return; }
    salvarCarrinho([]); desenharCarrinho(); mostrarAviso("Pedido simulado enviado! 🎉");
};


(function () {
    var fotos = document.querySelectorAll(".avatar img");
    if (fotos.length === 0) return;
    var caixa = document.createElement("div");
    caixa.id = "lightbox";
    caixa.innerHTML = "<img alt='Foto ampliada'>";
    document.body.appendChild(caixa);
    fotos.forEach(function (foto) {
        foto.addEventListener("click", function () {
            caixa.querySelector("img").src = foto.src;
            caixa.classList.add("mostrar");
        });
    });
    caixa.onclick = function () { caixa.classList.remove("mostrar"); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") caixa.classList.remove("mostrar"); });
})();


atualizarContador(); 
desenharCarrinho();  
