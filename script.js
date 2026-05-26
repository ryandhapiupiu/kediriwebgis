const kediriCenter = [-7.8166, 112.0119];

const schools = [
  {
    name: "SD Negeri Banjaran 1",
    address: "Jl. Banjaran, Kec. Kota, Kota Kediri",
    type: "SD",
    coords: [-7.8089, 112.0188]
  },
  {
    name: "SD Negeri Mojoroto 2",
    address: "Jl. Veteran, Mojoroto, Kota Kediri",
    type: "SD",
    coords: [-7.8137, 111.9946]
  },
  {
    name: "SD Negeri Dandangan 3",
    address: "Jl. Dandangan, Kec. Kota, Kota Kediri",
    type: "SD",
    coords: [-7.8211, 112.0154]
  },
  {
    name: "SD Negeri Pesantren 4",
    address: "Jl. Mauni, Pesantren, Kota Kediri",
    type: "SD",
    coords: [-7.8302, 112.0311]
  },
  {
    name: "SD Negeri Sukorame 5",
    address: "Jl. Himalaya, Sukorame, Kota Kediri",
    type: "SD",
    coords: [-7.7994, 111.9989]
  },
  {
    name: "SMP Negeri 1 Kediri",
    address: "Jl. Diponegoro, Pocanan, Kota Kediri",
    type: "SMP",
    coords: [-7.8162, 112.0149]
  },
  {
    name: "SMP Negeri 2 Kediri",
    address: "Jl. Veteran, Mojoroto, Kota Kediri",
    type: "SMP",
    coords: [-7.8117, 111.9998]
  },
  {
    name: "SMP Negeri 3 Kediri",
    address: "Jl. Joyoboyo, Kota Kediri",
    type: "SMP",
    coords: [-7.8243, 112.0095]
  },
  {
    name: "SMP Negeri 4 Kediri",
    address: "Jl. Penanggungan, Bandar Lor, Kota Kediri",
    type: "SMP",
    coords: [-7.8064, 112.0062]
  },
  {
    name: "SMP Negeri 5 Kediri",
    address: "Jl. Semampir, Kota Kediri",
    type: "SMP",
    coords: [-7.7897, 112.0186]
  },
  {
    name: "SMA Negeri 1 Kediri",
    address: "Jl. Veteran, Mojoroto, Kota Kediri",
    type: "SMA",
    coords: [-7.8149, 111.9974]
  },
  {
    name: "SMA Negeri 2 Kediri",
    address: "Jl. Veteran, Mojoroto, Kota Kediri",
    type: "SMA",
    coords: [-7.8099, 111.9957]
  },
  {
    name: "SMA Negeri 3 Kediri",
    address: "Jl. Mauni, Pesantren, Kota Kediri",
    type: "SMA",
    coords: [-7.8285, 112.0297]
  },
  {
    name: "SMA Negeri 4 Kediri",
    address: "Jl. Sersan Suharmaji, Manisrenggo, Kota Kediri",
    type: "SMA",
    coords: [-7.8359, 112.0432]
  },
  {
    name: "SMA Negeri 5 Kediri",
    address: "Jl. Selomangleng, Pojok, Kota Kediri",
    type: "SMA",
    coords: [-7.8126, 111.9798]
  }
];

const typeConfig = {
  SD: {
    className: "pin-sd",
    icon: "fa-school"
  },
  SMP: {
    className: "pin-smp",
    icon: "fa-school-flag"
  },
  SMA: {
    className: "pin-sma",
    icon: "fa-building-columns"
  }
};

const map = L.map("map", {
  zoomControl: true
}).setView(kediriCenter, 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const markerLayers = {};
const activeTypes = new Set(["SD", "SMP", "SMA"]);
let selectedMarker = null;

function makeSchoolIcon(type) {
  const config = typeConfig[type];

  return L.divIcon({
    className: "school-marker",
    html: `<span class="school-pin ${config.className}"><i class="fa-solid ${config.icon}"></i></span>`,
    iconSize: [40, 40],
    iconAnchor: [20, 38],
    popupAnchor: [0, -34]
  });
}

function popupTemplate(school) {
  return `
    <article class="popup-card">
      <h3>${school.name}</h3>
      <p><strong>Alamat:</strong> ${school.address}</p>
      <p><strong>Jenis sekolah:</strong> ${school.type}</p>
      <span class="popup-badge ${school.type}">
        <i class="fa-solid ${typeConfig[school.type].icon}"></i>
        ${school.type}
      </span>
    </article>
  `;
}

function currentSchools() {
  const sortMode = document.getElementById("sortSelect").value;
  const visibleSchools = schools.filter((school) => activeTypes.has(school.type));

  if (sortMode === "name") {
    return visibleSchools.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (sortMode === "type") {
    return visibleSchools.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
  }

  return visibleSchools;
}

function renderMarkers() {
  Object.values(markerLayers).forEach((marker) => marker.remove());
  Object.keys(markerLayers).forEach((key) => delete markerLayers[key]);

  currentSchools().forEach((school) => {
    const marker = L.marker(school.coords, {
      icon: makeSchoolIcon(school.type),
      title: school.name
    }).bindPopup(popupTemplate(school));

    marker.on("click", () => {
      selectedMarker = marker;
    });

    marker.addTo(map);
    markerLayers[school.name] = marker;
  });
}

function fitVisibleMarkers() {
  const markers = Object.values(markerLayers);

  if (!markers.length) {
    map.setView(kediriCenter, 13);
    return;
  }

  const group = L.featureGroup(markers);
  map.fitBounds(group.getBounds().pad(0.18), {
    maxZoom: 14
  });
}

document.querySelectorAll(".legend-item input").forEach((checkbox) => {
  checkbox.addEventListener("change", (event) => {
    const type = event.target.value;

    if (event.target.checked) {
      activeTypes.add(type);
    } else {
      activeTypes.delete(type);
    }

    renderMarkers();
    fitVisibleMarkers();
  });
});

document.getElementById("sortSelect").addEventListener("change", () => {
  renderMarkers();
});

document.getElementById("searchBtn").addEventListener("click", () => {
  fitVisibleMarkers();
});

document.getElementById("favoriteBtn").addEventListener("click", () => {
  const smanOne = markerLayers["SMA Negeri 1 Kediri"];

  if (smanOne) {
    map.setView(smanOne.getLatLng(), 16);
    smanOne.openPopup();
    selectedMarker = smanOne;
  }
});

document.getElementById("routeBtn").addEventListener("click", () => {
  const target = selectedMarker || Object.values(markerLayers)[0];

  if (!target) {
    return;
  }

  const { lat, lng } = target.getLatLng();
  const routeUrl = `https://www.openstreetmap.org/directions?from=&to=${lat}%2C${lng}`;
  window.open(routeUrl, "_blank", "noopener");
});

renderMarkers();
