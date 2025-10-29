// Load movies from movies.json
let movieDatabase = [];

// App State
let currentMovies = [...movieDatabase];
let currentSort = 'combined';
let displayedCount = 12;

// DOM Elements
const moviesGrid = document.getElementById('moviesGrid');
const loadingState = document.getElementById('loadingState');
const loadMoreBtn = document.getElementById('loadMore');
const genreSelect = document.getElementById('genreSelect');
const statusFilter = document.getElementById('statusFilter');
const searchInput = document.getElementById('searchInput');
const sortBtns = document.querySelectorAll('.sort-btn');
const totalMoviesSpan = document.getElementById('totalMovies');
const seenCountSpan = document.getElementById('seenCount');
const unseenCountSpan = document.getElementById('unseenCount');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    fetch('movies.json')
        .then(response => response.json())
        .then(data => {
            movieDatabase = data;
            currentMovies = [...movieDatabase];
            loadWatchStatus();
            setTimeout(() => {
                loadingState.style.display = 'none';
                renderMovies();
                updateStats();
            }, 1500); // Simulate loading time
        })
        .catch(err => {
            loadingState.innerHTML = '<span style="color: var(--error-color)">Failed to load movies.</span>';
        });
});

// Load watch status from localStorage
function loadWatchStatus() {
    const savedStatus = localStorage.getItem('movieWatchStatus');
    if (savedStatus) {
        const statusData = JSON.parse(savedStatus);
        movieDatabase.forEach(movie => {
            if (statusData[movie.id]) {
                movie.seen = statusData[movie.id];
            }
        });
    }
}

// Save watch status to localStorage
function saveWatchStatus() {
    const statusData = {};
    movieDatabase.forEach(movie => {
        statusData[movie.id] = movie.seen;
    });
    localStorage.setItem('movieWatchStatus', JSON.stringify(statusData));
}

// Render movies
function renderMovies() {
    const moviesToShow = currentMovies.slice(0, displayedCount);
    
    moviesGrid.innerHTML = moviesToShow.map(movie => `
        <div class="movie-card" data-id="${movie.id}">
            <div class="movie-poster" style="background-image: url('${movie.poster || 'https://via.placeholder.com/300x450?text=No+Image'}'); background-size: cover; background-position: center;">
                <div class="watch-status ${movie.seen ? 'seen' : 'unseen'}" onclick="toggleWatchStatus(${movie.id}, event)">
                    ${movie.seen ? '✓' : '○'}
                </div>
            </div>
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-year">${movie.year}</div>
                <div class="movie-scores">
                    <div class="score">
                        <span class="score-label">Critics</span>
                        <span class="score-value">${movie.criticScore}%</span>
                    </div>
                    <div class="score">
                        <span class="score-label">Audience</span>
                        <span class="score-value">${movie.audienceScore}%</span>
                    </div>
                    <div class="score">
                        <span class="score-label">Combined</span>
                        <span class="score-value">${movie.combinedScore}%</span>
                    </div>
                </div>
                <div class="movie-genre">${movie.genre[0]}</div>
            </div>
        </div>
    `).join('');
    
    // Show/hide load more button
    loadMoreBtn.style.display = displayedCount < currentMovies.length ? 'block' : 'none';
}

// Toggle watch status
function toggleWatchStatus(movieId, event) {
    event.stopPropagation();
    const movie = movieDatabase.find(m => m.id === movieId);
    if (movie) {
        movie.seen = !movie.seen;
        saveWatchStatus();
        applyFilters();
        updateStats();
    }
}

// Update statistics
function updateStats() {
    const totalMovies = movieDatabase.length;
    const seenMovies = movieDatabase.filter(m => m.seen).length;
    const unseenMovies = totalMovies - seenMovies;
    
    totalMoviesSpan.textContent = totalMovies;
    seenCountSpan.textContent = seenMovies;
    unseenCountSpan.textContent = unseenMovies;
}

// Apply filters and search
function applyFilters() {
    const genre = genreSelect.value;
    const status = statusFilter.value;
    const search = searchInput.value.toLowerCase();
    
    currentMovies = movieDatabase.filter(movie => {
        // Genre filter
        const genreMatch = !genre || movie.genre.some(g => g.toLowerCase().includes(genre.toLowerCase()));
        
        // Status filter
        let statusMatch = true;
        if (status === 'seen') statusMatch = movie.seen;
        else if (status === 'unseen') statusMatch = !movie.seen;
        
        // Search filter
        const searchMatch = !search || 
            movie.title.toLowerCase().includes(search) ||
            movie.year.toString().includes(search) ||
            movie.genre.some(g => g.toLowerCase().includes(search));
        
        return genreMatch && statusMatch && searchMatch;
    });
    
    // Apply sorting
    sortMovies();
    
    // Reset display count
    displayedCount = 12;
    renderMovies();
}

// Sort movies
function sortMovies() {
    currentMovies.sort((a, b) => {
        switch (currentSort) {
            case 'critics':
                return b.criticScore - a.criticScore;
            case 'audience':
                return b.audienceScore - a.audienceScore;
            case 'combined':
            default:
                return b.combinedScore - a.combinedScore;
        }
    });
}

// Event Listeners
genreSelect.addEventListener('change', applyFilters);
statusFilter.addEventListener('change', applyFilters);
searchInput.addEventListener('input', debounce(applyFilters, 300));

loadMoreBtn.addEventListener('click', () => {
    displayedCount += 12;
    renderMovies();
});

sortBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active sort button
        sortBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update sort type
        currentSort = btn.dataset.sort;
        applyFilters();
    });
});

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        
        // Could add modal or detailed view here
        console.log('Movie clicked:', movie.title);
    }
};

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Press 'f' to focus search
    if (e.key === 'f' && !e.ctrlKey && !e.metaKey && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Press 'Escape' to clear search
    if (e.key === 'Escape' && e.target === searchInput) {
        searchInput.value = '';
        applyFilters();
        searchInput.blur();
    }
});