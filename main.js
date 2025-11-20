document.addEventListener('DOMContentLoaded', function() {
    // Referencias a los elementos del DOM
    const provinciaSelect = document.getElementById('provincia');
    const ciudadSelect = document.getElementById('ciudad');
    const tipoSelect = document.getElementById('tipo');
    const modalidadSelect = document.getElementById('modalidad');
    const resetFiltersBtn = document.getElementById('reset-filters-btn');
    const resultadosContainer = document.getElementById('resultados-container');
    const noResultadosMsg = document.getElementById('no-resultados-msg');

    // Objeto con las ciudades por provincia (puedes expandir esta lista)
    const ciudadesPorProvincia = {
        // Nota: los valores deben coincidir con los datos de las universidades.
        'buenos-aires': ['La Plata', 'Mar del Plata', 'Bahía Blanca', 'Tandil', 'San Martín'],
        'caba': ['Ciudad de Buenos Aires'],
        'catamarca': ['San F. del Valle de Catamarca'],
        'chaco': ['Resistencia'],
        'chubut': ['Comodoro Rivadavia', 'Trelew', 'Puerto Madryn'],
        'cordoba': ['Córdoba', 'Río Cuarto', 'Villa María'],
        'corrientes': ['Corrientes'],
        'entre-rios': ['Paraná', 'Concepción del Uruguay', 'Gualeguaychú'],
        'formosa': ['Formosa'],
        'jujuy': ['San Salvador de Jujuy'],
        'la-pampa': ['Santa Rosa', 'General Pico'],
        'la-rioja': ['La Rioja'],
        'mendoza': ['Mendoza', 'San Rafael'],
        'misiones': ['Posadas', 'Oberá'],
        'neuquen': ['Neuquén'],
        'rio-negro': ['San Carlos de Bariloche', 'Viedma', 'General Roca'],
        'salta': ['Salta'],
        'san-juan': ['San Juan'],
        'san-luis': ['San Luis', 'Villa Mercedes'],
        'santa-cruz': ['Río Gallegos'],
        'santa-fe': ['Santa Fe', 'Rosario', 'Rafaela'],
        'santiago-del-estero': ['Santiago del Estero'],
        'tierra-del-fuego': ['Ushuaia', 'Río Grande'],
        'tucuman': ['San Miguel de Tucumán']
    };

    // Función para actualizar las ciudades
    function actualizarCiudades() {
        const provinciaSeleccionada = provinciaSelect.value;
        
        // Limpiar opciones anteriores
        ciudadSelect.innerHTML = ''; // Limpiamos completamente

        if (provinciaSeleccionada && ciudadesPorProvincia[provinciaSeleccionada]) {
            // Habilitar el select de ciudad
            ciudadSelect.disabled = false;
            
            // Añadir las nuevas ciudades
            const ciudades = ciudadesPorProvincia[provinciaSeleccionada];
            const todasOption = document.createElement('option');
            todasOption.value = "";
            todasOption.textContent = "Todas";
            ciudadSelect.appendChild(todasOption);
            ciudades.forEach(ciudad => {
                const option = document.createElement('option');
                option.value = ciudad.toLowerCase().replace(/ /g, '-');
                option.textContent = ciudad;
                ciudadSelect.appendChild(option);
            });
        } else {
            // Deshabilitar si no hay provincia seleccionada
            ciudadSelect.disabled = true;
            const defaultOption = document.createElement('option');
            defaultOption.value = "";
            defaultOption.textContent = "Selecciona una provincia primero";
            ciudadSelect.appendChild(defaultOption);
        }
    }

    // Evento que se dispara cuando el usuario cambia la provincia
    provinciaSelect.addEventListener('change', actualizarCiudades);

    // Eventos para los otros filtros
    provinciaSelect.addEventListener('change', filtrarUniversidades);
    tipoSelect.addEventListener('change', filtrarUniversidades);
    modalidadSelect.addEventListener('change', filtrarUniversidades);
    ciudadSelect.addEventListener('change', filtrarUniversidades);
    // --- Lógica del Mapa Interactivo con Leaflet ---

    // 1. Inicializar el mapa y centrarlo en Argentina
    // Coordenadas de Argentina: [-38.4161, -63.6167]
    // El número '4' es el nivel de zoom inicial.
    const map = L.map('mapa').setView([-38.4161, -63.6167], 4);

    // 2. Añadir la capa de teselas (el mapa base)
    // Usamos OpenStreetMap, que es gratuito.
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // 3. Datos de las universidades con sus coordenadas
    // Añadimos provincia, tipo y modalidad para poder filtrar
    const universidades = [
        {
            nombre: "Universidad Nacional de Córdoba",
            coords: [-31.4399, -64.1893],
            url: "universidades/unc.html",
            ciudad: "cordoba",
            provincia: "cordoba",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad de Buenos Aires",
            coords: [-34.6083, -58.3731],
            url: "universidades/uba.html",
            ciudad: "ciudad-de-buenos-aires",
            provincia: "caba",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de La Plata",
            coords: [-34.913, -57.951],
            url: "universidades/unlp.html",
            ciudad: "la-plata",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Tucumán",
            coords: [-26.8324, -65.2063],
            url: "universidades/unt.html",
            ciudad: "san-miguel-de-tucuman",
            provincia: "tucuman",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Litoral",
            coords: [-31.640, -60.704],
            url: "universidades/unl.html",
            ciudad: "santa-fe",
            provincia: "santa-fe",
            tipo: "publica",
            modalidad: "hibrida" // Ofrece bastante virtual
        },
        {
            nombre: "Universidad Nacional de Cuyo",
            coords: [-32.898, -68.861],
            url: "universidades/uncuyo.html",
            ciudad: "mendoza",
            provincia: "mendoza",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Nordeste",
            coords: [-27.453, -58.848],
            url: "universidades/unne.html",
            ciudad: "corrientes",
            provincia: "corrientes",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Tecnológica Nacional",
            url: "universidades/utn.html",
            tipo: "publica",
            modalidad: "presencial", // La UTN es mayormente presencial, aunque algunas FR pueden tener ofertas híbridas.
            sedes: [
                { nombre: "FR Buenos Aires", coords: [-34.604, -58.420], provincia: "caba", ciudad: "ciudad-de-buenos-aires" },
                { nombre: "FR Córdoba", coords: [-31.442, -64.194], provincia: "cordoba", ciudad: "cordoba" },
                { nombre: "FR Rosario", coords: [-32.935, -60.658], provincia: "santa-fe", ciudad: "rosario" },
                { nombre: "FR Mendoza", coords: [-32.891, -68.854], provincia: "mendoza", ciudad: "mendoza" },
                { nombre: "FR Santa Fe", coords: [-31.616, -60.674], provincia: "santa-fe", ciudad: "santa-fe" },
                { nombre: "FR Resistencia", coords: [-27.447, -58.999], provincia: "chaco", ciudad: "resistencia" }
            ]
        },
        {
            nombre: "Universidad Nacional de Rosario",
            coords: [-32.957, -60.642],
            url: "universidades/unr.html",
            ciudad: "rosario",
            provincia: "santa-fe",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Río Cuarto",
            coords: [-33.116, -64.298],
            url: "universidades/unrc.html",
            ciudad: "rio-cuarto",
            provincia: "cordoba",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Comahue",
            url: "universidades/uncoma.html",
            tipo: "publica",
            modalidad: "presencial",
            sedes: [
                { nombre: "Sede Central (Neuquén)", coords: [-38.940, -68.060], provincia: "neuquen", ciudad: "neuquen" },
                { nombre: "Asentamiento Universitario San Martín de los Andes", coords: [-40.158, -71.353], provincia: "neuquen", ciudad: "san-martin-de-los-andes" }
            ]
        },
        {
            nombre: "Universidad Nacional de Salta",
            coords: [-24.729, -65.410],
            url: "universidades/unsa.html",
            ciudad: "salta",
            provincia: "salta",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Catamarca",
            coords: [-28.482, -65.782],
            url: "universidades/unca.html",
            ciudad: "san-f-del-valle-de-catamarca",
            provincia: "catamarca",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Lomas de Zamora",
            coords: [-34.772, -58.421],
            url: "universidades/unlz.html",
            ciudad: "lomas-de-zamora",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "hibrida"
        },
        {
            nombre: "Universidad Nacional de Luján",
            coords: [-34.556, -59.130],
            url: "universidades/unlu.html",
            ciudad: "lujan",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de La Pampa",
            coords: [-36.619, -64.276],
            url: "universidades/unlpam.html",
            ciudad: "santa-rosa",
            provincia: "la-pampa",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Misiones",
            coords: [-27.385, -55.917],
            url: "universidades/unam.html",
            ciudad: "posadas",
            provincia: "misiones",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Santiago del Estero",
            coords: [-27.784, -64.259],
            url: "universidades/unse.html",
            ciudad: "santiago-del-estero",
            provincia: "santiago-del-estero",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de San Luis",
            coords: [-33.280, -66.314],
            url: "universidades/unsl.html",
            ciudad: "san-luis",
            provincia: "san-luis",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Entre Ríos",
            coords: [-32.480, -58.235],
            url: "universidades/uner.html",
            ciudad: "concepcion-del-uruguay",
            provincia: "entre-rios",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de San Juan",
            coords: [-31.537, -68.525],
            url: "universidades/unsj.html",
            ciudad: "san-juan",
            provincia: "san-juan",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Jujuy",
            coords: [-24.185, -65.309],
            url: "universidades/unju.html",
            ciudad: "san-salvador-de-jujuy",
            provincia: "jujuy",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Centro de la Provincia de Buenos Aires",
            coords: [-37.321, -59.136],
            url: "universidades/unicen.html",
            ciudad: "tandil",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Mar del Plata",
            coords: [-38.000, -57.550],
            url: "universidades/unmdp.html",
            ciudad: "mar-del-plata",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de la Patagonia San Juan Bosco",
            url: "universidades/unp.html",
            tipo: "publica",
            modalidad: "presencial",
            sedes: [
                { nombre: "Sede Comodoro Rivadavia", coords: [-45.896, -67.498], provincia: "chubut", ciudad: "comodoro-rivadavia" },
                { nombre: "Sede Esquel", coords: [-42.911, -71.313], provincia: "chubut", ciudad: "esquel" },
                { nombre: "Sede Puerto Madryn", coords: [-42.775, -65.035], provincia: "chubut", ciudad: "puerto-madryn" },
                { nombre: "Sede Trelew", coords: [-43.254, -65.308], provincia: "chubut", ciudad: "trelew" }
            ]
        },
        {
            nombre: "Universidad Nacional de Villa María",
            coords: [-32.428, -63.262],
            url: "universidades/unvm.html",
            ciudad: "villa-maria",
            provincia: "cordoba",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Formosa",
            coords: [-26.184, -58.191],
            url: "universidades/unf.html",
            ciudad: "formosa",
            provincia: "formosa",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de La Matanza",
            coords: [-34.670, -58.563],
            url: "universidades/unlam.html",
            ciudad: "san-justo",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Quilmes",
            coords: [-34.707, -58.280],
            url: "universidades/unq.html",
            ciudad: "quilmes",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "virtual" // Fuerte oferta virtual
        },
        {
            nombre: "Universidad Nacional de General Sarmiento",
            coords: [-34.533, -58.706],
            url: "universidades/ungs.html",
            ciudad: "los-polvorines",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de General San Martín",
            coords: [-34.566, -58.513],
            url: "universidades/unsam.html",
            ciudad: "san-martin",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de La Rioja",
            url: "universidades/unlar.html",
            tipo: "publica",
            modalidad: "presencial",
            sedes: [
                { nombre: "Sede Capital", coords: [-29.428, -66.866], provincia: "la-rioja", ciudad: "la-rioja" },
                { nombre: "Sede Chamical", coords: [-30.363, -66.315], provincia: "la-rioja", ciudad: "chamical" },
                { nombre: "Sede Villa Unión", coords: [-29.305, -68.225], provincia: "la-rioja", ciudad: "villa-union" },
                { nombre: "Sede Aimogasta", coords: [-28.558, -66.800], provincia: "la-rioja", ciudad: "aimogasta" },
                { nombre: "Sede Catuna", coords: [-31.016, -66.950], provincia: "la-rioja", ciudad: "catuna" }
            ]
        },
        {
            nombre: "Universidad Nacional de Tres de Febrero",
            coords: [-34.613, -58.530],
            url: "universidades/untref.html",
            ciudad: "caseros",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "hibrida"
        },
        {
            nombre: "Universidad Nacional de Lanús",
            coords: [-34.718, -58.396],
            url: "universidades/unla.html",
            ciudad: "remedios-de-escalada",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Chilecito",
            coords: [-29.162, -67.488],
            url: "universidades/undec.html",
            ciudad: "chilecito",
            provincia: "la-rioja",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Noroeste de la Provincia de Buenos Aires",
            url: "universidades/unnoba.html",
            tipo: "publica",
            modalidad: "presencial",
            sedes: [
                { nombre: "Sede Junín", coords: [-34.585, -60.933], provincia: "buenos-aires", ciudad: "junin" },
                { nombre: "Sede Pergamino", coords: [-33.896, -60.565], provincia: "buenos-aires", ciudad: "pergamino" }
            ]
        },
        {
            nombre: "Universidad Nacional de Río Negro",
            url: "universidades/unrn.html",
            tipo: "publica",
            modalidad: "presencial",
            sedes: [
                { nombre: "Sede Alto Valle y Valle Medio", coords: [-39.033, -67.583], provincia: "rio-negro", ciudad: "general-roca" }, // General Roca
                { nombre: "Sede Andina", coords: [-41.133, -71.300], provincia: "rio-negro", ciudad: "san-carlos-de-bariloche" }, // Bariloche
                { nombre: "Sede Atlántica (Rectorado)", coords: [-40.812, -62.996], provincia: "rio-negro", ciudad: "viedma" } // Viedma
            ]
        },
        {
            nombre: "Universidad Nacional de Moreno",
            coords: [-34.652, -58.792],
            url: "universidades/unm.html",
            ciudad: "moreno",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Villa Mercedes",
            coords: [-33.676, -65.457],
            url: "universidades/unvime.html",
            ciudad: "villa-mercedes",
            provincia: "san-luis",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Avellaneda",
            coords: [-34.663, -58.364],
            url: "universidades/undav.html",
            ciudad: "avellaneda",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "hibrida"
        },
        {
            nombre: "Universidad Nacional del Oeste",
            coords: [-34.658, -58.704],
            url: "universidades/uno.html",
            ciudad: "merlo",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Tierra del Fuego",
            coords: [-54.807, -68.318],
            url: "universidades/untdf.html",
            ciudad: "ushuaia",
            provincia: "tierra-del-fuego",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional Arturo Jauretche",
            coords: [-34.802, -58.280],
            url: "universidades/unaj.html",
            ciudad: "florencio-varela",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de José C. Paz",
            coords: [-34.515, -58.752],
            url: "universidades/unpaz.html",
            ciudad: "jose-c-paz",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de los Comechingones",
            coords: [-32.340, -65.014],
            url: "universidades/unlc.html",
            ciudad: "merlo",
            provincia: "san-luis",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad de la Defensa Nacional",
            coords: [-34.598, -58.371],
            url: "universidades/undef.html",
            ciudad: "ciudad-de-buenos-aires",
            provincia: "caba",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Hurlingham",
            coords: [-34.597, -58.643],
            url: "universidades/unahur.html",
            ciudad: "hurlingham",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Rafaela",
            coords: [-31.250, -61.490],
            url: "universidades/unraf.html",
            ciudad: "rafaela",
            provincia: "santa-fe",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Alto Uruguay",
            coords: [-27.724, -54.900],
            url: "universidades/unau.html",
            ciudad: "san-vicente",
            provincia: "misiones",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional Guillermo Brown",
            coords: [-34.808, -58.390],
            url: "universidades/unab.html",
            ciudad: "adrogue",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Pedagógica Nacional",
            coords: [-34.599, -58.403],
            url: "universidades/unipe.html",
            ciudad: "ciudad-de-buenos-aires",
            provincia: "caba",
            tipo: "publica",
            modalidad: "hibrida"
        },
        {
            nombre: "Universidad Nacional Raúl Scalabrini Ortiz",
            coords: [-34.450, -58.915],
            url: "universidades/unso.html",
            ciudad: "san-isidro",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de San Antonio de Areco",
            coords: [-34.248, -59.472],
            url: "universidades/unsada.html",
            ciudad: "san-antonio-de-areco",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional del Delta",
            coords: [-34.425, -58.579],
            url: "universidades/undelta.html",
            ciudad: "tigre",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional de Ezeiza",
            coords: [-34.833, -58.523],
            url: "universidades/upe.html",
            ciudad: "ezeiza",
            provincia: "buenos-aires",
            tipo: "publica",
            modalidad: "presencial"
        },
        {
            nombre: "Universidad Nacional Madres de Plaza de Mayo",
            coords: [-34.607, -58.369],
            url: "universidades/unma.html",
            ciudad: "ciudad-de-buenos-aires",
            provincia: "caba",
            tipo: "publica",
            modalidad: "presencial"
        }
    ];

    // 4. Añadir un marcador para cada universidad
    const markers = []; // Array para guardar todos los marcadores

    universidades.forEach(uni => {
        if (uni.coords) { // Para universidades con una sola sede
            const marker = L.marker(uni.coords).addTo(map);
            marker.bindPopup(`<b>${uni.nombre}</b><br><a href="${uni.url}" target="_blank" rel="noopener noreferrer">Ver carreras</a>`);
            marker.options.data = uni; // Guardamos los datos de la uni en el marcador
            markers.push(marker);
        } else if (uni.sedes) { // Para universidades con múltiples sedes
            uni.sedes.forEach(sede => {
                const marker = L.marker(sede.coords).addTo(map);
                marker.bindPopup(`<b>${uni.nombre}</b><br>${sede.nombre}<br><a href="${uni.url}" target="_blank" rel="noopener noreferrer">Ver carreras</a>`);
                // Combinamos datos de la uni principal y de la sede
                marker.options.data = { ...uni, ...sede };
                delete marker.options.data.sedes; // Limpiamos para no anidar
                markers.push(marker);
            });
        }
    });

    // 5. Función para filtrar los marcadores
    function filtrarUniversidades() {
        const provincia = provinciaSelect.value;
        const tipo = tipoSelect.value;
        const modalidad = modalidadSelect.value;
        const ciudad = ciudadSelect.value;

        let universidadesVisibles = [];

        markers.forEach(marker => {
            const data = marker.options.data;
            let visible = true;

            // Comprobar filtro de provincia
            if (provincia && data.provincia !== provincia) {
                visible = false;
            }

            // Comprobar filtro de tipo
            if (tipo && data.tipo !== tipo) {
                visible = false;
            }

            // Comprobar filtro de modalidad
            if (modalidad && data.modalidad !== modalidad) {
                visible = false;
            }

            // Comprobar filtro de ciudad
            if (ciudad && data.ciudad !== ciudad) {
                visible = false;
            }

            // Mostrar u ocultar el marcador
            if (visible) {
                marker.addTo(map);
                universidadesVisibles.push(data);
            } else {
                marker.remove();
            }
        });

        // Renderizar la lista de resultados
        renderizarResultados(universidadesVisibles);
    }

    // Función para renderizar la lista de resultados en tarjetas
    function renderizarResultados(universidades) {
        resultadosContainer.innerHTML = ''; // Limpiar resultados anteriores

        if (universidades.length === 0) {
            noResultadosMsg.style.display = 'block';
        } else {
            noResultadosMsg.style.display = 'none';
            // Usamos un Set para evitar duplicados si una universidad tiene varias sedes que cumplen el filtro
            const universidadesUnicas = [...new Map(universidades.map(uni => [uni.nombre, uni])).values()];

            universidadesUnicas.forEach(uni => {
                const card = document.createElement('article');
                card.className = 'universidad-card';

                // Creamos un contenedor para los botones para un mejor estilo
                card.innerHTML = `
                    <h4>${uni.nombre}</h4>
                    <div class="card-buttons">
                        <a href="${uni.url}" class="button" target="_blank" rel="noopener noreferrer">Ver Carreras</a>
                    </div>
                `;
                resultadosContainer.appendChild(card);
            });
        }
    }

    // 6. Botón para limpiar filtros
    resetFiltersBtn.addEventListener('click', () => {
        provinciaSelect.value = "";
        tipoSelect.value = "publica"; // Volvemos al default
        modalidadSelect.value = "";
        actualizarCiudades(); // Para resetear el select de ciudad
        filtrarUniversidades(); // Aplicamos el filtro para mostrar todo de nuevo
    });

    // Carga inicial de resultados (muestra todas)
    filtrarUniversidades();

    // --- Lógica para el título principal como enlace ---
    const mainTitle = document.getElementById('main-title');
    if (mainTitle) {
        mainTitle.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

});