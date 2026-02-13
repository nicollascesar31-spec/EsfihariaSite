// ============================================================
//
//   ESFIHARIA DOS CROODS - SCRIPT PRINCIPAL
//   Sistema de Pedidos Online
//
// ============================================================


// ============================================================
// CATALOGO DE PRODUTOS
// ============================================================

var produtos = {
    doces: [
        { id: 1,  nome: 'Leite Ninho',         preco: 5.00, imagem: 'imagens/leite-ninho.jpg' },
        { id: 2,  nome: 'Chocolate',            preco: 5.00, imagem: 'imagens/chocolate.jpg' },
        { id: 3,  nome: 'Romeu e Julieta',      preco: 5.00, imagem: 'imagens/romeu-julieta.jpg' },
        { id: 4,  nome: 'Choconinho',           preco: 5.00, imagem: 'imagens/choconinho.jpg' },
        { id: 5,  nome: 'Banana',               preco: 5.00, imagem: 'imagens/banana.jpg' },
        { id: 6,  nome: 'Beijinho',             preco: 5.00, imagem: 'imagens/beijinho.jpg' },
        { id: 7,  nome: 'Doce de Leite',        preco: 5.00, imagem: 'imagens/doce-leite.jpg' },
        { id: 8,  nome: 'Ovomaltine',           preco: 5.00, imagem: 'imagens/ovomaltine.jpg' },
        { id: 9,  nome: 'Chocolate e Morango',  preco: 5.00, imagem: 'imagens/choco-morango.jpg' },
        { id: 10, nome: "M&M's",                preco: 5.00, imagem: 'imagens/mms.jpg' }
    ],
    salgadas: [
        { id: 11, nome: 'Frango',             preco: 4.00, imagem: 'imagens/frango.jpg' },
        { id: 12, nome: 'Carne',              preco: 4.00, imagem: 'imagens/carne.jpg' },
        { id: 13, nome: 'Queijo',             preco: 4.00, imagem: 'imagens/queijo.jpg' },
        { id: 14, nome: 'Calabresa',          preco: 4.00, imagem: 'imagens/calabresa.jpg' },
        { id: 15, nome: 'Brocolis c/ Queijo', preco: 4.00, imagem: 'imagens/brocolis.jpg' },
        { id: 16, nome: '3 Queijos',          preco: 4.00, imagem: 'imagens/3queijos.jpg' },
        { id: 17, nome: 'Atum',               preco: 4.00, imagem: 'imagens/atum.jpg' },
        { id: 18, nome: 'Bauru',              preco: 4.00, imagem: 'imagens/bauru.jpg' },
        { id: 19, nome: 'Carne Seca',         preco: 4.00, imagem: 'imagens/carne-seca.jpg' }
    ]
};


// ============================================================
// CONFIGURACOES
// ============================================================

var CONFIG = {
    PIX_CHAVE: '+5513981451325',
    PIX_NOME: 'ESFIHARIA DOS CROODS',
    PIX_CIDADE: 'GUARUJÁ',
    DESCONTO_PIX: 0,
    TIMER_SEGUNDOS: 900,
    WHATSAPP: '5513981451325',
    TOAST_DURACAO: 3500
};


// ============================================================
// ESTADO
// ============================================================

var carrinho = [];
var pedidoNumero = parseInt(localStorage.getItem('ultimoPedido') || '0');
var pedidoTemporario = null;
var timerInterval = null;
var tempoRestante = CONFIG.TIMER_SEGUNDOS;
var tipoEntregaSelecionado = '';
var metodoPagamentoSelecionado = '';


// ============================================================
// INICIALIZACAO
// ============================================================

function inicializarApp() {
    renderizarProdutos();
    atualizarCarrinho();
    inicializarMascaraTelefone();
    inicializarContadorObs();
    atualizarContadorNav();
}

// Garantir que o DOM esta pronto
document.addEventListener('DOMContentLoaded', function() {
    inicializarApp();
    recuperarCarrinhoBackup();
});


// ============================================================
// RENDERIZAR PRODUTOS
// ============================================================

function renderizarProdutos() {
    var menuDoce = document.getElementById('menuDoce');
    var menuSalgado = document.getElementById('menuSalgado');

    if (!menuDoce || !menuSalgado) {
        // Tentar novamente em 100ms se os elementos ainda nao existirem
        setTimeout(renderizarProdutos, 100);
        return;
    }

    // Doces
    var htmlDoce = '';
    for (var i = 0; i < produtos.doces.length; i++) {
        htmlDoce += criarCardProduto(produtos.doces[i], false);
    }
    menuDoce.innerHTML = htmlDoce;

    // Salgadas
    var htmlSalgado = '';
    for (var j = 0; j < produtos.salgadas.length; j++) {
        htmlSalgado += criarCardProduto(produtos.salgadas[j], true);
    }
    menuSalgado.innerHTML = htmlSalgado;
}

function criarCardProduto(produto, isSalgado) {
    var placeholderColor = isSalgado ? '%23c9753d' : '%23d4a574';
    var placeholderText = encodeURIComponent(produto.nome);
    var placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E" +
        "%3Crect fill='" + placeholderColor + "' width='300' height='200' rx='12'/%3E" +
        "%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='16' fill='white'%3E" +
        placeholderText + "%3C/text%3E%3C/svg%3E";

    var extrasHTML = '';
    if (isSalgado) {
        extrasHTML =
            '<div class="extras-section">' +
                '<div class="extras-title">Turbine! (+R$ 0,50 cada)</div>' +
                '<div class="extras-grid">' +
                    '<div class="extra-card" id="extra-catupiry-' + produto.id + '" onclick="toggleExtra(' + produto.id + ', \'catupiry\')">' +
                        '<div class="extra-nome">Catupiry</div>' +
                        '<div class="extra-preco">+R$ 0,50</div>' +
                    '</div>' +
                    '<div class="extra-card" id="extra-cheddar-' + produto.id + '" onclick="toggleExtra(' + produto.id + ', \'cheddar\')">' +
                        '<div class="extra-nome">Cheddar</div>' +
                        '<div class="extra-preco">+R$ 0,50</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    return '<div class="product-card" id="product-' + produto.id + '">' +
        '<img src="' + produto.imagem + '" alt="' + produto.nome + '" class="product-image" ' +
            'onerror="this.src=\'' + placeholder + '\'" loading="lazy">' +
        '<h3 class="product-name">' + produto.nome + '</h3>' +
        '<p class="product-price">R$ ' + produto.preco.toFixed(2) + '</p>' +
        extrasHTML +
        '<div class="quantity-section">' +
            '<button class="quantity-btn" onclick="alterarQuantidade(' + produto.id + ', -1)">-</button>' +
            '<span class="quantity-display" id="qty-' + produto.id + '">1</span>' +
            '<button class="quantity-btn" onclick="alterarQuantidade(' + produto.id + ', 1)">+</button>' +
        '</div>' +
        '<button class="btn-add-cart" onclick="adicionarAoCarrinho(' + produto.id + ', ' + isSalgado + ')">Adicionar ao Carrinho</button>' +
    '</div>';
}


// ============================================================
// EXTRAS (CATUPIRY / CHEDDAR)
// ============================================================

function toggleExtra(produtoId, tipo) {
    var card = document.getElementById('extra-' + tipo + '-' + produtoId);
    if (!card) return;
    card.classList.toggle('selecionado');
}

function getExtrasSelecionados(produtoId) {
    var extras = [];
    var precoExtra = 0;

    var catupiry = document.getElementById('extra-catupiry-' + produtoId);
    var cheddar = document.getElementById('extra-cheddar-' + produtoId);

    if (catupiry && catupiry.classList.contains('selecionado')) {
        extras.push('Catupiry');
        precoExtra += 0.50;
    }

    if (cheddar && cheddar.classList.contains('selecionado')) {
        extras.push('Cheddar');
        precoExtra += 0.50;
    }

    return { extras: extras, precoExtra: precoExtra };
}

function limparExtras(produtoId) {
    var catupiry = document.getElementById('extra-catupiry-' + produtoId);
    var cheddar = document.getElementById('extra-cheddar-' + produtoId);
    if (catupiry) catupiry.classList.remove('selecionado');
    if (cheddar) cheddar.classList.remove('selecionado');
}


// ============================================================
// QUANTIDADE
// ============================================================

function alterarQuantidade(produtoId, delta) {
    var el = document.getElementById('qty-' + produtoId);
    if (!el) return;
    var qty = parseInt(el.textContent) || 1;
    qty = Math.max(1, Math.min(50, qty + delta));
    el.textContent = qty;
}


// ============================================================
// CARRINHO
// ============================================================

function encontrarProduto(produtoId) {
    var todos = produtos.doces.concat(produtos.salgadas);
    for (var i = 0; i < todos.length; i++) {
        if (todos[i].id === produtoId) return todos[i];
    }
    return null;
}

function adicionarAoCarrinho(produtoId, isSalgado) {
    var produto = encontrarProduto(produtoId);
    if (!produto) return;

    var qtyEl = document.getElementById('qty-' + produtoId);
    var quantidade = parseInt(qtyEl ? qtyEl.textContent : '1') || 1;

    var extras = [];
    var precoExtra = 0;

    if (isSalgado) {
        var resultado = getExtrasSelecionados(produtoId);
        extras = resultado.extras;
        precoExtra = resultado.precoExtra;
    }

    var precoUnitario = produto.preco + precoExtra;
    var precoTotal = precoUnitario * quantidade;

    var item = {
        id: Date.now() + Math.random(),
        produtoId: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        quantidade: quantidade,
        extras: extras,
        precoExtra: precoExtra,
        precoUnitario: precoUnitario,
        precoTotal: precoTotal
    };

    carrinho.push(item);
    atualizarCarrinho();

    // Reset
    if (qtyEl) qtyEl.textContent = '1';
    if (isSalgado) limparExtras(produtoId);

    // Feedback
    var extrasTexto = extras.length > 0 ? ' com ' + extras.join(' e ') : '';
    mostrarToast('success', quantidade + 'x ' + produto.nome + extrasTexto + ' adicionado!');

    // Animar carrinho flutuante
    var cartFloat = document.getElementById('cartFloat');
    if (cartFloat) {
        cartFloat.style.transform = 'scale(1.3)';
        setTimeout(function() { cartFloat.style.transform = 'scale(1)'; }, 300);
    }

    atualizarContadorNav();
}

function removerDoCarrinho(itemId) {
    var novo = [];
    var removido = null;
    for (var i = 0; i < carrinho.length; i++) {
        if (carrinho[i].id === itemId) {
            removido = carrinho[i];
        } else {
            novo.push(carrinho[i]);
        }
    }
    carrinho = novo;
    atualizarCarrinho();
    atualizarContadorNav();

    if (removido) {
        mostrarToast('warning', removido.nome + ' removido.');
    }

    if (carrinho.length === 0) {
        var cartSection = document.getElementById('cartSection');
        if (cartSection) cartSection.style.display = 'none';
        var checkoutSection = document.getElementById('checkoutSection');
        if (checkoutSection) checkoutSection.style.display = 'none';
    }
}

function alterarQuantidadeCarrinho(itemId, delta) {
    for (var i = 0; i < carrinho.length; i++) {
        if (carrinho[i].id === itemId) {
            carrinho[i].quantidade = Math.max(1, Math.min(50, carrinho[i].quantidade + delta));
            carrinho[i].precoTotal = carrinho[i].precoUnitario * carrinho[i].quantidade;
            break;
        }
    }
    atualizarCarrinho();
    atualizarContadorNav();
}


// ============================================================
// ATUALIZAR CARRINHO (RENDER)
// ============================================================

function atualizarCarrinho() {
    var cartCount = document.getElementById('cartCount');
    var cartItems = document.getElementById('cartItems');
    var totalPrice = document.getElementById('totalPrice');
    var cartSummary = document.getElementById('cartSummary');

    var totalItens = 0;
    var totalValor = 0;

    for (var i = 0; i < carrinho.length; i++) {
        totalItens += carrinho[i].quantidade;
        totalValor += carrinho[i].precoTotal;
    }

    if (cartCount) cartCount.textContent = totalItens;

    if (!cartItems) return;

    if (carrinho.length === 0) {
        cartItems.innerHTML = '<div class="cart-empty">Seu carrinho esta vazio. Adicione esfihas!</div>';
        if (totalPrice) totalPrice.textContent = 'R$ 0,00';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }

    var html = '';
    for (var j = 0; j < carrinho.length; j++) {
        var item = carrinho[j];
        var extrasText = item.extras.length > 0 ? ' + ' + item.extras.join(' + ') : '';

        html += '<div class="cart-item">' +
            '<div class="cart-item-header">' +
                '<span class="cart-item-name">' + item.nome + '</span>' +
                '<button class="cart-item-remove" onclick="removerDoCarrinho(' + item.id + ')">Remover</button>' +
            '</div>' +
            '<div class="cart-item-details">R$ ' + item.precoUnitario.toFixed(2) + ' cada' + extrasText + '</div>' +
            '<div class="cart-item-footer">' +
                '<div class="cart-item-qty-controls">' +
                    '<button class="cart-qty-btn" onclick="alterarQuantidadeCarrinho(' + item.id + ', -1)">-</button>' +
                    '<span class="cart-qty-display">' + item.quantidade + '</span>' +
                    '<button class="cart-qty-btn" onclick="alterarQuantidadeCarrinho(' + item.id + ', 1)">+</button>' +
                '</div>' +
                '<span class="cart-item-price">R$ ' + item.precoTotal.toFixed(2) + '</span>' +
            '</div>' +
        '</div>';
    }
    cartItems.innerHTML = html;

    if (totalPrice) totalPrice.textContent = 'R$ ' + totalValor.toFixed(2);

    if (cartSummary) {
        cartSummary.style.display = 'block';
        var cartSubtotal = document.getElementById('cartSubtotal');
        var cartPixPrice = document.getElementById('cartPixPrice');
        if (cartSubtotal) cartSubtotal.textContent = 'R$ ' + totalValor.toFixed(2);
        if (cartPixPrice) cartPixPrice.textContent = 'R$ ' + (totalValor * (1 - CONFIG.DESCONTO_PIX)).toFixed(2);
    }

    atualizarEconomiaPix();
}


// ============================================================
// TOGGLE CARRINHO
// ============================================================

function toggleCart() {
    var cartSection = document.getElementById('cartSection');
    if (!cartSection) return;

    if (carrinho.length === 0) {
        mostrarToast('info', 'Seu carrinho esta vazio!');
        return;
    }

    if (cartSection.style.display === 'none' || !cartSection.style.display || cartSection.style.display === '') {
        cartSection.style.display = 'block';
        setTimeout(function() {
            cartSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    } else {
        cartSection.style.display = 'none';
    }
}

function continuarComprando() {
    var cartSection = document.getElementById('cartSection');
    if (cartSection) cartSection.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ============================================================
// CONTADOR NAV
// ============================================================

function atualizarContadorNav() {
    var el = document.getElementById('countCarrinho');
    if (el) {
        var total = 0;
        for (var i = 0; i < carrinho.length; i++) {
            total += carrinho[i].quantidade;
        }
        el.textContent = total;
    }
}


// ============================================================
// CHECKOUT
// ============================================================

function showCheckout() {
    if (carrinho.length === 0) {
        mostrarToast('warning', 'Carrinho vazio!');
        return;
    }

    renderizarResumoCheckout();
    renderizarResumoFinal();
    atualizarEconomiaPix();

    var checkoutSection = document.getElementById('checkoutSection');
    if (checkoutSection) {
        checkoutSection.style.display = 'block';
        setTimeout(function() {
            checkoutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }
}

function voltarParaCarrinho() {
    var checkoutSection = document.getElementById('checkoutSection');
    if (checkoutSection) checkoutSection.style.display = 'none';

    var cartSection = document.getElementById('cartSection');
    if (cartSection) {
        cartSection.style.display = 'block';
        cartSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function renderizarResumoCheckout() {
    var el = document.getElementById('checkoutResumo');
    if (!el || carrinho.length === 0) return;

    var html = '<div class="checkout-resumo-title">Seus itens:</div>';
    for (var i = 0; i < carrinho.length; i++) {
        var item = carrinho[i];
        var extrasText = item.extras.length > 0 ? ' <span class="resumo-extras">+ ' + item.extras.join(' + ') + '</span>' : '';
        html += '<div class="checkout-resumo-item">' +
            '<span class="resumo-qty">' + item.quantidade + 'x</span>' +
            '<span class="resumo-nome">' + item.nome + extrasText + '</span>' +
            '<span class="resumo-preco">R$ ' + item.precoTotal.toFixed(2) + '</span>' +
        '</div>';
    }
    el.innerHTML = html;
}

function renderizarResumoFinal() {
    var finalItems = document.getElementById('finalSummaryItems');
    var finalTotal = document.getElementById('finalTotalDisplay');
    if (!finalItems || !finalTotal) return;

    var total = 0;
    var html = '';
    for (var i = 0; i < carrinho.length; i++) {
        var item = carrinho[i];
        total += item.precoTotal;
        var extrasText = item.extras.length > 0 ? ' + ' + item.extras.join(' + ') : '';
        html += '<div class="final-summary-item">' +
            '<span>' + item.quantidade + 'x ' + item.nome + extrasText + '</span>' +
            '<span>R$ ' + item.precoTotal.toFixed(2) + '</span>' +
        '</div>';
    }
    finalItems.innerHTML = html;
    finalTotal.textContent = 'R$ ' + total.toFixed(2);
}

function atualizarEconomiaPix() {
    var el = document.getElementById('pixSavingsDisplay');
    if (!el) return;
    
    // Se não há desconto PIX, ocultar o elemento
    if (CONFIG.DESCONTO_PIX <= 0) {
        el.style.display = 'none';
        return;
    }
    
    var total = 0;
    for (var i = 0; i < carrinho.length; i++) {
        total += carrinho[i].precoTotal;
    }
    var economia = total * CONFIG.DESCONTO_PIX;
    if (economia > 0) {
        el.textContent = 'Voce economiza: R$ ' + economia.toFixed(2);
        el.style.display = 'block';
    } else {
        el.style.display = 'none';
    }
}


// ============================================================
// SELECAO DE ENTREGA
// ============================================================

function selecionarEntrega(tipo) {
    tipoEntregaSelecionado = tipo;

    var optRetirada = document.getElementById('optRetirada');
    var optEntrega = document.getElementById('optEntrega');

    if (optRetirada) optRetirada.classList.remove('selected');
    if (optEntrega) optEntrega.classList.remove('selected');

    if (tipo === 'retirada' && optRetirada) optRetirada.classList.add('selected');
    if (tipo === 'entrega' && optEntrega) optEntrega.classList.add('selected');

    var addressGroup = document.getElementById('addressGroup');
    var addressField = document.getElementById('customerAddress');

    if (tipo === 'entrega') {
        if (addressGroup) addressGroup.classList.add('show');
        if (addressField) addressField.required = true;
    } else {
        if (addressGroup) addressGroup.classList.remove('show');
        if (addressField) {
            addressField.required = false;
            addressField.value = '';
        }
    }

    // Limpar erro
    var err = document.getElementById('errorDelivery');
    if (err) err.style.display = 'none';
}


// ============================================================
// SELECAO DE PAGAMENTO
// ============================================================

function selecionarPagamento(metodo) {
    metodoPagamentoSelecionado = metodo;

    var optPix = document.getElementById('optPagPix');
    var optRet = document.getElementById('optPagRetirada');

    if (optPix) optPix.classList.remove('selected');
    if (optRet) optRet.classList.remove('selected');

    if (metodo === 'pix' && optPix) optPix.classList.add('selected');
    if (metodo === 'retirada' && optRet) optRet.classList.add('selected');

    // Atualizar total
    var finalTotal = document.getElementById('finalTotalDisplay');
    if (finalTotal) {
        var total = 0;
        for (var i = 0; i < carrinho.length; i++) {
            total += carrinho[i].precoTotal;
        }
        if (metodo === 'pix') {
            var comDesc = total * (1 - CONFIG.DESCONTO_PIX);
            finalTotal.textContent = 'R$ ' + comDesc.toFixed(2) + ' (PIX)';
            finalTotal.style.color = '#00B8A9';
        } else {
            finalTotal.textContent = 'R$ ' + total.toFixed(2);
            finalTotal.style.color = '';
        }
    }

    // Limpar erro
    var err = document.getElementById('errorPayment');
    if (err) err.style.display = 'none';
}


// ============================================================
// MASCARA DE TELEFONE
// ============================================================

function inicializarMascaraTelefone() {
    var input = document.getElementById('customerPhone');
    if (!input) return;

    input.addEventListener('input', function(e) {
        var v = e.target.value.replace(/\D/g, '');
        if (v.length > 11) v = v.slice(0, 11);

        if (v.length > 6) {
            v = '(' + v.slice(0, 2) + ') ' + v.slice(2, 7) + '-' + v.slice(7);
        } else if (v.length > 2) {
            v = '(' + v.slice(0, 2) + ') ' + v.slice(2);
        } else if (v.length > 0) {
            v = '(' + v;
        }
        e.target.value = v;
    });
}


// ============================================================
// CONTADOR OBSERVACOES
// ============================================================

function inicializarContadorObs() {
    var textarea = document.getElementById('customerObs');
    var counter = document.getElementById('obsCharCount');
    if (textarea && counter) {
        textarea.addEventListener('input', function() {
            counter.textContent = textarea.value.length;
        });
    }
}


// ============================================================
// VALIDACAO
// ============================================================

function validarFormulario() {
    var valido = true;

    // Esconder erros
    var erros = document.querySelectorAll('.form-error');
    for (var i = 0; i < erros.length; i++) {
        erros[i].style.display = 'none';
    }

    // Nome
    var nome = document.getElementById('customerName');
    if (!nome || !nome.value.trim() || nome.value.trim().length < 3) {
        mostrarErro('errorName');
        if (valido && nome) nome.focus();
        valido = false;
    }

    // Telefone
    var telefone = document.getElementById('customerPhone');
    if (telefone) {
        var telLimpo = telefone.value.replace(/\D/g, '');
        if (telLimpo.length < 10) {
            mostrarErro('errorPhone');
            if (valido) { telefone.focus(); }
            valido = false;
        }
    }

    // Entrega
    if (!tipoEntregaSelecionado) {
        mostrarErro('errorDelivery');
        valido = false;
    }

    // Endereco
    if (tipoEntregaSelecionado === 'entrega') {
        var endereco = document.getElementById('customerAddress');
        if (!endereco || !endereco.value.trim() || endereco.value.trim().length < 10) {
            mostrarErro('errorAddress');
            if (valido && endereco) endereco.focus();
            valido = false;
        }
    }

    // Pagamento
    if (!metodoPagamentoSelecionado) {
        mostrarErro('errorPayment');
        valido = false;
    }

    return valido;
}

function mostrarErro(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = 'block';
}


// ============================================================
// PROCESSAR CHECKOUT
// ============================================================

function processarCheckout() {
    if (carrinho.length === 0) {
        mostrarToast('warning', 'Carrinho vazio!');
        return;
    }

    if (!validarFormulario()) {
        mostrarToast('danger', 'Preencha todos os campos obrigatorios!');
        return;
    }

    var nome = document.getElementById('customerName').value.trim();
    var telefone = document.getElementById('customerPhone').value.trim();
    var endereco = document.getElementById('customerAddress') ? document.getElementById('customerAddress').value.trim() : '';
    var observacao = document.getElementById('customerObs') ? document.getElementById('customerObs').value.trim() : '';

    var totalOriginal = 0;
    for (var i = 0; i < carrinho.length; i++) {
        totalOriginal += carrinho[i].precoTotal;
    }

    var totalFinal = totalOriginal;
    var desconto = 0;

    if (metodoPagamentoSelecionado === 'pix') {
        desconto = totalOriginal * CONFIG.DESCONTO_PIX;
        totalFinal = totalOriginal - desconto;
    }

    pedidoTemporario = {
        cliente: {
            nome: nome,
            telefone: telefone,
            tipoEntrega: tipoEntregaSelecionado,
            endereco: endereco
        },
        itens: JSON.parse(JSON.stringify(carrinho)),
        metodoPagamento: metodoPagamentoSelecionado,
        observacao: observacao,
        totalOriginal: totalOriginal,
        totalFinal: totalFinal,
        desconto: desconto
    };

    if (metodoPagamentoSelecionado === 'pix') {
        mostrarPagamentoPix();
    } else {
        confirmarPedido();
    }
}


// ============================================================
// PAGAMENTO PIX
// ============================================================

function mostrarPagamentoPix() {
    var checkoutSection = document.getElementById('checkoutSection');
    var cartSection = document.getElementById('cartSection');
    var paymentSection = document.getElementById('paymentSection');

    if (checkoutSection) checkoutSection.style.display = 'none';
    if (cartSection) cartSection.style.display = 'none';
    if (!paymentSection) return;

    paymentSection.style.display = 'block';

    // Precos
    var origEl = document.getElementById('originalPrice');
    var descEl = document.getElementById('discountValue');
    var pixEl = document.getElementById('pixPrice');

    if (origEl) origEl.textContent = 'R$ ' + pedidoTemporario.totalOriginal.toFixed(2);
    if (descEl) descEl.textContent = '- R$ ' + pedidoTemporario.desconto.toFixed(2);
    if (pixEl) pixEl.textContent = 'R$ ' + pedidoTemporario.totalFinal.toFixed(2);

    // Reset status
    var statusDiv = document.getElementById('paymentStatus');
    if (statusDiv) {
        statusDiv.classList.remove('paid', 'expired');
        statusDiv.innerHTML =
            '<div class="status-dots">' +
                '<div class="status-dot"></div>' +
                '<div class="status-dot"></div>' +
                '<div class="status-dot"></div>' +
            '</div>' +
            '<div class="status-text">Aguardando pagamento...</div>' +
            '<div class="status-subtext">Apos realizar o PIX, clique no botao abaixo</div>';
    }

    // Reset botao
    var btnConfirmar = document.getElementById('btnConfirmarPix');
    if (btnConfirmar) {
        btnConfirmar.style.display = 'block';
        btnConfirmar.disabled = false;
        btnConfirmar.style.opacity = '1';
        btnConfirmar.dataset.confirming = 'false';
        btnConfirmar.textContent = 'JA FIZ O PIX - CONFIRMAR PAGAMENTO';
        btnConfirmar.style.background = '';
    }

    // QR
    var qrcodeWrapper = document.getElementById('qrcodeWrapper');
    if (qrcodeWrapper) {
        qrcodeWrapper.style.opacity = '1';
        qrcodeWrapper.style.filter = 'none';
    }

    setTimeout(function() {
        gerarPagamentoPix();
        paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
}

function gerarPagamentoPix() {
    var valor = pedidoTemporario.totalFinal;
    var txid = gerarTxId();
    var pixCode = gerarPixCopiaECola(CONFIG.PIX_CHAVE, CONFIG.PIX_NOME, CONFIG.PIX_CIDADE, valor, txid);

    // Copia e cola
    var pixKeyInput = document.getElementById('pixKey');
    if (pixKeyInput) pixKeyInput.value = pixCode;

    // QR Code via API
    var qrcodeDiv = document.getElementById('qrcodeDiv');
    if (qrcodeDiv) {
        var img = document.createElement('img');
        img.alt = 'QR Code PIX';
        img.style.cssText = 'width:260px;height:260px;display:block;margin:0 auto;border-radius:8px;';

        img.onload = function() {
            qrcodeDiv.innerHTML = '';
            qrcodeDiv.appendChild(img);
        };

        img.onerror = function() {
            qrcodeDiv.innerHTML = '<div style="padding:20px;text-align:center;color:#8b7355;">' +
                '<p style="font-weight:700;">QR Code indisponivel</p>' +
                '<p style="font-size:0.85rem;margin-top:4px;">Use o codigo Copia e Cola abaixo</p></div>';
        };

        img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=' + encodeURIComponent(pixCode);
    }

    iniciarTimer();
}


// ============================================================
// PIX EMV (BR CODE)
// ============================================================

function gerarPixCopiaECola(chave, nome, cidade, valor, txid) {
    var payload = '000201';

    var gui = '0014BR.GOV.BCB.PIX';
    var chaveTag = '01' + pad(chave.length) + chave;
    var c26 = gui + chaveTag;
    payload += '26' + pad(c26.length) + c26;

    payload += '52040000';
    payload += '5303986';

    var valorStr = valor.toFixed(2);
    payload += '54' + pad(valorStr.length) + valorStr;

    payload += '5802BR';

    var nomeLimpo = nome.substring(0, 25);
    payload += '59' + pad(nomeLimpo.length) + nomeLimpo;

    var cidadeLimpa = cidade.substring(0, 15);
    payload += '60' + pad(cidadeLimpa.length) + cidadeLimpa;

    var txidTag = '05' + pad(txid.length) + txid;
    payload += '62' + pad(txidTag.length) + txidTag;

    payload += '6304';
    var crc = calcularCRC16(payload);
    payload += crc;

    return payload;
}

function gerarTxId() {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var r = '';
    for (var i = 0; i < 25; i++) r += chars.charAt(Math.floor(Math.random() * chars.length));
    return r;
}

function calcularCRC16(str) {
    var crc = 0xFFFF;
    for (var i = 0; i < str.length; i++) {
        crc ^= (str.charCodeAt(i) << 8);
        for (var j = 0; j < 8; j++) {
            if ((crc & 0x8000) !== 0) crc = ((crc << 1) ^ 0x1021);
            else crc = (crc << 1);
        }
    }
    return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
}

function pad(val) {
    return String(val).padStart(2, '0');
}


// ============================================================
// TIMER
// ============================================================

function iniciarTimer() {
    if (timerInterval) clearInterval(timerInterval);
    tempoRestante = CONFIG.TIMER_SEGUNDOS;
    atualizarTimer();

    timerInterval = setInterval(function() {
        tempoRestante--;
        atualizarTimer();
        if (tempoRestante <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            expirarPagamento();
        }
    }, 1000);
}

function atualizarTimer() {
    var min = Math.floor(tempoRestante / 60);
    var seg = tempoRestante % 60;

    var minEl = document.getElementById('timerMinutes');
    var segEl = document.getElementById('timerSeconds');
    var barEl = document.getElementById('timerProgress');

    if (minEl) minEl.textContent = String(min).padStart(2, '0');
    if (segEl) segEl.textContent = String(seg).padStart(2, '0');

    if (barEl) {
        var pct = (tempoRestante / CONFIG.TIMER_SEGUNDOS) * 100;
        barEl.style.width = pct + '%';

        if (tempoRestante < 60) {
            barEl.style.background = 'linear-gradient(90deg, #ff0000, #ff4444)';
        } else if (tempoRestante < 300) {
            barEl.style.background = 'linear-gradient(90deg, #ff9800, #ffa726)';
        } else {
            barEl.style.background = 'linear-gradient(90deg, #4CAF50, #66BB6A)';
        }
    }
}


// ============================================================
// EXPIRAR PAGAMENTO
// ============================================================

function expirarPagamento() {
    var statusDiv = document.getElementById('paymentStatus');
    if (statusDiv) {
        statusDiv.classList.add('expired');
        statusDiv.innerHTML = '<div class="status-text">Pagamento Expirado!</div>' +
            '<div class="status-subtext">O tempo de 15 minutos foi atingido.</div>';
    }

    var qr = document.getElementById('qrcodeWrapper');
    if (qr) { qr.style.opacity = '0.3'; qr.style.filter = 'grayscale(100%)'; }

    var pixKey = document.getElementById('pixKey');
    if (pixKey) pixKey.disabled = true;

    var btn = document.getElementById('btnConfirmarPix');
    if (btn) btn.style.display = 'none';

    mostrarToast('danger', 'Tempo para pagamento expirou!');
}


// ============================================================
// CONFIRMAR PIX
// ============================================================

function confirmarPagamentoPix() {
    var btn = document.getElementById('btnConfirmarPix');
    if (!btn) return;

    if (btn.dataset.confirming !== 'true') {
        btn.dataset.confirming = 'true';
        btn.textContent = 'CLIQUE NOVAMENTE PARA CONFIRMAR';
        btn.style.background = 'linear-gradient(135deg, #FF9800, #E65100)';

        setTimeout(function() {
            if (btn.dataset.confirming === 'true') {
                btn.dataset.confirming = 'false';
                btn.textContent = 'JA FIZ O PIX - CONFIRMAR PAGAMENTO';
                btn.style.background = '';
            }
        }, 5000);
        return;
    }

    // Confirmado!
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

    var statusDiv = document.getElementById('paymentStatus');
    if (statusDiv) {
        statusDiv.classList.add('paid');
        statusDiv.innerHTML = '<div class="status-text">Pagamento Confirmado!</div>' +
            '<div class="status-subtext">Processando pedido...</div>';
    }

    btn.disabled = true;
    btn.style.opacity = '0.5';
    btn.dataset.confirming = 'false';
    btn.textContent = 'PAGAMENTO CONFIRMADO!';
    btn.style.background = 'linear-gradient(135deg, #4CAF50, #2E7D32)';

    mostrarToast('success', 'Pagamento confirmado!');

    setTimeout(function() { confirmarPedido(); }, 2000);
}


// ============================================================
// COPIAR PIX
// ============================================================

function copyPixKey() {
    var input = document.getElementById('pixKey');
    if (!input || !input.value) return;

    input.select();
    input.setSelectionRange(0, 99999);

    navigator.clipboard.writeText(input.value).then(function() {
        var btn = document.getElementById('btnCopyPix');
        if (btn) {
            var orig = btn.textContent;
            btn.textContent = 'Copiado!';
            btn.style.background = 'linear-gradient(135deg, #4CAF50, #2E7D32)';
            setTimeout(function() {
                btn.textContent = orig;
                btn.style.background = '';
            }, 2500);
        }
        mostrarToast('success', 'Codigo PIX copiado!');
    }).catch(function() {
        try { document.execCommand('copy'); mostrarToast('success', 'Copiado!'); }
        catch (e) { mostrarToast('danger', 'Erro ao copiar.'); }
    });
}


// ============================================================
// CANCELAR PAGAMENTO
// ============================================================

function cancelPayment() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

    var paymentSection = document.getElementById('paymentSection');
    if (paymentSection) paymentSection.style.display = 'none';

    var checkoutSection = document.getElementById('checkoutSection');
    if (checkoutSection) {
        checkoutSection.style.display = 'block';
        checkoutSection.scrollIntoView({ behavior: 'smooth' });
    }

    mostrarToast('info', 'Pagamento cancelado.');
}


// ============================================================
// CONFIRMAR PEDIDO FINAL
// ============================================================

function confirmarPedido() {
    if (!pedidoTemporario) {
        mostrarToast('danger', 'Erro: dados do pedido nao encontrados.');
        return;
    }

    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

    pedidoNumero++;
    localStorage.setItem('ultimoPedido', pedidoNumero.toString());

    var pedido = {
        numero: pedidoNumero,
        data: new Date().toLocaleString('pt-BR'),
        cliente: pedidoTemporario.cliente,
        itens: pedidoTemporario.itens,
        metodoPagamento: pedidoTemporario.metodoPagamento,
        observacao: pedidoTemporario.observacao || '',
        totalOriginal: pedidoTemporario.totalOriginal,
        total: pedidoTemporario.totalFinal,
        desconto: pedidoTemporario.desconto,
        pago: pedidoTemporario.metodoPagamento === 'pix',
        pixConfirmado: false,
        concluido: false,
        status: 'pendente',
        timestamps: { criado: new Date().toLocaleString('pt-BR') }
    };

    salvarPedido(pedido);

    carrinho = [];
    pedidoTemporario = null;
    tipoEntregaSelecionado = '';
    metodoPagamentoSelecionado = '';

    window.location.href = 'confirmacao.html?pedido=' + pedidoNumero;
}

function salvarPedido(pedido) {
    try {
        var pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        if (!Array.isArray(pedidos)) pedidos = [];
        pedidos.push(pedido);
        localStorage.setItem('pedidos', JSON.stringify(pedidos));
        localStorage.setItem('pedido-' + pedido.numero, JSON.stringify(pedido));
    } catch (e) {
        mostrarToast('danger', 'Erro ao salvar pedido!');
    }
}


// ============================================================
// TOASTS
// ============================================================

function mostrarToast(tipo, msg) {
    var container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.style.cssText = 'position:fixed;bottom:1.5rem;right:1.5rem;z-index:9000;display:flex;flex-direction:column-reverse;gap:0.6rem;';
        document.body.appendChild(container);
    }

    var cores = { success: '#4CAF50', warning: '#FF9800', danger: '#f44336', info: '#29B6F6' };

    var toast = document.createElement('div');
    toast.style.cssText = 'background:rgba(255,255,255,0.97);border-radius:12px;padding:1rem 1.2rem;' +
        'display:flex;align-items:center;gap:0.6rem;min-width:280px;max-width:400px;' +
        'box-shadow:0 8px 30px rgba(0,0,0,0.15);border-left:4px solid ' + (cores[tipo] || cores.info) + ';' +
        'font-family:Fredoka,sans-serif;font-size:0.9rem;color:#2d2416;' +
        'animation:toastIn 0.4s ease-out;transition:all 0.3s ease;';

    toast.innerHTML = '<span style="flex:1;font-weight:500;">' + msg + '</span>' +
        '<button onclick="this.parentElement.remove()" style="background:none;border:none;color:#8b7355;cursor:pointer;font-size:1rem;">&#10005;</button>';

    container.appendChild(toast);

    if (container.children.length > 4) container.children[0].remove();

    setTimeout(function() {
        if (toast.parentElement) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(function() { if (toast.parentElement) toast.remove(); }, 300);
        }
    }, CONFIG.TOAST_DURACAO);
}

// Injetar animacao
(function() {
    var s = document.createElement('style');
    s.textContent = '@keyframes toastIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}' +
        '@media(max-width:480px){#toastContainer{left:0.5rem!important;right:0.5rem!important}#toastContainer>div{min-width:auto!important;max-width:none!important}}';
    document.head.appendChild(s);
})();


// ============================================================
// BACKUP CARRINHO
// ============================================================

function recuperarCarrinhoBackup() {
    try {
        var backup = sessionStorage.getItem('croods_carrinho_backup');
        if (backup && carrinho.length === 0) {
            var dados = JSON.parse(backup);
            if (Array.isArray(dados) && dados.length > 0) {
                carrinho = dados;
                atualizarCarrinho();
                atualizarContadorNav();
                sessionStorage.removeItem('croods_carrinho_backup');
                mostrarToast('info', 'Carrinho recuperado!');
            }
        }
    } catch (e) {}
}

// ============================================================
// HISTÓRICO DE COMPRAS
// ============================================================

function toggleHistorico() {
    var historicoSection = document.getElementById('secaoHistorico');
    if (!historicoSection) return;

    if (historicoSection.style.display === 'none' || !historicoSection.style.display) {
        historicoSection.style.display = 'block';
        carregarHistorico();
        setTimeout(function() {
            historicoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    } else {
        historicoSection.style.display = 'none';
    }
}

function carregarHistorico() {
    try {
        var pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        var historicoContent = document.getElementById('historicoContent');
        
        if (!historicoContent) return;

        if (pedidos.length === 0) {
            historicoContent.innerHTML = '<p class="texto-vazio">Nenhuma compra registrada ainda.</p>';
            return;
        }

        var html = '<div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem;">';
        
        // Reverter para mostrar compras mais recentes primeiro
        for (var i = pedidos.length - 1; i >= 0; i--) {
            var pedido = pedidos[i];
            var dataFormatada = formatarData(pedido.data);
            
            // Calcular total de itens
            var totalItens = 0;
            for (var j = 0; j < pedido.itens.length; j++) {
                totalItens += pedido.itens[j].quantidade;
            }

            var itemsHtml = '';
            for (var j = 0; j < pedido.itens.length; j++) {
                var item = pedido.itens[j];
                itemsHtml += '<div style="font-size: 0.9rem; color: #5a4a3a; margin: 0.3rem 0;">';
                itemsHtml += '<strong>' + item.nome + ':</strong> ' + item.quantidade + 'x R$ ' + item.preco.toFixed(2);
                itemsHtml += '</div>';
            }

            var statusColor = pedido.concluido ? '#2ecc71' : (pedido.pago ? '#f39c12' : '#e74c3c');
            var statusText = pedido.concluido ? '✓ Concluído' : (pedido.pago ? '⏳ Pago' : '⏳ Pendente');

            html += '<div style="background: rgba(255,255,255,0.95); border-radius: 12px; padding: 1.5rem; border: 3px solid #8b7355; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">';
            html += '<div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">';
            html += '<div>';
            html += '<div style="font-size: 0.85rem; color: #999;">Pedido #' + (pedido.numero || i + 1) + '</div>';
            html += '<div style="font-size: 0.9rem; color: #666; margin-top: 0.3rem;">' + dataFormatada + '</div>';
            html += '</div>';
            html += '<div style="background: ' + statusColor + '; color: white; padding: 0.4rem 0.8rem; border-radius: 8px; font-size: 0.75rem; font-weight: bold;">' + statusText + '</div>';
            html += '</div>';
            html += '<div style="border-top: 1px solid #eee; padding-top: 1rem; margin-bottom: 1rem;">';
            html += itemsHtml;
            html += '</div>';
            if (pedido.cliente) {
                html += '<div style="font-size: 0.9rem; color: #5a4a3a; margin-bottom: 0.5rem;"><strong>Cliente:</strong> ' + pedido.cliente + '</div>';
            }
            if (pedido.observacao) {
                html += '<div style="font-size: 0.9rem; color: #5a4a3a; margin-bottom: 0.5rem;"><strong>Obs:</strong> ' + pedido.observacao + '</div>';
            }
            html += '<div style="border-top: 1px solid #eee; padding-top: 1rem; margin-top: 1rem;">';
            html += '<div style="font-size: 1.1rem; font-weight: bold; color: #d4551f; text-align: right;">Total: R$ ' + pedido.total.toFixed(2) + '</div>';
            html += '</div>';
            html += '</div>';
        }

        html += '</div>';
        historicoContent.innerHTML = html;
    } catch (e) {
        console.error('Erro ao carregar histórico:', e);
        var historicoContent = document.getElementById('historicoContent');
        if (historicoContent) historicoContent.innerHTML = '<p class="texto-vazio">Erro ao carregar histórico.</p>';
    }
}

function formatarData(dataString) {
    try {
        if (!dataString) return 'Data desconhecida';
        
        // Se já está no formato brasileiro, retorna como está
        if (dataString.includes('/')) {
            return dataString;
        }
        
        var data = new Date(dataString);
        var dia = String(data.getDate()).padStart(2, '0');
        var mes = String(data.getMonth() + 1).padStart(2, '0');
        var ano = data.getFullYear();
        var horas = String(data.getHours()).padStart(2, '0');
        var minutos = String(data.getMinutes()).padStart(2, '0');
        
        return dia + '/' + mes + '/' + ano + ' às ' + horas + ':' + minutos;
    } catch (e) {
        return dataString;
    }
}

window.addEventListener('beforeunload', function(e) {
    if (carrinho.length > 0 && !pedidoTemporario) {
        try { sessionStorage.setItem('croods_carrinho_backup', JSON.stringify(carrinho)); } catch (err) {}
    }
    if (timerInterval) {
        e.preventDefault();
        e.returnValue = 'Pagamento PIX em andamento. Deseja sair?';
        return e.returnValue;
    }
});