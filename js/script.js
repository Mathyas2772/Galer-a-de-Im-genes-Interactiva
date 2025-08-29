// Selección de elementos
const filters = document.querySelectorAll('.filtros li a');
const images = document.querySelectorAll('#galeria .imagen');
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modal-img');
const closeBtn = document.querySelector('.close');
const favoriteBtn = document.getElementById('favorite-btn');

// Estado inicial
window.addEventListener('load', () => {
    const savedFavorites = JSON.parse(localStorage.getItem('favorites')) || [];
    savedFavorites.forEach(id => {
        document.querySelector(`#galeria .imagen[data-id="${id}"]`).classList.add('favorite');
    });
    document.querySelector('.filtros li a[data-filter="all"]').click();
});

// Variables de estado
let selectedFaction = 'all'; // Facción seleccionada, inicialmente 'all'
let showFavoritesOnly = false; // Estado de favoritos, inicialmente desactivado

// Función para aplicar los filtros
function applyFilters() {
    images.forEach((image) => {
        const tag = image.dataset.tag; // Facción de la imagen
        const isFavorite = image.classList.contains('favorite'); // ¿Es favorita?
        
        // Condición 1: Coincide con la facción seleccionada (o 'all')
        const matchesFaction = selectedFaction === 'all' || tag === selectedFaction;
        
        // Condición 2: Si "Favoritos" está activado, solo muestra favoritas
        const matchesFavorites = !showFavoritesOnly || isFavorite;
        
        // Mostrar la imagen si cumple ambas condiciones
        if (matchesFaction && matchesFavorites) {
            image.style.display = 'block';
        } else {
            image.style.display = 'none';
        }
    });
}

// Evento para los filtros de facción
filters.forEach((filter) => {
    if (filter.dataset.filter !== 'favorites') { // Excluir el botón de favoritos
        filter.addEventListener('click', (e) => {
            e.preventDefault();
            selectedFaction = filter.dataset.filter; // Actualizar facción seleccionada
            filters.forEach(f => {
                if (f.dataset.filter !== 'favorites') f.classList.remove('selected');
            });
            filter.classList.add('selected'); // Resaltar botón seleccionado
            applyFilters(); // Aplicar filtros
        });
    }
});

// Evento para el toggle de favoritos
const favoritesFilter = document.querySelector('.filtros li a[data-filter="favorites"]');
favoritesFilter.addEventListener('click', (e) => {
    e.preventDefault();
    showFavoritesOnly = !showFavoritesOnly; // Alternar estado de favoritos
    favoritesFilter.classList.toggle('selected', showFavoritesOnly); // Resaltar o no
    applyFilters(); // Aplicar filtros
});

// Evento para modal
let clickTimeout = null;

images.forEach((image) => {
    const imgElement = image.querySelector('img');
    imgElement.addEventListener('click', (e) => {
        if (clickTimeout) {
            clearTimeout(clickTimeout);
            clickTimeout = null;
            return;
        }
        clickTimeout = setTimeout(() => {
            modal.classList.add('active');
            setTimeout(() => {
                modalImg.src = imgElement.src;
                modalImg.alt = imgElement.alt;
                if (image.classList.contains('favorite')) {
                    favoriteBtn.classList.add('active');
                } else {
                    favoriteBtn.classList.remove('active');
                }
                images.forEach(img => img.classList.add('modal-open'));
            }, 10);
            clickTimeout = null;
        }, 150);
    });

    imgElement.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (clickTimeout) {
            clearTimeout(clickTimeout);
        }
        if (!image.classList.contains('favorite')) {
            image.classList.add('favorite');
            const heart = image.querySelector('.small-favorite-icon');
            if (heart) {
                heart.classList.add('animate-add');
                setTimeout(() => heart.classList.remove('animate-add'), 500);
            }
            saveFavorites();
            if (modal.classList.contains('active') && modalImg.src === imgElement.src) {
                favoriteBtn.classList.add('active');
            }
            console.log('Doble clic en imagen pequeña agregó favorito:', imgElement.src);
        }
    });
});

favoriteBtn.addEventListener('click', () => {
    console.log('Modal Img Src:', modalImg.src);
    const relativeSrc = modalImg.src.split('/').pop();
    const currentImage = document.querySelector(`#galeria .imagen img[src$="${relativeSrc}"]`).parentElement;
    if (currentImage) {
        const wasFavorite = currentImage.classList.contains('favorite');
        currentImage.classList.toggle('favorite');
        favoriteBtn.classList.toggle('active');
        if (!wasFavorite) {
            favoriteBtn.classList.add('animate-add');
            setTimeout(() => favoriteBtn.classList.remove('animate-add'), 500);
        } else {
            favoriteBtn.classList.add('animate-remove');
            setTimeout(() => favoriteBtn.classList.remove('animate-remove'), 500);
        }
        saveFavorites();
        console.log('Favorito toggled for:', modalImg.src);
    } else {
        console.log('Imagen no encontrada con src:', modalImg.src);
    }
});

closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    modal.classList.add('closing');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
        modal.classList.add('closing');
    }
});

modalImg.addEventListener('dblclick', (e) => {
    e.preventDefault();
    const relativeSrc = modalImg.src.split('/').pop();
    const currentImage = document.querySelector(`#galeria .imagen img[src$="${relativeSrc}"]`).parentElement;
    if (currentImage && !currentImage.classList.contains('favorite')) {
        currentImage.classList.add('favorite');
        favoriteBtn.classList.add('active');
        favoriteBtn.classList.add('animate-add');
        setTimeout(() => favoriteBtn.classList.remove('animate-add'), 500);
        saveFavorites();
        console.log('Doble clic en modal agregó favorito:', modalImg.src);
    }
});

modal.addEventListener('dblclick', (e) => {
    if (e.target === modal && e.target !== modalImg) {
        modal.classList.remove('active');
        modal.classList.add('closing');
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        modal.classList.remove('active');
        modal.classList.add('closing');
    }
});

modal.addEventListener('animationend', (e) => {
    if (e.animationName === 'fadeOut' && modal.classList.contains('closing')) {
        modal.classList.remove('closing');
        modalImg.src = '';
        modalImg.alt = '';
        favoriteBtn.classList.remove('active');
        images.forEach(img => img.classList.remove('modal-open'));
        console.log('Animation ended, modal cleaned');
    }
});

// Función para guardar favoritos
const saveFavorites = () => {
    const favorites = Array.from(images)
        .filter(image => image.classList.contains('favorite'))
        .map(image => image.dataset.id);
    localStorage.setItem('favorites', JSON.stringify(favorites));
};