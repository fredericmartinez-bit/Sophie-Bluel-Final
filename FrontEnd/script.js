// Ce fichier gère la galerie et les actions de la personne connectée.
// L’API fournit les données ; le DOM correspond aux éléments de la page.
// urlApi contient l’adresse du service qui fournit les travaux.
const urlApi = "http://localhost:5678/api/works";
// document représente la page ; querySelector retrouve ici la classe .gallery.
const gallery = document.querySelector(".gallery");
// On garde la liste en mémoire pour l’affichage et les filtres.
let allWorks = [];

// 1. Récupérer les travaux
// async permet à la fonction d’utiliser await pour attendre une opération.
async function getWorks() {
  try {
    // fetch envoie la demande ; await attend la réponse du serveur.
    const response = await fetch(urlApi);
    // json transforme les données reçues en objets JavaScript.
    allWorks = await response.json();
    displayWorks(allWorks);
  // catch reçoit une erreur rencontrée pendant les opérations du try.
  } catch (error) {
    console.error("Erreur works :", error);
  }
}

function resetActiveBtn() {
  // On retire l’ancien bouton sélectionné avant d’en activer un autre.
  const allBtns = document.querySelectorAll(".filter-btn");
  // querySelectorAll retrouve tous les boutons ; forEach agit sur chacun.
  allBtns.forEach((b) => b.classList.remove("active"));
}

// 2. Afficher les travaux dans la galerie
function displayWorks(works) {
  if (!gallery) return;
  // On remplace l’affichage pour éviter d’ajouter les mêmes images deux fois.
  gallery.innerHTML = "";
  // forEach répète ce bloc pour chaque projet ; work désigne le projet en cours.
  works.forEach((work) => {
    // createElement prépare les éléments ; appendChild les ajoute à la page.
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    const figcaption = document.createElement("figcaption");
    // src contient l’adresse de l’image ; alt fournit une description textuelle.
    img.src = work.imageUrl;
    img.alt = work.title;
    // La légende est du texte affiché sous la photo.
    figcaption.innerText = work.title;
    figure.appendChild(img);
    figure.appendChild(figcaption);
    gallery.appendChild(figure);
  });
}

// 3. Récupérer les catégories
async function getCategories() {
  try {
    const response = await fetch("http://localhost:5678/api/categories");
    const categories = await response.json();
    // Les données servent ensuite à fabriquer les boutons de catégories.
    displayCategories(categories);
  } catch (error) {
    console.error("Erreur categories :", error);
  }
}

// 4. Afficher les boutons filtres
function displayCategories(categories) {
  const filtersContainer = document.querySelector(".filters");
  if (!filtersContainer) return;

  const btnAll = document.createElement("button");
  // Tous réaffiche la liste complète conservée dans allWorks.
  btnAll.innerText = "Tous";
  // classList ajoute ou retire une classe utilisée par le CSS.
  btnAll.classList.add("filter-btn", "active");
  filtersContainer.appendChild(btnAll);

  // L’écouteur de clic choisit le bouton Tous et réaffiche la liste entière.
  btnAll.addEventListener("click", () => {
    resetActiveBtn();
    btnAll.classList.add("active");
    displayWorks(allWorks);
  });

  // On fabrique un bouton pour chacune des catégories renvoyées par le serveur.
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.innerText = category.name;
    btn.classList.add("filter-btn");
    filtersContainer.appendChild(btn);
    // addEventListener exécute ce bloc lorsque le visiteur clique.
    btn.addEventListener("click", () => {
      resetActiveBtn();
      btn.classList.add("active");
      // filter garde les projets de la catégorie choisie, sans nouvel appel API.
      const filteredWorks = allWorks.filter(
        // w est un projet ; === compare sa catégorie à celle du bouton choisi.
        (w) => w.categoryId === category.id,
      );
      displayWorks(filteredWorks);
    });
  });
}

// Ces deux appels lancent le chargement initial des travaux et des catégories.
getWorks();
getCategories();

// =================================================== //
// === PARTIE ADMIN === //
// =================================================== //
// getItem relit la valeur stockée sous la clé token pour ce site.
const token = localStorage.getItem("token");

// Le token conservé dans le navigateur permet de retrouver le mode édition.
// Le serveur vérifie aussi ce token lors des actions protégées.
if (token) {
  const loginLink = document.querySelector("a[href='login.html']");
  // Ce contrôle évite de manipuler un lien qui ne serait pas présent.
  if (loginLink) {
    loginLink.innerText = "logout";
    loginLink.addEventListener("click", (e) => {
      // preventDefault empêche la navigation habituelle du lien.
      e.preventDefault();
      // La déconnexion retire le token, puis remet l’interface visiteur.
      localStorage.removeItem("token");
      window.location.reload();
    });
  }

  const filters = document.querySelector(".filters");
  // display:none masque le conteneur sans le supprimer du HTML.
  if (filters) filters.style.display = "none";

  const body = document.querySelector("body");
  // Ces éléments sont créés uniquement pour l’affichage du mode édition.
  const topBar = document.createElement("div");
  topBar.className = "top-bar";
  topBar.innerHTML = `<p><i class="fa-regular fa-pen-to-square"></i> Mode édition</p>`;
  // Cette classe applique les espacements propres à l’accueil connecté.
  body.classList.add("edition-mode");
  // prepend place le bandeau avant les autres éléments du body.
  body.prepend(topBar);

  const titleProject = document.querySelector("#portfolio h2");
  // Ce lien est construit en JavaScript, puis placé à côté de Mes Projets.
  const editBtn = document.createElement("a");
  editBtn.innerHTML = '<i class="fa-regular fa-pen-to-square"></i> modifier';
  editBtn.href = "#";
  // Le CSS place le lien à côté du titre sans déplacer son centrage.
  editBtn.className = "edit-projects";
  if (titleProject) titleProject.appendChild(editBtn);

  // On retrouve les éléments déjà présents dans l’unique fenêtre HTML.
  const modal = document.querySelector("#modal");
  // Cette classe choisit les dimensions de la vue galerie ou du formulaire.
  const modalWrapper = document.querySelector(".modal-wrapper");
  const closeModalBtn = document.querySelector(".close-modal");
  const btnAddPhoto = document.querySelector(".btn-add-photo");
  const returnBtn = document.querySelector(".return-modal");
  const galleryView = document.querySelector("#modal-gallery-view");
  const addView = document.querySelector("#modal-add-view");

  const closeFunc = () => {
    // La même fenêtre est cachée et remise sur sa vue galerie.
    modal.style.display = "none";
    modalWrapper.classList.remove("is-upload");
    // flex organise la galerie en colonne ; none cache le formulaire d’ajout.
    galleryView.style.display = "flex";
    addView.style.display = "none";
    if (returnBtn) returnBtn.style.display = "none";
  };

  if (editBtn) {
    editBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // On remplit la galerie de la fenêtre avec la liste à jour.
      generateModalGallery(allWorks);
      // flex rend la modale visible avec le centrage défini dans le CSS.
      modal.style.display = "flex";
    });
  }

  if (btnAddPhoto) {
    // La fenêtre garde deux vues : la galerie et le formulaire d’ajout.
    btnAddPhoto.addEventListener("click", () => {
      modalWrapper.classList.add("is-upload");
      galleryView.style.display = "none";
      addView.style.display = "block";
      if (returnBtn) returnBtn.style.display = "block";
    });
  }

  // La flèche revient à la première vue sans créer une autre fenêtre.
  if (returnBtn) {
    returnBtn.addEventListener("click", () => {
      modalWrapper.classList.remove("is-upload");
      addView.style.display = "none";
      galleryView.style.display = "flex";
      returnBtn.style.display = "none";
    });
  }

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeFunc);
  // target est l’élément réellement cliqué : seul le fond extérieur ferme ici la fenêtre.
  window.addEventListener("click", (e) => {
    if (e.target === modal) closeFunc();
  });

  // 7. REMPLIR LES CATÉGORIES
  async function fillCategories() {
    const select = document.querySelector("#category");
    // On arrête la fonction si la liste de catégories n’est pas dans la page.
    if (!select) return;
    try {
      const response = await fetch("http://localhost:5678/api/categories");
      const cats = await response.json();
      // Chaque catégorie reçue devient une option du formulaire.
      // On commence par une option vide : aucune catégorie n’est choisie au départ.
      select.innerHTML = '<option value=""></option>';
      cats.forEach((c) => {
        const opt = document.createElement("option");
        // value conserve l’identifiant envoyé au serveur ; innerText affiche le nom.
        opt.value = c.id;
        opt.innerText = c.name;
        select.appendChild(opt);
      });
    } catch (err) {
      console.error(err);
    }
  }
  fillCategories();

  // 8. PREVIEW & FORM
  // Chaque constante retrouve un champ ou un élément de l’aperçu.
  const fileInput = document.querySelector("#photo-upload");
  const imgPreview = document.querySelector("#img-preview");
  const labelUpload = document.querySelector(".btn-upload");
  const iconImage = document.querySelector(".icon-image");
  const pSize = document.querySelector(".add-photo-container p");
  const titleInput = document.querySelector("#title");
  const categorySelect = document.querySelector("#category");
  const btnValidate = document.querySelector(".btn-validate");
  const formError = document.querySelector("#add-photo-error");
  // Garde une erreur de fichier visible même si le titre ou la catégorie change.
  let imageError = "";

  // Remet la zone de choix d’image à son état de départ.
  function resetImagePreview() {
    imgPreview.removeAttribute("src");
    imgPreview.style.display = "none";
    if (labelUpload) labelUpload.style.display = "block";
    if (iconImage) iconImage.style.display = "block";
    if (pSize) pSize.style.display = "block";
  }

  // textContent affiche un texte ; hidden permet de montrer ou cacher le message.
  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = message === "";
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      // files contient les fichiers choisis ; [0] désigne le premier.
      const file = fileInput.files[0];
      imageError = "";
      // Respecte les formats et la limite de poids annoncés dans le formulaire.
      // 4 * 1024 * 1024 correspond ici à la limite de 4 Mo en octets.
      if (file && !["image/jpeg", "image/png"].includes(file.type)) {
        imageError = "Choisissez une image JPG ou PNG.";
      } else if (file && file.size > 4 * 1024 * 1024) {
        imageError = "L’image dépasse 4 Mo. Choisissez une image plus légère.";
      }
      if (imageError) {
        fileInput.value = "";
        resetImagePreview();
        checkForm();
        return;
      }
      if (!file) resetImagePreview();
      if (file) {
        // FileReader lit l’image choisie pour afficher un aperçu avant l’envoi.
        const reader = new FileReader();
        // onload s’exécute lorsque la lecture de l’image est terminée.
        reader.onload = (e) => {
          // Ignore une lecture ancienne si l’utilisateur a déjà choisi un autre fichier.
          if (fileInput.files[0] !== file) return;
          imgPreview.src = e.target.result;
          imgPreview.style.display = "block";
          if (labelUpload) labelUpload.style.display = "none";
          if (iconImage) iconImage.style.display = "none";
          if (pSize) pSize.style.display = "none";
        };
        // Cette lecture prépare un aperçu local ; elle n’envoie pas encore la photo à l’API.
        reader.readAsDataURL(file);
      }
      checkForm();
    });
  }

  function checkForm() {
    // trim retire les espaces : un titre composé seulement d’espaces est vide.
    // Ce tableau rassemble les champs manquants pour construire le message.
    const missingFields = [];
    if (!fileInput.files[0]) missingFields.push("une image");
    if (!titleInput.value.trim()) missingFields.push("un titre");
    if (!categorySelect.value) missingFields.push("une catégorie");

    // Aucun champ ne doit manquer et l’image choisie doit être acceptée.
    const complete = missingFields.length === 0 && imageError === "";
    if (complete) {
      // On rend le bouton utilisable et la classe active lui donne sa couleur verte.
      btnValidate.removeAttribute("disabled");
      btnValidate.classList.add("active");
    } else {
      // Un formulaire incomplet garde le bouton désactivé.
      btnValidate.setAttribute("disabled", "true");
      btnValidate.classList.remove("active");
    }
    // Le bouton désactivé est accompagné d’une explication visible.
    // join rassemble les noms des champs en une phrase séparée par des virgules.
    showFormError(
      imageError || (complete ? "" : `Veuillez compléter le formulaire : ${missingFields.join(", ")}.`),
    );
    // La fonction renvoie true si tous les champs sont présents, sinon false.
    return complete;
  }

  // input surveille la saisie ; change surveille le choix dans la liste.
  if (titleInput) titleInput.addEventListener("input", checkForm);
  if (categorySelect) categorySelect.addEventListener("change", checkForm);

  const form = document.querySelector("#add-photo-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      // preventDefault évite le rechargement normal du formulaire.
      e.preventDefault();
      // On arrête l’envoi si le formulaire n’est pas complet.
      if (!checkForm()) return;

      // FormData rassemble l’image et les textes dans une seule demande.
      const fd = new FormData();
      // append ajoute un champ ; ces noms sont ceux attendus par l’API.
      fd.append("image", fileInput.files[0]);
      fd.append("title", titleInput.value.trim());
      fd.append("category", categorySelect.value);
      try {
        const res = await fetch("http://localhost:5678/api/works", {
          method: "POST",
          // Bearer transmet le token que le serveur doit vérifier.
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });

        // Une réponse refusée ne ferme pas la fenêtre : on explique l’erreur.
        // ok vaut true pour une réponse HTTP de 200 à 299. Le signe ! veut dire non.
        if (!res.ok) {
          showFormError(
            // 401 ou 403 donnent ici un message invitant à se reconnecter.
            res.status === 401 || res.status === 403
              ? "Votre connexion a expiré. Reconnectez-vous."
              : "L’ajout a été refusé. Vérifiez les informations et réessayez.",
          );
          return;
        }

        // L’API renvoie le projet enregistré, avec son identifiant et son image.
        const newWork = await res.json();
        // Les filtres comparent des identifiants numériques.
        newWork.categoryId = Number(newWork.categoryId);
        // push ajoute le projet enregistré à la liste déjà chargée.
        allWorks.push(newWork);

        // On actualise immédiatement les DEUX galeries avec la même liste.
        // Aucun rechargement de page ni seconde requête GET n’est nécessaire.
        // La même liste met à jour le portfolio et les miniatures de la fenêtre.
        displayWorks(allWorks);
        generateModalGallery(allWorks);
        alert("Ajouté !");
        closeFunc();

        // Le formulaire revient à son état de départ après un ajout réussi.
        // reset remet les champs à leurs valeurs de départ.
        form.reset();
        showFormError("");
        btnValidate.setAttribute("disabled", "true");
        btnValidate.classList.remove("active");
        imageError = "";
        resetImagePreview();
      } catch (error) {
        // catch traite notamment une coupure réseau ou un serveur inaccessible.
        showFormError("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.");
        console.error("Erreur ajout :", error);
      }
    });
  }
}

// Cette fonction construit les images et les commandes de suppression de la modale.
function generateModalGallery(works) {
  const modalGallery = document.querySelector(".modal-gallery");
  if (!modalGallery) return;
  modalGallery.innerHTML = "";
  // On reconstruit les miniatures à partir de la liste des projets à jour.
  works.forEach((work) => {
    const figure = document.createElement("figure");
    figure.classList.add("modal-figure");
    const img = document.createElement("img");
    img.src = work.imageUrl;
    const icon = document.createElement("i");
    icon.className = "fa-solid fa-trash-can delete-icon";
    // Ce gestionnaire est appelé au clic sur la poubelle de ce projet.
    icon.onclick = async () => {
      // confirm renvoie true si la personne confirme la suppression.
      if (confirm("Supprimer ?")) {
        // Le texte entre accents graves insère work.id dans l’adresse de la demande.
        const res = await fetch(`http://localhost:5678/api/works/${work.id}`, {
          // DELETE demande au serveur de supprimer le projet dont l’identifiant est dans l’adresse.
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (res.ok) {
          // La miniature est retirée seulement après la réussite de la suppression.
          // remove retire uniquement cet élément du DOM ; l’API a déjà traité la suppression.
          figure.remove();
          // On relit ensuite les projets pour actualiser la galerie principale.
          getWorks();
        }
      }
    };
    figure.appendChild(img);
    figure.appendChild(icon);
    modalGallery.appendChild(figure);
  });
}
