/* PIMPELLE — small script, no library, no tracking / petit script, aucune bibliothèque, aucun suivi */
(function () {
  "use strict";

  /* Phone menu / Menu du téléphone */
  var btn = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  if (btn && nav) {
    var setMenu = function (open) { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
    });
  }

  /* Phone call bar: steps aside while the quick request button is on screen
     Barre d'appel : se retire quand le bouton de la demande rapide est à l'écran */
  var bar = document.querySelector(".callbar"), quick = document.querySelector(".quick button");
  if (bar && quick && window.IntersectionObserver) {
    new IntersectionObserver(function (e) { bar.classList.toggle("away", e[e.length - 1].isIntersecting); }).observe(quick);
  }

  /* How often: every switch on the page shows the same choice
     Fréquence : chaque choix de la page montre la même chose */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t.name || t.name.indexOf("freq") !== 0) return;
    document.querySelectorAll('input[type="radio"][name^="freq"][value="' + t.value + '"]').forEach(function (r) { r.checked = true; });
  });

  /* Before / after slider — Comparaison avant / après */
  document.querySelectorAll(".compare input").forEach(function (range) {
    range.addEventListener("input", function () { range.parentNode.style.setProperty("--p", range.value + "%"); });
  });

  /* Gallery viewer / Agrandir une photo */
  var viewer = document.querySelector(".viewer");
  if (viewer && viewer.showModal) {
    var zooms = Array.prototype.slice.call(document.querySelectorAll(".zoom")), now = 0;
    var show = function (n) {
      now = (n + zooms.length) % zooms.length;
      var img = zooms[now].querySelector("img"), big = viewer.querySelector("img");
      big.src = img.getAttribute("src");
      big.alt = img.alt;
      viewer.querySelector("p").textContent = img.alt + " (" + (now + 1) + " / " + zooms.length + ")";
    };
    zooms.forEach(function (z, i) { z.addEventListener("click", function () { show(i); viewer.showModal(); }); });
    viewer.querySelector(".prev").addEventListener("click", function () { show(now - 1); });
    viewer.querySelector(".next").addEventListener("click", function () { show(now + 1); });
    viewer.querySelector(".close").addEventListener("click", function () { viewer.close(); });
    viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("close", function () { zooms[now].focus(); });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(now - 1);
      if (e.key === "ArrowRight") show(now + 1);
    });
  }

  /* Quote form / Formulaire de soumission
     - action="https://..." : the form is sent to your form service.
     - action="mailto:..."  : the visitor's email app opens with the message ready. */
  var form = document.querySelector("form.quote");
  if (form) {
    form.noValidate = true;
    /* Service chosen on another page / Service choisi sur une autre page (?project=...) */
    var asked = new URLSearchParams(location.search).get("project");
    Array.prototype.forEach.call(form.elements.project.options, function (o) { if (asked && (o.value === asked || o.dataset.id === asked)) o.selected = true; });
    var status = form.querySelector(".status");
    var setError = function (field, text) {
      var id = field.id + "-error", p = document.getElementById(id);
      /* hidden, not removed: the page must not move under a click / caché, pas enlevé : la page ne doit pas bouger */
      if (!text) { if (p) p.style.visibility = "hidden"; field.removeAttribute("aria-invalid"); field.removeAttribute("aria-describedby"); return; }
      if (!p) { p = document.createElement("p"); p.id = id; p.className = "error"; field.closest(".field").appendChild(p); }
      p.textContent = text; p.style.visibility = "";
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", id);
    };
    var check = function (field) {
      var v = field.validity;
      setError(field, v.valid ? "" : v.typeMismatch ? form.dataset.email : form.dataset.required);
      return v.valid;
    };
    form.querySelectorAll("[required]").forEach(function (f) {
      f.addEventListener("change", function () { if (f.hasAttribute("aria-invalid")) check(f); });
    });
    form.addEventListener("submit", function (e) {
      var bad = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (f) { return !check(f); });
      if (bad.length) { e.preventDefault(); bad[0].focus(); return; }
      if (form.elements.website.value) { e.preventDefault(); return; } /* robot */
      var action = form.getAttribute("action");
      if (action.indexOf("mailto:") === 0) {
        e.preventDefault();
        var lines = [];
        form.querySelectorAll("[data-label]").forEach(function (f) { if (f.value) lines.push(f.dataset.label + " : " + f.value); });
        location.href = action + "?subject=" + encodeURIComponent(form.dataset.subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
        status.textContent = form.dataset.mail;
      }
    });
  }
})();
