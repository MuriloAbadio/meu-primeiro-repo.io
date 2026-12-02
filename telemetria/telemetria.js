/* telemetria.js
 * Simulador de tempo de volta em Interlagos para a página telemetria.html.
 * Os dados são ESTIMATIVAS educativas (modelo simples), não tempos oficiais.
 */
(function () {
  "use strict";

  // ===== PISTA =====
  var PISTA = { nome: "Interlagos", km: 4.309 };

  // ===== MODELO DE COMBUSTÍVEL =====
  var DENSIDADE_GASOLINA = 0.745;   // kg por litro
  var SEG_POR_KG = 0.0035;          // segundos perdidos por kg, numa volta de 100 s

  // ===== CARROS (valores aproximados) =====
  // cv: potência | kg: peso | tanque: litros | consumo: L/100 km em ritmo de pista
  // base: volta estimada em Interlagos, pista seca ideal, tanque quase vazio (segundos)
  var CARROS = [
    { id: "boxster",  nome: "Porsche 718 Boxster S",          cv: 350,  kg: 1460, tanque: 54,  consumo: 24, base: 118.0 },
    { id: "carrera",  nome: "Porsche 911 Carrera S",          cv: 450,  kg: 1515, tanque: 64,  consumo: 25, base: 112.0 },
    { id: "c8",       nome: "Chevrolet Corvette Stingray C8", cv: 495,  kg: 1530, tanque: 70,  consumo: 28, base: 110.0 },
    { id: "huracan",  nome: "Lamborghini Huracán Evo",        cv: 640,  kg: 1422, tanque: 80,  consumo: 38, base: 107.5 },
    { id: "r8",       nome: "Audi R8 V10 Performance",        cv: 620,  kg: 1670, tanque: 73,  consumo: 36, base: 106.8 },
    { id: "gt4rs",    nome: "Porsche 718 Cayman GT4 RS",      cv: 500,  kg: 1415, tanque: 54,  consumo: 28, base: 106.5 },
    { id: "turbos",   nome: "Porsche 911 Turbo S",            cv: 650,  kg: 1640, tanque: 68,  consumo: 33, base: 105.5 },
    { id: "gt3",      nome: "Porsche 911 GT3",                cv: 510,  kg: 1435, tanque: 64,  consumo: 30, base: 104.8 },
    { id: "812",      nome: "Ferrari 812 Superfast",          cv: 800,  kg: 1525, tanque: 92,  consumo: 45, base: 104.5 },
    { id: "chiron",   nome: "Bugatti Chiron",                 cv: 1500, kg: 1995, tanque: 100, consumo: 55, base: 103.5 },
    { id: "720s",     nome: "McLaren 720S",                   cv: 720,  kg: 1419, tanque: 72,  consumo: 36, base: 102.0 },
    { id: "296",      nome: "Ferrari 296 GTB",                cv: 830,  kg: 1470, tanque: 58,  consumo: 30, base: 101.8 },
    { id: "gt2rs",    nome: "Porsche 911 GT2 RS",             cv: 700,  kg: 1470, tanque: 64,  consumo: 32, base: 101.5 },
    { id: "svj",      nome: "Lamborghini Aventador SVJ",      cv: 770,  kg: 1525, tanque: 90,  consumo: 48, base: 101.0 }
  ];

  // ===== CONDIÇÕES DA PISTA =====
  // mult: multiplicador do tempo de volta | molhada: carros potentes sofrem mais
  var CONDICOES = [
    { id: "seca",    nome: "Seca — pista ideal (25 °C)",           mult: 1.000, molhada: false, desc: "Aderência máxima, pneus na temperatura certa." },
    { id: "fria",    nome: "Seca — pista fria (15 °C)",            mult: 1.015, molhada: false, desc: "Pneus demoram a entrar na janela de temperatura." },
    { id: "quente",  nome: "Seca — pista quente (45 °C)",          mult: 1.012, molhada: false, desc: "Pneus superaquecem e perdem aderência." },
    { id: "umida",   nome: "Úmida — garoa",                        mult: 1.090, molhada: true,  desc: "Pista escorregadia, frenagens mais longas." },
    { id: "chuva",   nome: "Chuva moderada",                       mult: 1.200, molhada: true,  desc: "Acúmulo de água em pontos da pista." },
    { id: "forte",   nome: "Chuva forte",                          mult: 1.350, molhada: true,  desc: "Aquaplanagem e visibilidade ruim." }
  ];

  // ===== FUNÇÕES DO MODELO =====
  function consumoPorVolta(carro) {
    return carro.consumo * PISTA.km / 100;
  }

  function potenciaPorTonelada(carro) {
    return carro.cv / (carro.kg / 1000);
  }

  function multiplicadorCondicao(carro, cond) {
    if (!cond.molhada) return cond.mult;
    // no molhado, quanto mais potência por tonelada, mais difícil usar a força
    var extra = 1 + Math.max(0, potenciaPorTonelada(carro) - 350) / 900;
    return 1 + (cond.mult - 1) * extra;
  }

  // tempo de uma volta que começa com "litrosInicio" no tanque
  function tempoVolta(carro, cond, litrosInicio) {
    var litrosMedios = Math.max(0, litrosInicio - consumoPorVolta(carro) / 2);
    var massa = litrosMedios * DENSIDADE_GASOLINA;
    var efeitoCombustivel = massa * SEG_POR_KG * (carro.base / 100);
    return (carro.base + efeitoCombustivel) * multiplicadorCondicao(carro, cond);
  }

  function formatarTempo(seg) {
    var ms = Math.round(seg * 1000);
    var m = Math.floor(ms / 60000);
    var resto = ms % 60000;
    var s = Math.floor(resto / 1000);
    var mm = resto % 1000;
    return m + ":" + (s < 10 ? "0" : "") + s + "." + ("00" + mm).slice(-3);
  }

  function formatarDiferenca(seg) {
    if (Math.abs(seg) < 0.0005) return "—";
    return (seg > 0 ? "+" : "−") + Math.abs(seg).toFixed(3).replace(".", ",") + " s";
  }

  function num(v, casas) {
    return v.toFixed(casas).replace(".", ",");
  }

  // ===== ELEMENTOS =====
  var $ = function (id) { return document.getElementById(id); };
  var selCarro = $("carro");
  var selCond = $("condicao");
  var rngLitros = $("litros");
  var inpVoltas = $("voltas");

  function carroAtual() {
    for (var i = 0; i < CARROS.length; i++) if (CARROS[i].id === selCarro.value) return CARROS[i];
    return CARROS[0];
  }
  function condAtual() {
    for (var i = 0; i < CONDICOES.length; i++) if (CONDICOES[i].id === selCond.value) return CONDICOES[i];
    return CONDICOES[0];
  }

  // ===== PREENCHER OS SELECTS =====
  CARROS.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.nome;
    selCarro.appendChild(o);
  });
  CONDICOES.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.nome;
    selCond.appendChild(o);
  });

  // ===== GRÁFICO =====
  function desenharGrafico(tempos) {
    var canvas = $("grafico");
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!tempos.length) return;

    var padE = 62, padD = 16, padT = 16, padB = 30;
    var min = Math.min.apply(null, tempos);
    var max = Math.max.apply(null, tempos);
    var folga = Math.max((max - min) * 0.2, 0.15);
    min -= folga; max += folga;
    var gw = w - padE - padD, gh = h - padT - padB;

    function px(i) { return padE + (tempos.length === 1 ? gw / 2 : (gw * i) / (tempos.length - 1)); }
    function py(t) { return padT + gh - ((t - min) / (max - min)) * gh; }

    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#a1a1aa";
    ctx.strokeStyle = "#27272a";
    ctx.lineWidth = 1;
    for (var g = 0; g <= 3; g++) {
      var t = min + ((max - min) * g) / 3;
      var y = py(t);
      ctx.beginPath(); ctx.moveTo(padE, y); ctx.lineTo(w - padD, y); ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(formatarTempo(t), padE - 6, y + 4);
    }

    ctx.textAlign = "center";
    var passo = Math.max(1, Math.ceil(tempos.length / 10));
    for (var i = 0; i < tempos.length; i += passo) ctx.fillText(String(i + 1), px(i), h - 10);

    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    tempos.forEach(function (tv, i) { if (i === 0) ctx.moveTo(px(i), py(tv)); else ctx.lineTo(px(i), py(tv)); });
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    tempos.forEach(function (tv, i) { ctx.beginPath(); ctx.arc(px(i), py(tv), 3.5, 0, Math.PI * 2); ctx.fill(); });
  }

  // ===== ATUALIZAR TELA =====
  var ultimosTempos = [];

  function atualizar() {
    var carro = carroAtual();
    var cond = condAtual();
    var litros = parseInt(rngLitros.value, 10);
    var porVolta = consumoPorVolta(carro);
    var autonomia = Math.floor(litros / porVolta);

    $("litros-valor").textContent = litros + " L";
    $("info-carro").textContent = carro.cv + " cv • " + carro.kg + " kg • " + num(potenciaPorTonelada(carro), 0) + " cv/t";
    $("info-tanque").textContent = "Tanque de " + carro.tanque + " L (" + Math.round((litros / carro.tanque) * 100) + "% cheio)";
    $("info-condicao").textContent = cond.desc;

    var maxVoltas = Math.min(30, Math.max(autonomia, 1));
    inpVoltas.max = maxVoltas;
    var voltas = parseInt(inpVoltas.value, 10);
    if (isNaN(voltas) || voltas < 1) voltas = 1;
    if (voltas > maxVoltas) { voltas = maxVoltas; inpVoltas.value = voltas; }
    $("info-voltas").textContent = "Com " + litros + " L dá para fazer cerca de " + autonomia + " volta" + (autonomia === 1 ? "" : "s") + ".";

    var alerta = $("alerta");
    if (autonomia < 1) {
      alerta.hidden = false;
      alerta.textContent = "Combustível insuficiente para completar uma volta em Interlagos com esse carro. Coloque mais litros.";
    } else {
      alerta.hidden = true;
    }

    // voltas
    var corpo = $("tabela-voltas");
    corpo.innerHTML = "";
    ultimosTempos = [];
    var primeira = 0;
    for (var n = 1; n <= voltas; n++) {
      var inicio = litros - (n - 1) * porVolta;
      var t = tempoVolta(carro, cond, inicio);
      if (n === 1) primeira = t;
      ultimosTempos.push(t);
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + n + "</td>" +
        "<td>" + num(Math.max(inicio, 0), 1) + " L</td>" +
        "<td>" + num(Math.max(inicio, 0) * DENSIDADE_GASOLINA, 1) + " kg</td>" +
        "<td><strong>" + formatarTempo(t) + "</strong></td>" +
        "<td>" + formatarDiferenca(t - primeira) + "</td>";
      corpo.appendChild(tr);
    }

    // resumo
    var ultima = ultimosTempos[ultimosTempos.length - 1];
    var ganhoPorLitro = DENSIDADE_GASOLINA * SEG_POR_KG * (carro.base / 100) * multiplicadorCondicao(carro, cond);
    $("resumo").innerHTML =
      '<div class="item destaque"><span>Primeira volta</span><strong>' + formatarTempo(primeira) + "</strong></div>" +
      '<div class="item"><span>Última volta (' + voltas + ")</span><strong>" + formatarTempo(ultima) + "</strong></div>" +
      '<div class="item"><span>Consumo por volta</span><strong>' + num(porVolta, 2) + " L</strong></div>" +
      '<div class="item"><span>Autonomia</span><strong>' + autonomia + " volta" + (autonomia === 1 ? "" : "s") + "</strong></div>" +
      '<div class="item"><span>Peso do combustível</span><strong>' + num(litros * DENSIDADE_GASOLINA, 1) + " kg</strong></div>" +
      '<div class="item"><span>Ganho por litro gasto</span><strong>' + num(ganhoPorLitro, 3) + " s</strong></div>";

    desenharGrafico(ultimosTempos);
    atualizarRanking(carro, cond, litros);
  }

  function atualizarRanking(carroSel, cond, litros) {
    var pct = litros / carroSel.tanque;
    $("sub-ranking").textContent =
      "Primeira volta em condição \"" + cond.nome + "\", com o tanque de cada carro no mesmo nível do carro escolhido (" +
      Math.round(pct * 100) + "%).";

    var lista = CARROS.map(function (c) {
      var litrosC = Math.max(1, Math.round(c.tanque * pct));
      return { carro: c, litros: litrosC, tempo: tempoVolta(c, cond, litrosC) };
    }).sort(function (a, b) { return a.tempo - b.tempo; });

    var melhor = lista[0].tempo;
    var corpo = $("ranking");
    corpo.innerHTML = "";
    lista.forEach(function (item, i) {
      var tr = document.createElement("tr");
      tr.setAttribute("data-id", item.carro.id);
      if (item.carro.id === carroSel.id) tr.className = "selecionado";
      tr.innerHTML =
        "<td>" + (i + 1) + "</td>" +
        "<td>" + item.carro.nome + "</td>" +
        "<td>" + item.carro.cv + " cv</td>" +
        "<td>" + item.carro.kg + " kg</td>" +
        "<td>" + item.carro.tanque + " L</td>" +
        "<td><strong>" + formatarTempo(item.tempo) + "</strong></td>" +
        "<td>" + formatarDiferenca(item.tempo - melhor) + "</td>";
      corpo.appendChild(tr);
    });
  }

  // ===== EVENTOS =====
  selCarro.addEventListener("change", function () {
    var c = carroAtual();
    rngLitros.max = c.tanque;
    rngLitros.value = c.tanque;   // começa com o tanque cheio
    atualizar();
  });
  selCond.addEventListener("change", atualizar);
  rngLitros.addEventListener("input", atualizar);
  inpVoltas.addEventListener("input", atualizar);

  $("ranking").addEventListener("click", function (ev) {
    var tr = ev.target.closest ? ev.target.closest("tr[data-id]") : null;
    if (!tr) return;
    selCarro.value = tr.getAttribute("data-id");
    selCarro.dispatchEvent(new Event("change"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  var temporizador;
  window.addEventListener("resize", function () {
    clearTimeout(temporizador);
    temporizador = setTimeout(function () { desenharGrafico(ultimosTempos); }, 150);
  });

  // ===== INÍCIO =====
  selCarro.value = "boxster";   // começa pelo 718 Boxster
  selCarro.dispatchEvent(new Event("change"));
})();