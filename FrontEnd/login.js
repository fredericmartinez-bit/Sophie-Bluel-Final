// Ce fichier lit les identifiants du formulaire et demande la connexion à l’API.
// querySelector et getElementById retrouvent les éléments dans la page.
const form = document.querySelector("form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// submit correspond à l’envoi du formulaire ; async permet d’utiliser await.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Bloque le rechargement de la page

  const user = {
    email: emailInput.value,
    password: passwordInput.value,
  };

  try {
    // POST envoie l’e-mail et le mot de passe ; JSON.stringify prépare le JSON.
    // await attend la réponse avant de poursuivre.
    const response = await fetch("http://localhost:5678/api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    if (response.ok) {
      // Une réponse acceptée contient le token : la clé de connexion du serveur.
      const data = await response.json();
      // localStorage garde cette clé pour les actions sur la page d’accueil.
      localStorage.setItem("token", data.token);
      window.location.href = "index.html"; // Redirection vers l'accueil
    } else {
      // Des identifiants refusés donnent un message visible à l’utilisateur.
      alert("Erreur dans l’identifiant ou le mot de passe");
    }
  } catch (error) {
    // Ici, une erreur technique est écrite dans la console du navigateur.
    // Ce bloc n’affiche pas de message réseau à l’utilisateur.
    console.error("Erreur :", error);
  }
});
