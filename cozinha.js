// ============================================================
//
//   COZINHA DOS CROODS - PAINEL DE GERENCIAMENTO
//   cozinha.js
//
//   Fluxo:
//   1. Cliente faz PIX -> clica "Pagamento Finalizado"
//   2. Pedido chega na cozinha com status "aguardando_pagamento"
//   3. Cozinha confirma o PIX manualmente
//   4. Pedido muda para "pendente" (entra na fila)
//   5. Fluxo: pendente -> preparo -> pronto -> entregue
//
// ============================================================

// ============================================================
// CONFIGURACOES
// ============================================================

var CONFIG_COZINHA = {
    SENHA_COZINHA: 'croods123',
    REFRESH_INTERVAL: 10,
    SOM_ATIVO: true,
    WHATSAPP: '5513981451325'
};

// ============================================================
// VARIAVEIS GLOBAIS
// ============================================================

var filtroAtual = 'todos';
var pedidosCache = [];
var refreshCountdown = CONFIG_COZINHA.REFRESH_INTERVAL;
var refreshInterval = null;
var somAtivo = CONFIG_COZINHA.SOM_ATIVO;
var ultimoTotalPedidos = 0;
var pedidoParaExcluir = null;

// ============================================================
// FUNCOES DE LOGIN
// ============================================================

function fazerLogin() {
    var input = document.getElementById('loginSenha');
    var errorEl = document.getElementById('loginError');

    if (!input) return;

    var senha = input.value.trim();

    if (senha === CONFIG_COZINHA.SENHA_COZINHA) {
        // Login correto
        sessionStorage.setItem('cozinha_logado', 'true');

        var loginScreen = document.getElementById('loginScreen');
        var painel = document.getElementById('painelPrincipal');

        if (loginScreen) loginScreen.classList.add('hidden');
        if (painel) painel.style.display = 'block';
        if (errorEl) {
            errorEl.classList.remove('show');
            errorEl.style.display = 'none';
        }

        // Iniciar o painel
        iniciarPainel();
    } else {
        // Senha incorreta
        if (errorEl) {
            errorEl.classList.add('show');
            errorEl.style.display = 'block';
        }
        input.value = '';
        input.focus();

        // Animacao de shake no card
        var card = document.querySelector('.login-card');
        if (card) {
            card.style.animation = 'none';
            card.offsetHeight; // Force reflow
            card.style.animation = 'shake 0.4s ease-in-out';
        }
    }
}

function fazerLogout() {
    sessionStorage.removeItem('cozinha_logado');

    // Parar auto-refresh
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
    }

    // Recarregar pagina
    window.location.reload();
}

function verificarSessao() {
    var logado = sessionStorage.getItem('cozinha_logado');

    if (logado === 'true') {
        var loginScreen = document.getElementById('loginScreen');
        var painel = document.getElementById('painelPrincipal');

        if (loginScreen) loginScreen.classList.add('hidden');
        if (painel) painel.style.display = 'block';

        iniciarPainel();
    }
}

// ============================================================
// INICIAR PAINEL
// ============================================================

function iniciarPainel() {
    carregarPedidos();
    iniciarAutoRefresh();
}

// ============================================================
// FUNCOES DE LOCALSTORAGE
// ============================================================

function getPedidos() {
    try {
        var dados = localStorage.getItem('pedidos');
        if (!dados) return [];

        var pedidos = JSON.parse(dados);
        if (!Array.isArray(pedidos)) return [];

        return pedidos;
    } catch (e) {
        console.error('Erro ao ler pedidos do localStorage:', e);
        return [];
    }
}

function salvarPedidos(pedidos) {
    try {
        localStorage.setItem('pedidos', JSON.stringify(pedidos));
    } catch (e) {
        console.error('Erro ao salvar pedidos:', e);
        showToast('danger', 'Erro ao salvar pedidos!');
    }
}

function salvarPedidoIndividual(numero, pedido) {
    try {
        localStorage.setItem('pedido-' + numero, JSON.stringify(pedido));
    } catch (e) {
        console.error('Erro ao salvar pedido individual:', e);
    }
}

// ============================================================
// CARREGAR PEDIDOS
// ============================================================

function carregarPedidos() {
    pedidosCache = getPedidos();

    var totalAtual = pedidosCache.length;

    // Verificar se tem novos pedidos (notificacao)
    if (totalAtual > ultimoTotalPedidos && ultimoTotalPedidos > 0) {
        var novos = totalAtual - ultimoTotalPedidos;
        showToast('warning', novos + ' novo(s) pedido(s) recebido(s)!');

        if (somAtivo) {
            tocarSom();
        }
    }

    ultimoTotalPedidos = totalAtual;

    // Atualizar interface
    atualizarEstatisticas();
    atualizarAnalytics();
    atualizarContadoresFiltros();
    renderizarPedidos();
}

// ============================================================
// AUTO REFRESH
// ============================================================

function iniciarAutoRefresh() {
    // Limpar intervalo anterior se existir
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }

    refreshCountdown = CONFIG_COZINHA.REFRESH_INTERVAL;

    refreshInterval = setInterval(function () {
        refreshCountdown--;

        var el = document.getElementById('refreshCountdown');
        if (el) el.textContent = refreshCountdown;

        if (refreshCountdown <= 0) {
            refreshCountdown = CONFIG_COZINHA.REFRESH_INTERVAL;
            carregarPedidos();
        }
    }, 1000);
}

// ============================================================
// ESTATISTICAS
// ============================================================

function atualizarEstatisticas() {
    var aguardando = 0;
    var pendentes = 0;
    var preparo = 0;
    var prontos = 0;
    var entregues = 0;
    var faturamento = 0;

    for (var i = 0; i < pedidosCache.length; i++) {
        var p = pedidosCache[i];

        switch (p.status) {
            case 'aguardando_pagamento':
                aguardando++;
                break;
            case 'pendente':
                pendentes++;
                break;
            case 'preparo':
                preparo++;
                break;
            case 'pronto':
                prontos++;
                break;
            case 'entregue':
                entregues++;
                faturamento += (p.total || 0);
                break;
        }
    }

    // Pendentes inclui aguardando + pendentes
    setTexto('statPendentes', aguardando + pendentes);
    setTexto('statPreparo', preparo);
    setTexto('statProntos', prontos);
    setTexto('statEntregues', entregues);
    setTexto('statTotal', pedidosCache.length);
    setTexto('statFaturamento', 'R$ ' + faturamento.toFixed(2));
}

// ============================================================
// CONTADORES DOS FILTROS
// ============================================================

function atualizarContadoresFiltros() {
    var contadores = {
        todos: 0,
        pendente: 0,
        preparo: 0,
        pronto: 0,
        entregue: 0
    };

    for (var i = 0; i < pedidosCache.length; i++) {
        var status = pedidosCache[i].status;
        contadores.todos++;

        // Aguardando pagamento conta como pendente no filtro
        if (status === 'aguardando_pagamento' || status === 'pendente') {
            contadores.pendente++;
        } else if (contadores[status] !== undefined) {
            contadores[status]++;
        }
    }

    setTexto('count-todos', contadores.todos);
    setTexto('count-pendente', contadores.pendente);
    setTexto('count-preparo', contadores.preparo);
    setTexto('count-pronto', contadores.pronto);
    setTexto('count-entregue', contadores.entregue);
}

// ============================================================
// FILTRAR PEDIDOS
// ============================================================

function filtrarPedidos(filtro) {
    filtroAtual = filtro;

    // Atualizar tabs ativas
    var tabs = document.querySelectorAll('.filter-tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }

    var tabAtiva = document.getElementById('tab-' + filtro);
    if (tabAtiva) tabAtiva.classList.add('active');

    renderizarPedidos();
}

// ============================================================
// BUSCAR PEDIDO
// ============================================================

function buscarPedido() {
    renderizarPedidos();
}

// ============================================================
// ORDENAR PEDIDOS
// ============================================================

function ordenarPedidos() {
    renderizarPedidos();
}

// ============================================================
// RENDERIZAR PEDIDOS
// ============================================================

function renderizarPedidos() {
    var grid = document.getElementById('pedidosGrid');
    if (!grid) return;

    // Copiar array para nao alterar o cache
    var pedidos = pedidosCache.slice();

    // ---- FILTRAR ----
    var filtrados = [];
    for (var i = 0; i < pedidos.length; i++) {
        var p = pedidos[i];

        if (filtroAtual === 'todos') {
            filtrados.push(p);
        } else if (filtroAtual === 'pendente') {
            // Pendente inclui aguardando_pagamento
            if (p.status === 'pendente' || p.status === 'aguardando_pagamento') {
                filtrados.push(p);
            }
        } else if (p.status === filtroAtual) {
            filtrados.push(p);
        }
    }

    // ---- BUSCA ----
    var searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value.trim()) {
        var termo = searchInput.value.trim().toLowerCase();
        var buscados = [];

        for (var j = 0; j < filtrados.length; j++) {
            var ped = filtrados[j];
            var textoCompleto = (
                '#' + ped.numero + ' ' +
                (ped.cliente ? ped.cliente.nome : '') + ' ' +
                (ped.cliente ? ped.cliente.telefone : '')
            ).toLowerCase();

            if (textoCompleto.indexOf(termo) !== -1) {
                buscados.push(ped);
            }
        }
        filtrados = buscados;
    }

    // ---- ORDENAR ----
    var sortSelect = document.getElementById('sortSelect');
    var ordem = sortSelect ? sortSelect.value : 'recente';

    filtrados.sort(function (a, b) {
        switch (ordem) {
            case 'recente':
                return (b.numero || 0) - (a.numero || 0);
            case 'antigo':
                return (a.numero || 0) - (b.numero || 0);
            case 'valor-maior':
                return (b.total || 0) - (a.total || 0);
            case 'valor-menor':
                return (a.total || 0) - (b.total || 0);
            default:
                return (b.numero || 0) - (a.numero || 0);
        }
    });

    // ---- ESTADO VAZIO ----
    if (filtrados.length === 0) {
        grid.innerHTML =
            '<div class="empty-state">' +
                '<div class="empty-icon">' +
                    '<svg viewBox="0 0 24 24" style="width:80px;height:80px;fill:none;stroke:#7a8ba3;stroke-width:1;stroke-linecap:round;stroke-linejoin:round">' +
                        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' +
                        '<polyline points="14 2 14 8 20 8"/>' +
                        '<line x1="9" y1="15" x2="15" y2="15"/>' +
                    '</svg>' +
                '</div>' +
                '<h3 class="empty-title">Nenhum pedido encontrado</h3>' +
                '<p class="empty-subtitle">Novos pedidos aparecerao aqui automaticamente</p>' +
            '</div>';
        return;
    }

    // ---- RENDERIZAR CARDS ----
    var html = '';
    for (var k = 0; k < filtrados.length; k++) {
        html += renderizarCardPedido(filtrados[k]);
    }
    grid.innerHTML = html;
}

// ============================================================
// RENDERIZAR CARD INDIVIDUAL
// ============================================================

function renderizarCardPedido(pedido) {
    var status = pedido.status || 'pendente';
    var cliente = pedido.cliente || {};
    var isAguardando = status === 'aguardando_pagamento';

    // ---- BADGE DE STATUS ----
    var statusLabel = '';
    var statusClass = '';

    if (isAguardando) {
        statusLabel = 'AGUARDANDO PIX';
        statusClass = 'badge-pendente';
    } else {
        switch (status) {
            case 'pendente':
                statusLabel = 'PENDENTE';
                statusClass = 'badge-pendente';
                break;
            case 'preparo':
                statusLabel = 'EM PREPARO';
                statusClass = 'badge-preparo';
                break;
            case 'pronto':
                statusLabel = 'PRONTO';
                statusClass = 'badge-pronto';
                break;
            case 'entregue':
                statusLabel = 'ENTREGUE';
                statusClass = 'badge-entregue';
                break;
            default:
                statusLabel = status.toUpperCase();
                statusClass = 'badge-pendente';
        }
    }

    // ---- TIPO DE ENTREGA ----
    var tipoHTML = '';
    if (cliente.tipoEntrega === 'entrega') {
        tipoHTML = '<span class="tipo-badge tipo-entrega">&#128666; Entrega</span>';
    } else {
        tipoHTML = '<span class="tipo-badge tipo-retirada">&#127978; Retirada</span>';
    }

    // ---- FORMA DE PAGAMENTO ----
    var pagHTML = '';
    if (pedido.metodoPagamento === 'pix') {
        var pagoClass = pedido.pago ? 'status-pago-sim' : 'status-pago-nao';
        var pagoText = pedido.pago ? '&#10003; PAGO' : '&#10007; NAO CONFIRMADO';

        pagHTML = '<span class="pagamento-badge pagamento-pix">PIX</span>' +
            '<span class="status-pago-badge ' + pagoClass + '">' + pagoText + '</span>';
    } else {
        pagHTML = '<span class="pagamento-badge pagamento-local">&#128176; Na entrega</span>';
    }

    // ---- ENDERECO ----
    var enderecoHTML = '';
    if (cliente.tipoEntrega === 'entrega' && cliente.endereco) {
        enderecoHTML =
            '<div class="pedido-endereco">' +
                '<div class="endereco-box">' +
                    '&#128205; ' + cliente.endereco +
                '</div>' +
            '</div>';
    }

    // ---- OBSERVACAO ----
    var obsHTML = '';
    if (pedido.observacao) {
        obsHTML =
            '<div class="pedido-observacao">' +
                '<div class="observacao-box">' +
                    '&#9888;&#65039; OBS: ' + pedido.observacao +
                '</div>' +
            '</div>';
    }

    // ---- ITENS DO PEDIDO ----
    var itensHTML = '<div class="pedido-itens">';
    itensHTML += '<div class="itens-header">&#127858; Itens do Pedido</div>';

    var itens = pedido.itens || [];
    for (var i = 0; i < itens.length; i++) {
        var item = itens[i];
        var extrasText = '';

        if (item.extras && item.extras.length) {
            extrasText = '<div class="item-extras">+ ' + item.extras.join(' + ') + '</div>';
        }

        itensHTML +=
            '<div class="item-row">' +
                '<div class="item-info">' +
                    '<div class="item-nome">' + item.nome + '</div>' +
                    extrasText +
                '</div>' +
                '<span class="item-qtd">' + item.quantidade + 'x</span>' +
                '<span class="item-preco">R$ ' + (item.precoTotal || 0).toFixed(2) + '</span>' +
            '</div>';
    }
    itensHTML += '</div>';

    // ---- TOTAIS ----
    var totaisHTML = '<div class="pedido-totais">';

    if (pedido.desconto && pedido.desconto > 0) {
        totaisHTML +=
            '<div class="total-row">' +
                '<span class="total-row-label">Subtotal:</span>' +
                '<span class="total-row-value">R$ ' + (pedido.totalOriginal || 0).toFixed(2) + '</span>' +
            '</div>' +
            '<div class="total-row total-desconto">' +
                '<span class="total-row-label">Desconto PIX (5%):</span>' +
                '<span class="total-row-value">- R$ ' + pedido.desconto.toFixed(2) + '</span>' +
            '</div>';
    }

    totaisHTML +=
        '<div class="total-row total-final">' +
            '<span class="total-row-label">Total:</span>' +
            '<span class="total-row-value">R$ ' + (pedido.total || 0).toFixed(2) + '</span>' +
        '</div>' +
    '</div>';

    // ---- BOTOES DE ACAO ----
    var acoesHTML = '<div class="pedido-actions">';

    if (isAguardando) {
        // Pedido aguardando confirmacao do PIX
        acoesHTML +=
            '<button class="action-btn btn-preparar" onclick="confirmarPixCozinha(' + pedido.numero + ')" ' +
            'style="background:linear-gradient(135deg,#00B8A9,#008C7E);box-shadow:0 4px 12px rgba(0,184,169,0.3)">' +
            '&#10003; Confirmar PIX</button>';

        acoesHTML +=
            '<button class="action-btn btn-excluir" onclick="confirmarExcluir(' + pedido.numero + ')">' +
            '&#10007; Recusar</button>';

    } else if (status === 'pendente') {
        acoesHTML +=
            '<button class="action-btn btn-preparar" onclick="mudarStatus(' + pedido.numero + ',\'preparo\')">' +
            '&#128293; Preparar</button>';

    } else if (status === 'preparo') {
        acoesHTML +=
            '<button class="action-btn btn-pronto" onclick="mudarStatus(' + pedido.numero + ',\'pronto\')">' +
            '&#10003; Pronto!</button>';

    } else if (status === 'pronto') {
        acoesHTML +=
            '<button class="action-btn btn-entregar" onclick="mudarStatus(' + pedido.numero + ',\'entregue\')">' +
            '&#128666; Entregar</button>';
    }

    // Botao WhatsApp (sempre disponivel se tem telefone)
    if (cliente.telefone) {
        var tel = cliente.telefone.replace(/\D/g, '');
        var wppMsg = '';

        if (status === 'pronto') {
            wppMsg = 'Ola ' + (cliente.nome || '') + '! Seu pedido #' + pedido.numero + ' esta pronto! Esfiharia dos Croods.';
        } else {
            wppMsg = 'Ola ' + (cliente.nome || '') + ', sobre seu pedido #' + pedido.numero + ' na Esfiharia dos Croods...';
        }

        acoesHTML +=
            '<a class="action-btn btn-whatsapp" href="https://wa.me/55' + tel + '?text=' + encodeURIComponent(wppMsg) + '" target="_blank">' +
            '&#128172; WhatsApp</a>';
    }

    // Botao excluir (nao aparece quando aguardando)
    if (!isAguardando && status !== 'entregue') {
        acoesHTML +=
            '<button class="action-btn btn-excluir" onclick="confirmarExcluir(' + pedido.numero + ')">' +
            '&#128465;</button>';
    }

    if (status === 'entregue') {
        acoesHTML +=
            '<button class="action-btn btn-excluir" onclick="confirmarExcluir(' + pedido.numero + ')">' +
            '&#128465; Excluir</button>';
    }

    acoesHTML += '</div>';

    // ---- BADGE NOVO/PIX PENDENTE ----
    var novoBadge = '';
    if (isAguardando) {
        novoBadge = '<span class="pedido-novo-badge" style="background:#E040FB">PIX PENDENTE</span>';
    } else if (status === 'pendente') {
        novoBadge = '<span class="pedido-novo-badge">NOVO</span>';
    }

    // ---- TEMPO DECORRIDO ----
    var tempoHTML = '';
    if (pedido.data && status !== 'entregue') {
        try {
            // Tentar calcular tempo decorrido
            var partes = pedido.data.split(', ');
            if (partes.length === 2) {
                var dataPartes = partes[0].split('/');
                var horaPartes = partes[1].split(':');
                var dataPedido = new Date(
                    parseInt(dataPartes[2]),
                    parseInt(dataPartes[1]) - 1,
                    parseInt(dataPartes[0]),
                    parseInt(horaPartes[0]),
                    parseInt(horaPartes[1]),
                    parseInt(horaPartes[2] || 0)
                );
                var agora = new Date();
                var diffMin = Math.floor((agora - dataPedido) / 60000);

                if (diffMin >= 0 && diffMin < 999) {
                    var tempoTexto = '';
                    if (diffMin < 1) tempoTexto = 'agora';
                    else if (diffMin < 60) tempoTexto = diffMin + ' min';
                    else tempoTexto = Math.floor(diffMin / 60) + 'h ' + (diffMin % 60) + 'min';

                    tempoHTML = '<span class="pedido-tempo-decorrido">&#9202; ' + tempoTexto + '</span>';
                }
            }
        } catch (e) {
            // Ignorar erro de parse de data
        }
    }

    // ---- BORDA ESPECIAL PARA AGUARDANDO ----
    var borderStyle = '';
    if (isAguardando) {
        borderStyle = ' style="border-left:4px solid #E040FB"';
    }

    // ---- MONTAR CARD COMPLETO ----
    return '' +
        '<div class="pedido-card status-' + status + '"' + borderStyle + '>' +

            // Header
            '<div class="pedido-card-header">' +
                '<div class="pedido-numero-wrapper">' +
                    '<span class="pedido-numero">#' + pedido.numero + '</span>' +
                    novoBadge +
                '</div>' +
                '<span class="pedido-status-badge ' + statusClass + '">' + statusLabel + '</span>' +
            '</div>' +

            // Data e tempo
            '<div class="pedido-data">' +
                '&#128197; ' + (pedido.data || 'Data nao disponivel') +
                tempoHTML +
            '</div>' +

            // Dados do cliente
            '<div class="pedido-cliente">' +
                '<div class="cliente-row">' +
                    '<span class="cliente-row-label">Nome:</span>' +
                    '<span class="cliente-row-value">' + (cliente.nome || 'N/A') + '</span>' +
                '</div>' +
                '<div class="cliente-row">' +
                    '<span class="cliente-row-label">Telefone:</span>' +
                    '<span class="cliente-row-value">' + (cliente.telefone || 'N/A') + '</span>' +
                '</div>' +
                '<div class="cliente-row">' +
                    '<span class="cliente-row-label">Entrega:</span>' +
                    tipoHTML +
                '</div>' +
                '<div class="cliente-row">' +
                    '<span class="cliente-row-label">Pagamento:</span>' +
                    pagHTML +
                '</div>' +
            '</div>' +

            // Endereco (se entrega)
            enderecoHTML +

            // Observacao (se tiver)
            obsHTML +

            // Itens
            itensHTML +

            // Totais
            totaisHTML +

            // Acoes
            acoesHTML +

        '</div>';
}

// ============================================================
// CONFIRMAR PAGAMENTO PIX NA COZINHA
// ============================================================

function confirmarPixCozinha(numero) {
    // Atualizar na lista principal
    var pedidos = getPedidos();

    for (var i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero === numero) {
            pedidos[i].status = 'pendente';
            pedidos[i].pago = true;
            pedidos[i].pixConfirmado = true;

            if (!pedidos[i].timestamps) {
                pedidos[i].timestamps = {};
            }
            pedidos[i].timestamps.pixConfirmado = new Date().toLocaleString('pt-BR');
            break;
        }
    }

    salvarPedidos(pedidos);

    // Atualizar pedido individual tambem
    var pedIndividual = localStorage.getItem('pedido-' + numero);
    if (pedIndividual) {
        try {
            var ped = JSON.parse(pedIndividual);
            ped.status = 'pendente';
            ped.pago = true;
            ped.pixConfirmado = true;
            if (!ped.timestamps) ped.timestamps = {};
            ped.timestamps.pixConfirmado = new Date().toLocaleString('pt-BR');
            localStorage.setItem('pedido-' + numero, JSON.stringify(ped));
        } catch (e) {
            console.error('Erro ao atualizar pedido individual:', e);
        }
    }

    // Recarregar interface
    carregarPedidos();

    // Notificacoes
    showToast('success', 'PIX do pedido #' + numero + ' confirmado! Pedido iniciado.');
    tocarSom();
}

// ============================================================
// MUDAR STATUS DO PEDIDO
// ============================================================

function mudarStatus(numero, novoStatus) {
    var pedidos = getPedidos();

    for (var i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero === numero) {
            pedidos[i].status = novoStatus;

            if (!pedidos[i].timestamps) {
                pedidos[i].timestamps = {};
            }
            pedidos[i].timestamps[novoStatus] = new Date().toLocaleString('pt-BR');

            // Se entregue, marcar como concluido
            if (novoStatus === 'entregue') {
                pedidos[i].concluido = true;

                // Se pagamento na entrega, marcar como pago
                if (pedidos[i].metodoPagamento !== 'pix') {
                    pedidos[i].pago = true;
                }
            }
            break;
        }
    }

    salvarPedidos(pedidos);

    // Atualizar pedido individual
    var pedIndividual = localStorage.getItem('pedido-' + numero);
    if (pedIndividual) {
        try {
            var ped = JSON.parse(pedIndividual);
            ped.status = novoStatus;
            if (!ped.timestamps) ped.timestamps = {};
            ped.timestamps[novoStatus] = new Date().toLocaleString('pt-BR');
            if (novoStatus === 'entregue') {
                ped.concluido = true;
                if (ped.metodoPagamento !== 'pix') ped.pago = true;
            }
            localStorage.setItem('pedido-' + numero, JSON.stringify(ped));
        } catch (e) { }
    }

    // Recarregar
    carregarPedidos();

    // Notificacao
    var labels = {
        preparo: 'em preparo! &#128293;',
        pronto: 'pronto! &#10003;',
        entregue: 'entregue! &#128666;'
    };
    showToast('success', 'Pedido #' + numero + ' ' + (labels[novoStatus] || novoStatus));
}

// ============================================================
// EXCLUIR PEDIDO
// ============================================================

function confirmarExcluir(numero) {
    pedidoParaExcluir = numero;

    var overlay = document.getElementById('modalOverlay');
    var titleEl = document.getElementById('modalTitle');
    var msgEl = document.getElementById('modalMessage');
    var btnConfirm = document.getElementById('modalBtnConfirm');

    if (titleEl) titleEl.textContent = 'Excluir Pedido #' + numero;
    if (msgEl) msgEl.textContent = 'Tem certeza que deseja excluir este pedido? Esta acao nao pode ser desfeita.';

    if (btnConfirm) {
        btnConfirm.textContent = 'Excluir';
        btnConfirm.className = 'modal-btn modal-btn-danger';
        btnConfirm.onclick = executarExclusao;
    }

    if (overlay) overlay.classList.add('active');
}

function executarExclusao() {
    if (pedidoParaExcluir === null) return;

    var pedidos = getPedidos();
    var novos = [];

    for (var i = 0; i < pedidos.length; i++) {
        if (pedidos[i].numero !== pedidoParaExcluir) {
            novos.push(pedidos[i]);
        }
    }

    salvarPedidos(novos);
    localStorage.removeItem('pedido-' + pedidoParaExcluir);

    fecharModal();
    carregarPedidos();

    showToast('warning', 'Pedido #' + pedidoParaExcluir + ' excluido.');
    pedidoParaExcluir = null;
}

// ============================================================
// LIMPAR TODOS OS PEDIDOS
// ============================================================

function confirmarLimparPedidos() {
    var overlay = document.getElementById('modalOverlay');
    var titleEl = document.getElementById('modalTitle');
    var msgEl = document.getElementById('modalMessage');
    var btnConfirm = document.getElementById('modalBtnConfirm');

    if (titleEl) titleEl.textContent = 'Limpar Todos os Pedidos';
    if (msgEl) msgEl.textContent = 'Isso vai remover TODOS os pedidos do sistema. Tem certeza? Esta acao nao pode ser desfeita.';

    if (btnConfirm) {
        btnConfirm.textContent = 'Limpar Tudo';
        btnConfirm.className = 'modal-btn modal-btn-danger';
        btnConfirm.onclick = function () {
            // Limpar lista principal
            localStorage.setItem('pedidos', '[]');

            // Limpar pedidos individuais
            var keys = Object.keys(localStorage);
            for (var i = 0; i < keys.length; i++) {
                if (keys[i].indexOf('pedido-') === 0) {
                    localStorage.removeItem(keys[i]);
                }
            }

            fecharModal();
            carregarPedidos();
            showToast('warning', 'Todos os pedidos foram removidos.');
        };
    }

    if (overlay) overlay.classList.add('active');
}

// ============================================================
// MODAL
// ============================================================

function fecharModal() {
    var overlay = document.getElementById('modalOverlay');
    if (overlay) overlay.classList.remove('active');
}

// ============================================================
// SOM DE NOTIFICACAO
// ============================================================

function tocarSom() {
    if (!somAtivo) return;

    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.value = 0.3;

        osc.start();

        // Sequencia de tons
        setTimeout(function () {
            osc.frequency.value = 1000;
            setTimeout(function () {
                osc.frequency.value = 1200;
                setTimeout(function () {
                    osc.stop();
                    ctx.close();
                }, 150);
            }, 150);
        }, 150);
    } catch (e) {
        // Audio nao suportado
    }
}

function toggleSom() {
    somAtivo = !somAtivo;

    var statusEl = document.getElementById('somStatus');
    if (statusEl) statusEl.textContent = somAtivo ? 'ON' : 'OFF';

    showToast('info', 'Som ' + (somAtivo ? 'ativado' : 'desativado'));
}

// ============================================================
// IMPRIMIR
// ============================================================

function imprimirPedidos() {
    window.print();
}

// ============================================================
// EXPORTAR PEDIDOS
// ============================================================

function exportarPedidos() {
    var pedidos = getPedidos();

    if (!pedidos.length) {
        showToast('warning', 'Nenhum pedido para exportar.');
        return;
    }

    // Formato CSV
    var csv = 'Numero,Data,Cliente,Telefone,Tipo Entrega,Endereco,Pagamento,Status,Pago,Subtotal,Desconto,Total,Observacao\n';

    for (var i = 0; i < pedidos.length; i++) {
        var p = pedidos[i];
        var cli = p.cliente || {};

        csv += '' +
            p.numero + ',' +
            '"' + (p.data || '') + '",' +
            '"' + (cli.nome || '') + '",' +
            '"' + (cli.telefone || '') + '",' +
            '"' + (cli.tipoEntrega || '') + '",' +
            '"' + (cli.endereco || '') + '",' +
            '"' + (p.metodoPagamento || '') + '",' +
            '"' + (p.status || '') + '",' +
            (p.pago ? 'Sim' : 'Nao') + ',' +
            (p.totalOriginal || 0).toFixed(2) + ',' +
            (p.desconto || 0).toFixed(2) + ',' +
            (p.total || 0).toFixed(2) + ',' +
            '"' + (p.observacao || '') + '"' +
            '\n';
    }

    // Download
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'pedidos-croods-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);

    showToast('success', 'Pedidos exportados com sucesso!');
}

// ============================================================
// TOAST (NOTIFICACOES)
// ============================================================

function showToast(tipo, msg) {
    var container = document.getElementById('toastContainer');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + tipo;

    var iconMap = {
        success: '&#10003;',
        warning: '&#9888;',
        danger: '&#10007;',
        info: '&#8505;'
    };

    toast.innerHTML =
        '<span class="toast-icon">' + (iconMap[tipo] || '&#8505;') + '</span>' +
        '<span class="toast-message">' + msg + '</span>' +
        '<button class="toast-close" onclick="this.parentElement.remove()">&#10005;</button>';

    container.appendChild(toast);

    // Limitar a 5 toasts
    if (container.children.length > 5) {
        container.children[0].remove();
    }

    // Auto-remover apos 4 segundos
    setTimeout(function () {
        if (toast.parentElement) {
            toast.classList.add('removing');
            setTimeout(function () {
                if (toast.parentElement) toast.remove();
            }, 300);
        }
    }, 4000);
}

// ============================================================
// FUNCAO HELPER
// ============================================================

function setTexto(id, valor) {
    var el = document.getElementById(id);
    if (el) el.textContent = valor;
}

// ============================================================
// ANÁLISE DE GANHOS E PERDAS
// ============================================================

var CUSTO_PRODUCAO = 2.15; // Custo médio de produção por esfiha

function atualizarAnalytics() {
    try {
        var pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        var hoje = new Date();
        
        // Inicializar arrays para cada período
        var hojeData = {
            faturamento: 0,
            custo: 0,
            itens: 0
        };
        
        var semanaData = {
            faturamento: 0,
            custo: 0,
            itens: 0
        };
        
        var mesData = {
            faturamento: 0,
            custo: 0,
            itens: 0
        };
        
        var anoData = {
            faturamento: 0,
            custo: 0,
            itens: 0
        };
        
        // Processar cada pedido
        for (var i = 0; i < pedidos.length; i++) {
            var pedido = pedidos[i];
            if (!pedido.data || !pedido.itens) continue;
            
            try {
                var dataPedido = new Date(pedido.data);
                
                // Calcular totais por item
                var totalItens = 0;
                var totalFaturamento = pedido.total || 0;
                
                for (var j = 0; j < pedido.itens.length; j++) {
                    totalItens += pedido.itens[j].quantidade || 0;
                }
                
                var totalCusto = totalItens * CUSTO_PRODUCAO;
                
                // Verificar se é de hoje
                if (dataPedido.toDateString() === hoje.toDateString()) {
                    hojeData.faturamento += totalFaturamento;
                    hojeData.custo += totalCusto;
                    hojeData.itens += totalItens;
                }
                
                // Verificar se é desta semana (últimos 7 dias)
                var diffDias = Math.floor((hoje - dataPedido) / (1000 * 60 * 60 * 24));
                if (diffDias >= 0 && diffDias < 7) {
                    semanaData.faturamento += totalFaturamento;
                    semanaData.custo += totalCusto;
                    semanaData.itens += totalItens;
                }
                
                // Verificar se é deste mês
                if (dataPedido.getMonth() === hoje.getMonth() && 
                    dataPedido.getFullYear() === hoje.getFullYear()) {
                    mesData.faturamento += totalFaturamento;
                    mesData.custo += totalCusto;
                    mesData.itens += totalItens;
                }
                
                // Verificar se é deste ano
                if (dataPedido.getFullYear() === hoje.getFullYear()) {
                    anoData.faturamento += totalFaturamento;
                    anoData.custo += totalCusto;
                    anoData.itens += totalItens;
                }
            } catch (e) {
                // Ignorar pedidos com data inválida
            }
        }
        
        // Atualizar interface
        atualizarCartaoAnalytics('hoje', hojeData);
        atualizarCartaoAnalytics('semana', semanaData);
        atualizarCartaoAnalytics('mes', mesData);
        atualizarCartaoAnalytics('ano', anoData);
        
    } catch (e) {
        console.error('Erro ao atualizar analytics:', e);
    }
}

function atualizarCartaoAnalytics(periodo, dados) {
    var faturamento = dados.faturamento;
    var custo = dados.custo;
    var lucro = faturamento - custo;
    
    setTexto(periodo + '-faturamento', 'R$ ' + faturamento.toFixed(2).replace('.', ','));
    setTexto(periodo + '-custo', 'R$ ' + custo.toFixed(2).replace('.', ','));
    
    var lucrElement = document.getElementById(periodo + '-lucro');
    if (lucrElement) {
        var corLucro = lucro >= 0 ? '#00E676' : '#ff6b6b';
        lucrElement.textContent = 'R$ ' + Math.abs(lucro).toFixed(2).replace('.', ',');
        lucrElement.style.color = corLucro;
    }
}

// ============================================================
// INICIALIZACAO
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
    verificarSessao();
    atualizarAnalytics();
});