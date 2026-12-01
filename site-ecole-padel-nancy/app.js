(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};

  /* ---------- Cookies et mesure d'audience ---------- */
  var banner = document.getElementById("cookies");
  var KEY = "consentement-mesure";

  function lireChoix() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function ecrireChoix(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* navigation privée : on continue */ }
  }

  var outilsCharges = false;
  function chargerOutils() {
    if (outilsCharges) return;
    outilsCharges = true;

    if (cfg.googleAnalyticsId) {
      var g = document.createElement("script");
      g.async = true;
      g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.googleAnalyticsId);
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", cfg.googleAnalyticsId);
    }

    if (cfg.clarityId) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", encodeURIComponent(cfg.clarityId));
    }

    if (cfg.vercelAnalytics) {
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
      var v = document.createElement("script");
      v.defer = true;
      v.src = "/_vercel/insights/script.js";
      document.head.appendChild(v);
    }
  }

  function afficherBandeau(oui) { if (banner) banner.classList.toggle("show", oui); }

  var choix = lireChoix();
  if (choix === "oui") { chargerOutils(); }
  else if (choix !== "non") { afficherBandeau(true); }

  var bYes = document.getElementById("cookies-yes");
  var bNo = document.getElementById("cookies-no");
  var bOpen = document.getElementById("cookies-open");
  if (bYes) bYes.addEventListener("click", function () { ecrireChoix("oui"); afficherBandeau(false); chargerOutils(); });
  if (bNo) bNo.addEventListener("click", function () { ecrireChoix("non"); afficherBandeau(false); });
  if (bOpen) bOpen.addEventListener("click", function (e) { e.preventDefault(); afficherBandeau(true); });

  /* ---------- Formulaire de pré-inscription ---------- */
  var form = document.getElementById("form");
  var msg = document.getElementById("msg");
  var bouton = document.getElementById("envoyer");

  function montrer(type, texte) {
    msg.className = "msg " + type;
    msg.textContent = texte;
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "msg";

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      if (data.get("site_web")) { return; } // champ piège rempli par un robot : on ignore

      var corps = {
        prenom: (data.get("prenom") || "").trim(),
        email: (data.get("email") || "").trim(),
        niveau: data.get("niveau"),
        classement: (data.get("classement") || "").trim(),
        parcours: data.get("parcours"),
        club: data.get("club"),
        creneaux: data.getAll("creneaux"),
        prix: data.get("prix"),
        consentement: true,
        date: new Date().toISOString()
      };

      if (!cfg.formEndpoint) {
        montrer("info", "Le formulaire n’est pas encore branché à un outil d’enregistrement : rien n’a été envoyé ni conservé.");
        return;
      }

      bouton.disabled = true;
      fetch(cfg.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(corps)
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        form.reset();
        montrer("ok", "Merci, votre pré-inscription est bien enregistrée. Je reviens vers vous par e-mail dès que les premiers groupes se forment.");
      }).catch(function () {
        montrer("err", "L’envoi n’a pas fonctionné. Vous pouvez réessayer dans quelques instants.");
      }).then(function () { bouton.disabled = false; });
    });
  }
})();
