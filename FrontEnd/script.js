// Ce fichier gère la galerie et les actions de la personne connectée.
// L’API fournit les données ; le DOM correspond aux éléments de la page.
const urlApi = "http://localhost:5678/api/works";
const gallery = document.querySelector(".gallery");
// On garde la liste en mémoire pour l’affichage et les filtres.
let allWorks = [];

// 1. Récupérer les travaux
async function getWorks() {
  try {
    // fetch envoie la demande ; await attend la réponse du serveur.
    const response = await fetch(urlApi);
    // json transforme les données reçues en objets JavaScript.
    allWorks = await response.json();
    displayWorks(allWorks);
  } catch (error) {
    console.error("Erreur works :", error);
  }
}

function resetActiveBtn() {
  // On retire l’ancien bouton sélectionné avant d’en activer un autre.
  const allBtns = document.querySelectorAll(".filter-btn");
  allBtns.forEach((b) => b.classList.remove("active"));
}

// 2. Afficher les travaux dans la galerie
function displayWorks(works) {
  if (!gallery) return;
  // On remplace l’affichage pour éviter d’ajouter les mêmes images deux fois.
  gallery.innerHTML = "";
  works.forEach((work) => {
    // createElement prépare les éléments ; appendChild les ajoute à la page.
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    const figcaption = document.createElement("figcaption");
    img.src = work.imageUrl;
    img.alt = work.title;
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
  btnAll.classList.add("filter-btn", "active");
  filtersContainer.appendChild(btnAll);

  btnAll.addEventListener("click", () => {
    resetActiveBtn();
    btnAll.classList.add("active");
    displayWorks(allWorks);
  });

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
        (w) => w.categoryId === category.id,
      );
      displayWorks(filteredWorks);
    });
  });
}

getWorks();
getCategories();

// =================================================== //
// === PARTIE ADMIN === //
// =================================================== //
const token = localStorage.getItem("token");

// Le token conservé dans le navigateur permet de retrouver le mode édition.
// Le serveur vérifie aussi ce token lors des actions protégées.
if (token) {
  const loginLink = document.querySelector("a[href='login.html']");
  if (loginLink) {
    loginLink.innerText = "logout";
    loginLink.addEventListener("click", (e) => {
      e.preventDefault();
      // La déconnexion retire le token, puis remet l’interface visiteur.
      localStorage.removeItem("token");
      window.location.reload();
    });
  }

  const filters = document.querySelector(".filters");
  if (filters) filters.style.display = "none";

  const body = document.querySelector("body");
  // Ces éléments sont créés uniquement pour l’affichage du mode édition.
  const topBar = document.createElement("div");
  topBar.className = "top-bar";
  topBar.innerHTML = `<p><i class="fa-regular fa-pen-to-square"></i> Mode édition</p>`;
  topBar.style.cssText =
    "background-color:black;color:white;text-align:center;padding:10px;width:100%;";
  body.prepend(topBar);

  const titleProject = document.querySelector("#portfolio h2");
  const editBtn = document.createElement("a");
  editBtn.innerHTML = '<i class="fa-regular fa-pen-to-square"></i> modifier';
  editBtn.href = "#";
  editBtn.style.cssText =
    "margin-left:20px;font-size:14px;color:black;text-decoration:none;";
  if (titleProject) titleProject.appendChild(editBtn);

  const modal = document.querySelector("#modal");
  const closeModalBtn = document.querySelector(".close-modal");
  const btnAddPhoto = document.querySelector(".btn-add-photo");
  const returnBtn = document.querySelector(".return-modal");
  const galleryView = document.querySelector("#modal-gallery-view");
  const addView = document.querySelector("#modal-add-view");

  const closeFunc = () => {
    // La même fenêtre est cachée et remise sur sa vue galerie.
    modal.style.display = "none";
    galleryView.style.display = "block";
    addView.style.display = "none";
    if (returnBtn) returnBtn.style.display = "none";
  };

  if (editBtn) {
    editBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // On remplit la galerie de la fenêtre avec la liste à jour.
      generateModalGallery(allWorks);
      modal.style.display = "flex";
    });
  }

  if (btnAddPhoto) {
    // La fenêtre garde deux vues : la galerie et le formulaire d’ajout.
    btnAddPhoto.addEventListener("click", () => {
      galleryView.style.display = "none";
      addView.style.display = "block";
      if (returnBtn) returnBtn.style.display = "block";
    });
  }

  if (returnBtn) {
    returnBtn.addEventListener("click", () => {
      addView.style.display = "none";
      galleryView.style.display = "block";
      returnBtn.style.display = "none";
    });
  }

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeFunc);
  window.addEventListener("click", (e) => {
    if (e.target === modal) closeFunc();
  });

  // 7. REMPLIR LES CATÉGORIES
  async function fillCategories() {
    const select = document.querySelector("#category");
    if (!select) return;
    try {
      const response = await fetch("http://localhost:5678/api/categories");
      const cats = await response.json();
      // Chaque catégorie reçue devient une option du formulaire.
      select.innerHTML = '<option value=""></option>';
      cats.forEach((c) => {
        const opt = document.createElement("option");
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
  const fileInput = document.querySelector("#photo-upload");
  const imgPreview = document.querySelector("#img-preview");
  const labelUpload = document.querySelector(".btn-upload");
  const iconImage = document.querySelector(".icon-image");
  const pSize = document.querySelector(".add-photo-container p");
  const titleInput = document.querySelector("#title");
  const categorySelect = document.querySelector("#category");
  const btnValidate = document.querySelector(".btn-validate");
  const formError = document.querySelector("#add-photo-error");

  // textContent affiche un texte ; hidden permet de montrer ou cacher le message.
  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = message === "";
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (file) {
        // FileReader lit l’image choisie pour afficher un aperçu avant l’envoi.
        const reader = new FileReader();
        reader.onload = (e) => {
          imgPreview.src = e.target.result;
          imgPreview.style.display = "block";
          if (labelUpload) labelUpload.style.display = "none";
          if (iconImage) iconImage.style.display = "none";
          if (pSize) pSize.style.display = "none";
        };
        reader.readAsDataURL(file);
      }
      checkForm();
    });
  }

  function checkForm() {
    // trim retire les espaces : un titre composé seulement d’espaces est vide.
    const missingFields = [];
    if (!fileInput.files[0]) missingFields.push("une image");
    if (!titleInput.value.trim()) missingFields.push("un titre");
    if (!categorySelect.value) missingFields.push("une catégorie");

    const complete = missingFields.length === 0;
    if (complete) {
      btnValidate.removeAttribute("disabled");
      btnValidate.classList.add("active");
    } else {
      btnValidate.setAttribute("disabled", "true");
      btnValidate.classList.remove("active");
    }
    // Le bouton désactivé est accompagné d’une explication visible.
    showFormError(
      complete ? "" : `Veuillez compléter le formulaire : ${missingFields.join(", ")}.`,
    );
    return complete;
  }

  if (titleInput) titleInput.addEventListener("input", checkForm);
  if (categorySelect) categorySelect.addEventListener("change", checkForm);

  const form = document.querySelector("#add-photo-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      // preventDefault évite le rechargement normal du formulaire.
      e.preventDefault();
      if (!checkForm()) return;

      // FormData rassemble l’image et les textes dans une seule demande.
      const fd = new FormData();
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
        if (!res.ok) {
          showFormError(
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
        allWorks.push(newWork);

        // On actualise immédiatement les DEUX galeries avec la même liste.
        // Aucun rechargement de page ni seconde requête GET n’est nécessaire.
        displayWorks(allWorks);
        generateModalGallery(allWorks);
        alert("Ajouté !");
        closeFunc();

        // Le formulaire revient à son état de départ après un ajout réussi.
        form.reset();
        showFormError("");
        btnValidate.setAttribute("disabled", "true");
        btnValidate.classList.remove("active");
        imgPreview.style.display = "none";
        if (labelUpload) labelUpload.style.display = "block";
        if (iconImage) iconImage.style.display = "block";
        if (pSize) pSize.style.display = "block";
      } catch (error) {
        // catch traite notamment une coupure réseau ou un serveur inaccessible.
        showFormError("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.");
        console.error("Erreur ajout :", error);
      }
    });
  }
}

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
    icon.onclick = async () => {
      if (confirm("Supprimer ?")) {
        const res = await fetch(`http://localhost:5678/api/works/${work.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (res.ok) {
          // La miniature est retirée seulement après la réussite de la suppression.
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
