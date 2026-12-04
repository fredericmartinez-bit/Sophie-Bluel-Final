// Ce fichier lit les identifiants du formulaire et demande la connexion à l’API.
// querySelector et getElementById retrouvent les éléments dans la page.
const form = document.querySelector("form");
// Chaque id correspond à l’attribut id du champ dans login.html.
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// submit correspond à l’envoi du formulaire ; async permet d’utiliser await.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Bloque le rechargement de la page

  // value lit ce que la personne a saisi au moment de l’envoi.
  const user = {
    email: emailInput.value,
    password: passwordInput.value,
  };

  try {
    // POST envoie l’e-mail et le mot de passe ; JSON.stringify prépare le JSON.
    // await attend la réponse avant de poursuivre.
    const response = await fetch("http://localhost:5678/api/users/login", {
      method: "POST",
      // Content-Type indique au serveur que le corps de la demande est du JSON.
      headers: { "Content-Type": "application/json" },
      // body est le contenu envoyé ; stringify transforme l’objet user en texte JSON.
      body: JSON.stringify(user),
    });

    // ok signale un statut HTTP de réussite. Ici, le serveur confirme la connexion.
    if (response.ok) {
      // Une réponse acceptée contient le token : la clé de connexion du serveur.
      // json lit le corps de la réponse ; data devient l’objet reçu du serveur.
      const data = await response.json();
      // localStorage garde cette clé pour les actions sur la page d’accueil.
      // setItem enregistre la valeur sous la clé token, pour les prochaines pages du même site.
      localStorage.setItem("token", data.token);
      // Changer href ouvre la page d’accueil après la connexion.
      window.location.href = "index.html"; // Redirection vers l'accueil
    } else {
      // Des identifiants refusés donnent un message visible à l’utilisateur.
      // alert affiche une boîte de dialogue lorsque les identifiants sont refusés.
      alert("Erreur dans l’identifiant ou le mot de passe");
    }
  } catch (error) {
    // Ici, une erreur technique est écrite dans la console du navigateur.
    // Ce bloc n’affiche pas de message réseau à l’utilisateur.
    // console.error aide à diagnostiquer l’erreur dans les outils du navigateur.
    console.error("Erreur :", error);
  }
});
