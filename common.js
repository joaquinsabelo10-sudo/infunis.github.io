document.addEventListener("DOMContentLoaded", function() {
    // --- Carga dinámica del Header ---
    const headerElement = document.getElementById("main-header");
    if (headerElement) {
        // Determina la ruta correcta para header.html
        const isSubfolder = window.location.pathname.includes('/universidades/');
        const headerPath = isSubfolder ? '../header.html' : 'header.html';

        fetch(headerPath)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`No se pudo cargar el ${headerPath}`);
                }
                return response.text();
            })
            .then(data => {
                headerElement.innerHTML = data;
                // Después de cargar el header, ajustamos las rutas
                const logoImg = document.getElementById('logo-img');
                if (logoImg) {
                    const logoPath = isSubfolder ? '../INFUNIS.png' : 'INFUNIS.png';
                    logoImg.src = logoPath;
                }

                if (isSubfolder) {
                    document.querySelectorAll('#main-header nav a').forEach(link => {
                        const href = link.getAttribute('href');
                        if (href && !href.startsWith('http') && !href.startsWith('#')) {
                            link.setAttribute('href', `..${href}`);
                        }
                    });
                }
            })
            .catch(error => console.error('Error al cargar el header:', error));
    }

    // --- Inicialización del Acordeón (se ejecuta en todas las páginas) ---
    inicializarAcordeon();
    
    // --- Script para el acordeón ---
    function inicializarAcordeon() {
        const accordionHeaders = document.querySelectorAll('.accordion-header');

        accordionHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const currentItem = header.parentElement;

                // Cierra otros items abiertos para un comportamiento de acordeón clásico
                document.querySelectorAll('.accordion-item.active').forEach(openItem => {
                    if (openItem !== currentItem) {
                        openItem.classList.remove('active');
                        openItem.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
                    }
                });

                // Abre o cierra el item actual
                currentItem.classList.toggle('active');
                header.setAttribute('aria-expanded', currentItem.classList.contains('active'));
            });
        });
    }
});