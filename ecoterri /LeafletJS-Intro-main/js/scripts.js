// On déclare les coordonnées de Paris
let lat = 48.852969;
let lon = 2.349903;
let limites = [];
let markers = L.markerClusterGroup();

let map = L.map("map", {
    zoom: 13,
    center: [lat, lon]
});

L.tileLayer("https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png", {
    minZoom: 1,
    maxZoom: 20,
    attribution: 'données © <a href="//osm.org/copyright">OpenStreetMap</a>/ODbL - rendu <a href="//openstreetmap.fr">OSM France</a>'
}).addTo(map);

// On charge villes.json
fetch("villes.json")
    .then(data => data.json())
    .then(villes => {
        // On boucle sur les villes
        for(let [ville, contenu] of Object.entries(villes)){
            let coords = [contenu.lat, contenu.lon];
            
            // On charge l'icône du marqueur
            let icone = L.icon({
                iconUrl: "../images/pin.png",
                iconSize: [25,41],
                iconAnchor: [12.5, 41],
                popupAnchor: [0, -41]
            });
            
            // On crée le marqueur pour chaque ville
            let marker = L.marker(coords, {
                icon: icone
            });

            let popup = `<div class="popup">
                            <img src="/images/${contenu.image}" alt="${ville}" width="50" height="50">
                            <div>
                                <h2>${ville}</h2>
                                <p>${contenu.description}</p>
                                <button class="btn-info" onclick="chargerInfoApi('${ville}')">Voir qualité de l'eau</button>
                            </div>
                        </div>`;

            marker.bindPopup(popup);
            limites.push(coords);

            // On ajoute le marqueur au cluster
            markers.addLayer(marker);
        }

        // On ajoute les clusters à la carte
        map.addLayer(markers);

        map.fitBounds(limites);
    });

// Fonction pour charger les données de l'API
function chargerInfoApi(commune) {
    const infoPanel = document.getElementById("info-panel");
    const resultatsDiv = document.getElementById("resultats");
    
    // Afficher le panneau
    infoPanel.classList.remove("hidden");
    resultatsDiv.innerHTML = "<p class='loading'>Chargement des données...</p>";

    fetch(`https://hubeau.eaufrance.fr/api/v1/qualite_eau_potable/resultats_dis?commune_nom=${encodeURIComponent(commune)}&size=100`)
        .then(response => response.json())
        .then(data => {
            if (data.data && data.data.length > 0) {
                afficherResultats(data.data, commune);
            } else {
                resultatsDiv.innerHTML = `<div class='no-data'><p>Aucune donnée disponible pour ${commune}</p></div>`;
            }
        })
        .catch(error => {
            console.error("Erreur API :", error);
            resultatsDiv.innerHTML = `<div class='error'><p>Erreur lors du chargement des données</p></div>`;
        });
}

function afficherResultats(resultats, commune) {
    const div = document.getElementById("resultats");
    div.innerHTML = `<div class='results-header'>
                        <h2>Qualité de l'eau - ${commune}</h2>
                        <p class='result-count'>${resultats.length} paramètre(s) analysé(s)</p>
                     </div>`;

    // Grouper par paramètre
    const parGroupe = {};
    resultats.forEach(r => {
        if (!parGroupe[r.libelle_parametre]) {
            parGroupe[r.libelle_parametre] = [];
        }
        parGroupe[r.libelle_parametre].push(r);
    });

    // Afficher les résultats groupés
    Object.entries(parGroupe).forEach(([parametre, donnees]) => {
        const resultDiv = document.createElement("div");
        resultDiv.className = "result-item";
        
        let html = `<h3>${parametre}</h3>`;
        donnees.forEach(d => {
            const valeur = d.resultat_numerique || 'N/A';
            const unite = d.unite_parametre || '';
            const date = new Date(d.date_analyse).toLocaleDateString('fr-FR');
            
            html += `<div class='data-row'>
                        <span class='label'>Résultat:</span> <span class='value'>${valeur} ${unite}</span>
                        <span class='date'>${date}</span>
                    </div>`;
        });
        
        resultDiv.innerHTML = html;
        div.appendChild(resultDiv);
    });
}

// Fermer le panneau d'informations
document.addEventListener("DOMContentLoaded", () => {
    const closeBtn = document.getElementById("close-btn");
    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            document.getElementById("info-panel").classList.add("hidden");
        });
    }
});
