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
}).addTo(map);

fetch("villes.json")
    .then(data => data.json())
    .then(villes => {
        for(let [ville, contenu] of Object.entries(villes)){
            let coords = [contenu.lat, contenu.lon];
            
            let icone = L.icon({
                iconUrl: "./js/image/gps.png",
                iconSize: [48,48],
                iconAnchor: [12.5, 41],
                popupAnchor: [0, -41]
            });
            
            let marker = L.marker(coords, {
                icon: icone
            });

            let popup = `<div class="popup">
                            <img src="/images/${contenu.image}" alt="${ville}" width="50" height="50">
                            <div>
                                <h2>${ville}</h2>
                                <p>${contenu.description}</p>
                                <button class="btn-info" onclick="chargerInfoApi('${ville}')">voir information sur la ville</button>
                            </div>
                        </div>`;

            marker.bindPopup(popup);
            limites.push(coords);

            markers.addLayer(marker);
        }

        map.addLayer(markers);

        map.fitBounds(limites);
    });

window.villesData = null;

fetch("villes.json")
    .then(data => data.json())
    .then(villes => {
        window.villesData = villes; 
        
    });


function chargerInfoApi(ville) {
    const info = window.villesData[ville];
    
    let panel = document.getElementById('ville-panel');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'ville-panel';
        panel.className = 'ville-panel';
        document.body.appendChild(panel);
    }
    

    panel.innerHTML = `
        <div class="panel-header">
            <h2>${ville}</h2>
            <button class="close-btn" onclick="fermerPanel()">&times;</button>
        </div>
        <div class="panel-content">
            <div alt="${ville}">
            <div class="info-grid">
                <div class="info-item">
                    <strong>Code commune:</strong>
                    <span>${info.code_commune}</span>
                </div>
                <div class="info-item">
                    <strong>Latitude:</strong>
                    <span>${info.lat}</span>
                </div>
                <div class="info-item">
                    <strong>Longitude:</strong>
                    <span>${info.lon}</span>
                </div>
            </div>
            <p class="description">${info.description}</p>
        </div>
    `;
    
    

}
