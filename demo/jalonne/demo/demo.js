/* Démo en ligne : le formulaire ne part jamais. */
(function () {
  var form = document.querySelector("form.quote");
  if (!form) return;
  var fr = document.documentElement.lang === "fr";
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) return;
    form.querySelector(".status").textContent = fr
      ? "Démo : rien n’a été envoyé. Dans votre site, ce bouton ouvre le courriel du visiteur ou envoie à votre service de formulaire."
      : "Demo: nothing was sent. On your site, this button opens the visitor’s email app or sends to your form service.";
  });
})();
