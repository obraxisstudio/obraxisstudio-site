/* Petit script des sites exemples d'Obraxis Studio : aucune bibliothèque, aucun suivi.
   - menu du téléphone
   - heures du jour et « ouvert maintenant » (tableau des heures)
   - formulaire d'exemple : vérifie les champs, mais n'envoie RIEN (site de démonstration) */
(function () {
  "use strict";

  /* Menu du téléphone */
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById(btn ? btn.getAttribute("aria-controls") : "");
  if (btn && nav) {
    var set = function (open) { nav.classList.toggle("ouvert", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", function () { set(!nav.classList.contains("ouvert")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("ouvert")) { set(false); btn.focus(); }
    });
  }

  /* Heures : la ligne d'aujourd'hui est mise en valeur ; le statut dit si c'est ouvert.
     Chaque ligne : data-jour="0" (dimanche) à "6", data-heures="7-17" ou rien si fermé. */
  var table = document.querySelector("table[data-heures]");
  if (table) {
    var now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    var rows = table.querySelectorAll("tr[data-jour]"), today = null;
    rows.forEach(function (r) { if (Number(r.dataset.jour) === day) today = r; });
    if (today) {
      today.classList.add("aujourdhui");
      var mark = document.createElement("span");
      mark.className = "auj"; mark.textContent = table.dataset.aujourdhui;
      today.querySelector("th").appendChild(document.createTextNode(" "));
      today.querySelector("th").appendChild(mark);
    }
    var statut = document.querySelector("[data-statut]");
    if (statut && today) {
      var span = (today.dataset.heures || "").split("-").map(Number), open = span.length === 2 && h >= span[0] && h < span[1];
      statut.textContent = open ? statut.dataset.ouvert.replace("{h}", table.dataset.format === "en" ? ((span[1] % 12) || 12) + (span[1] < 12 ? " a.m." : " p.m.") : span[1] + " h") : statut.dataset.ferme;
      statut.classList.toggle("ferme", !open);
    }
  }

  /* Formulaire d'exemple */
  document.querySelectorAll("form.demande").forEach(function (form) {
    form.noValidate = true;
    var status = form.querySelector(".statut-form");
    var setError = function (field, text) {
      var id = field.id + "-erreur", p = document.getElementById(id);
      if (!text) { if (p) p.hidden = true; field.removeAttribute("aria-invalid"); return; }
      if (!p) { p = document.createElement("p"); p.id = id; p.className = "erreur"; field.closest(".champ").appendChild(p); }
      p.textContent = text; p.hidden = false;
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", ((field.getAttribute("aria-describedby") || "").replace(id, "") + " " + id).trim());
    };
    var check = function (f) {
      var v = f.validity;
      setError(f, v.valid ? "" : v.typeMismatch ? form.dataset.courriel : form.dataset.requis);
      return v.valid;
    };
    form.querySelectorAll("[required]").forEach(function (f) {
      f.addEventListener("change", function () { if (f.hasAttribute("aria-invalid")) check(f); });
    });
    /* Choix venu d'un lien (?service=...) */
    var asked = new URLSearchParams(location.search).get("service"), sel = form.querySelector("select[data-choix]");
    if (asked && sel) Array.prototype.forEach.call(sel.options, function (o) { if (o.dataset.id === asked) o.selected = true; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (f) { return !check(f); });
      if (bad.length) { bad[0].focus(); status.textContent = ""; return; }
      if (form.elements.site && form.elements.site.value) return; /* robot */
      status.textContent = form.dataset.demo;
      status.classList.add("ok");
    });
  });
})();
