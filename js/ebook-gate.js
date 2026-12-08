/* ebook-gate.js
 * Pede o e-mail da pessoa para liberar o e-book + telemetria gratuitos.
 *
 * COMO USAR (no final do <body> de cada página, ex.: index.html):
 *   <script src="js/ebook-gate.js"></script>        <- na raiz
 *   <script src="../js/ebook-gate.js"></script>     <- dentro de pages/
 *
 * O script fica em js/ebook-gate.js e o PDF em ebook/ (na raiz do repositório).
 *
 * Qualquer botão/link com o atributo data-ebook abre o pop-up:
 *   <a href="#" class="btn btn-primario" data-ebook>Baixar E-book Grátis</a>
 *
 * O formulário .form-simulado da página materiais.html também é aproveitado.
 */
(function () {
  "use strict";

  // ===== CONFIGURAÇÕES (mude aqui) =====
  var CONFIG = {
    // Caminho do PDF a partir da raiz do repositório (pasta ebook/).
    nomePdf: "ebook/engenhariadesoftwarenoautomobilismo-ediçãoiniciante.pdf",
    // Opcional: endereço para receber os e-mails (ex.: Formspree). Vazio = não envia.
    endpoint: "",
    // Abre o pop-up sozinho na primeira visita?
    abrirSozinho: true,
    atrasoMs: 5000
  };

  var CHAVE_EMAIL = "vsp_email_ebook";
  var CHAVE_FECHADO = "vsp_popup_fechado";
  var scriptSrc = document.currentScript ? document.currentScript.src : location.href;
  var urlEbook = new URL("../" + encodeURI(CONFIG.nomePdf), scriptSrc).href;

  function ler(chave, storage) {
    try { return (storage || localStorage).getItem(chave); } catch (e) { return null; }
  }
  function gravar(chave, valor, storage) {
    try { (storage || localStorage).setItem(chave, valor); } catch (e) { /* ignora */ }
  }

  // ===== ESTILO (usa as cores do site) =====
  var estilo = document.createElement("style");
  estilo.textContent =
    ".eg-fundo{position:fixed;inset:0;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999}" +
    ".eg-fundo.eg-aberto{display:flex}" +
    ".eg-caixa{background:#18181b;color:#f4f4f5;border:1px solid #27272a;border-top:4px solid #dc2626;border-radius:12px;max-width:440px;width:100%;padding:28px;position:relative;font-family:inherit}" +
    ".eg-caixa h2{margin:0 0 10px;font-size:1.35rem}" +
    ".eg-caixa p{margin:0 0 16px;color:#a1a1aa;line-height:1.5}" +
    ".eg-caixa input{width:100%;padding:12px;border-radius:8px;border:1px solid #27272a;background:#0a0a0a;color:#f4f4f5;font-size:1rem;box-sizing:border-box;margin-bottom:12px}" +
    ".eg-caixa input:focus{outline:2px solid #ef4444}" +
    ".eg-btn{display:block;width:100%;padding:12px;border:0;border-radius:8px;background:#dc2626;color:#fff;font-weight:700;font-size:1rem;cursor:pointer;text-align:center;text-decoration:none;box-sizing:border-box}" +
    ".eg-btn:hover{background:#991b1b}" +
    ".eg-fechar{position:absolute;top:8px;right:12px;background:none;border:0;color:#a1a1aa;font-size:1.6rem;cursor:pointer}" +
    ".eg-erro{color:#ef4444;font-size:.9rem;min-height:1.2em;margin:-4px 0 8px}";
  document.head.appendChild(estilo);

  // ===== POP-UP =====
  var fundo = document.createElement("div");
  fundo.className = "eg-fundo";
  fundo.setAttribute("role", "dialog");
  fundo.setAttribute("aria-modal", "true");
  fundo.innerHTML =
    '<div class="eg-caixa">' +
      '<button type="button" class="eg-fechar" aria-label="Fechar">&times;</button>' +
      '<div class="eg-pedido">' +
        "<h2>E-book + Telemetria 100% grátis</h2>" +
        "<p>O e-book e a telemetria são de graça! Coloque seu e-mail abaixo e o download é liberado na hora.</p>" +
        '<form novalidate>' +
          '<input type="email" name="email" placeholder="voce@exemplo.com" autocomplete="email" required>' +
          '<div class="eg-erro" aria-live="polite"></div>' +
          '<button type="submit" class="eg-btn">Liberar download</button>' +
        "</form>" +
      "</div>" +
      '<div class="eg-liberado" hidden>' +
        "<h2>Liberado! 🏁</h2>" +
        "<p>Obrigado! Seu e-book já pode ser baixado.</p>" +
        '<a class="eg-btn eg-download" href="' + urlEbook + '" download>Baixar E-book</a>' +
      "</div>" +
    "</div>";
  document.body.appendChild(fundo);

  var pedido = fundo.querySelector(".eg-pedido");
  var liberado = fundo.querySelector(".eg-liberado");
  var form = fundo.querySelector("form");
  var campo = form.elements.email;
  var erro = fundo.querySelector(".eg-erro");

  function mostrarEstado() {
    var jaTem = !!ler(CHAVE_EMAIL);
    pedido.hidden = jaTem;
    liberado.hidden = !jaTem;
  }
  function abrir() {
    mostrarEstado();
    fundo.classList.add("eg-aberto");
    if (!ler(CHAVE_EMAIL)) campo.focus();
  }
  function fechar() {
    fundo.classList.remove("eg-aberto");
    gravar(CHAVE_FECHADO, "1", sessionStorage);
  }

  function emailValido(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function enviar(email) {
    if (!CONFIG.endpoint) return;
    try {
      fetch(CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email, origem: location.href })
      }).catch(function () { /* não trava o download se falhar */ });
    } catch (e) { /* ignora */ }
  }

  function liberar(email) {
    gravar(CHAVE_EMAIL, email);
    enviar(email);
    abrir();
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var email = campo.value.trim();
    if (!emailValido(email)) {
      erro.textContent = "Digite um e-mail válido.";
      campo.focus();
      return;
    }
    erro.textContent = "";
    liberar(email);
  });

  fundo.querySelector(".eg-fechar").addEventListener("click", fechar);
  fundo.addEventListener("click", function (ev) { if (ev.target === fundo) fechar(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") fechar(); });

  // Botões/links com data-ebook abrem o pop-up
  document.addEventListener("click", function (ev) {
    var alvo = ev.target.closest ? ev.target.closest("[data-ebook]") : null;
    if (alvo) {
      ev.preventDefault();
      abrir();
    }
  });

  // Baixa o PDF na hora (sem passar pelo pop-up)
  function baixarAgora() {
    var a = document.createElement("a");
    a.href = urlEbook;
    a.download = "";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Formulário da página materiais.html (.form-simulado): valida e baixa o PDF direto
  var formPagina = document.querySelector("form.form-simulado");
  if (formPagina) {
    formPagina.removeAttribute("onsubmit");
    var msg = document.createElement("p");
    msg.setAttribute("aria-live", "polite");
    msg.style.cssText = "margin:12px 0 0;font-weight:600";
    formPagina.appendChild(msg);

    formPagina.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = formPagina.elements.email ? formPagina.elements.email.value.trim() : "";
      if (!emailValido(email)) {
        msg.style.color = "#ef4444";
        msg.textContent = "Digite um e-mail válido.";
        return;
      }
      gravar(CHAVE_EMAIL, email);
      enviar(email);
      baixarAgora();
      msg.style.color = "#22c55e";
      msg.innerHTML = 'Download iniciado! 🏁 Se não começar, <a href="' + urlEbook + '" download>clique aqui</a>.';
    });
  }

  // Abre sozinho na primeira visita (se ainda não deixou e-mail nem fechou)
  if (CONFIG.abrirSozinho && !ler(CHAVE_EMAIL) && !ler(CHAVE_FECHADO, sessionStorage)) {
    setTimeout(abrir, CONFIG.atrasoMs);
  }
})();