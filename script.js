
// ===================================
// CINEMAVAULT - MOVIE WATCHLIST
// ===================================


// 1. GET HTML ELEMENTS

var movieGrid = document.getElementById("movieGrid");
var movieModal = document.getElementById("movieModal");
var movieForm = document.getElementById("movieForm");

var openFormBtn = document.getElementById("openFormBtn");
var emptyAddBtn = document.getElementById("emptyAddBtn");
var closeModalBtn = document.getElementById("closeModalBtn");

var searchInput = document.getElementById("searchInput");
var sortSelect = document.getElementById("sortSelect");
var filterButtons = document.querySelectorAll(".filter-btn");

var emptyState = document.getElementById("emptyState");


// CUSTOM POPUP ELEMENTS

var deleteModal = document.getElementById("deleteModal");
var cancelDelete = document.getElementById("cancelDelete");
var confirmDelete = document.getElementById("confirmDelete");

var toast = document.getElementById("toast");
var toastMessage = document.getElementById("toastMessage");

var pendingDeleteId = null;
var toastTimer;


// 2. SAMPLE MOVIES

var sampleMovies = [
    {
        id: 1,
        title: "Interstellar",
        genre: "Sci-Fi",
        year: 2014,
        rating: 9.0,
        poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        status: "watched"
    },
    {
        id: 2,
        title: "Inception",
        genre: "Action",
        year: 2010,
        rating: 8.8,
        poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
        status: "to-watch"
    },
    {
        id: 3,
        title: "The Dark Knight",
        genre: "Action",
        year: 2008,
        rating: 9.0,
        poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        status: "watched"
    },
    {
        id: 4,
        title: "Avatar",
        genre: "Adventure",
        year: 2009,
        rating: 7.9,
        poster: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
        status: "to-watch"
    }
];


// 3. LOAD SAVED MOVIES

var savedMovies = localStorage.getItem("cineVaultMovies");

var movies = savedMovies
    ? JSON.parse(savedMovies)
    : sampleMovies;

var currentFilter = "all";


// Disable browser's default validation popups.
// We will show our own themed messages.

movieForm.noValidate = true;


// 4. SAVE MOVIES

function saveMovies() {

    localStorage.setItem(
        "cineVaultMovies",
        JSON.stringify(movies)
    );

}


// 5. CUSTOM NOTIFICATION

function showToast(message) {

    toastMessage.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 2500);

}


// 6. ESCAPE USER INPUT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];

    });

}


// 7. UPDATE DASHBOARD

function updateStats() {

    var total = movies.length;

    var watched = movies.filter(function(movie) {

        return movie.status === "watched";

    }).length;

    var pending = total - watched;

    var progress = total === 0
        ? 0
        : Math.round((watched / total) * 100);


    document.getElementById("totalMovies").textContent = total;

    document.getElementById("watchedMovies").textContent = watched;

    document.getElementById("pendingMovies").textContent = pending;

    document.getElementById("progressText").textContent = progress + "%";

    document.getElementById("progressFill").style.width = progress + "%";

    document.getElementById("movieCount").textContent =
        total + (total === 1 ? " MOVIE" : " MOVIES");

}


// 8. DISPLAY MOVIES

function displayMovies() {

    var searchValue = searchInput.value.toLowerCase().trim();


    // SEARCH AND FILTER

    var filteredMovies = movies.filter(function(movie) {

        var matchesSearch = movie.title
            .toLowerCase()
            .includes(searchValue);

        var matchesFilter =
            currentFilter === "all" ||
            movie.status === currentFilter;

        return matchesSearch && matchesFilter;

    });


    // SORT MOVIES

    var sortValue = sortSelect.value;

    if (sortValue === "title") {

        filteredMovies.sort(function(a, b) {

            return a.title.localeCompare(b.title);

        });

    }

    else if (sortValue === "rating") {

        filteredMovies.sort(function(a, b) {

            return b.rating - a.rating;

        });

    }

    else if (sortValue === "year") {

        filteredMovies.sort(function(a, b) {

            return b.year - a.year;

        });

    }

    else {

        filteredMovies.sort(function(a, b) {

            return b.id - a.id;

        });

    }


    // CLEAR OLD CARDS

    movieGrid.innerHTML = "";


    // EMPTY STATE

    if (filteredMovies.length === 0) {

        emptyState.classList.add("show");

        movieGrid.style.display = "none";

    }

    else {

        emptyState.classList.remove("show");

        movieGrid.style.display = "grid";

    }


    // CREATE CARDS

    filteredMovies.forEach(function(movie) {

        var card = document.createElement("div");

        card.className = "movie-card";


        var statusText = movie.status === "watched"
            ? "✓ WATCHED"
            : "◷ TO WATCH";


        var ratingText = movie.rating
            ? "★ " + movie.rating
            : "☆ Not rated";


        var posterContent = movie.poster

            ? `<img
                src="${escapeHTML(movie.poster)}"
                alt="${escapeHTML(movie.title)}"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='grid'">

                <div class="poster-placeholder" style="display:none">
                    ▶
                </div>`

            : `<div class="poster-placeholder">▶</div>`;


        card.innerHTML = `

            <div class="poster-wrap">

                ${posterContent}

                <span class="status-badge">
                    ${statusText}
                </span>

            </div>


            <div class="movie-info">

                <h3 title="${escapeHTML(movie.title)}">
                    ${escapeHTML(movie.title)}
                </h3>


                <div class="movie-meta">

                    <span>
                        ${escapeHTML(movie.genre)} · ${movie.year}
                    </span>

                    <span class="movie-rating">
                        ${ratingText}
                    </span>

                </div>


                <div class="card-actions">

                    <button
                        class="card-btn toggle-btn"
                        data-id="${movie.id}">

                        ${movie.status === "watched" ? "Undo" : "Watched"}

                    </button>


                    <button
                        class="card-btn delete-btn"
                        data-id="${movie.id}">

                        Delete

                    </button>

                </div>

            </div>

        `;


        movieGrid.appendChild(card);

    });

}


// 9. OPEN ADD MOVIE MODAL

function openModal() {

    movieModal.classList.add("show");

    document.getElementById("movieTitle").focus();

}


// 10. CLOSE ADD MOVIE MODAL

function closeModal() {

    movieModal.classList.remove("show");

}


// 11. ADD NEW MOVIE

movieForm.addEventListener("submit", function(event) {

    event.preventDefault();


    var title = document.getElementById("movieTitle").value.trim();

    var genre = document.getElementById("movieGenre").value;

    var year = Number(document.getElementById("movieYear").value);

    var ratingInput = document.getElementById("movieRating").value;

    var poster = document.getElementById("moviePoster").value.trim();

    var status = document.getElementById("movieStatus").value;


    var rating = ratingInput === ""
        ? 0
        : Number(ratingInput);


    // VALIDATION

    if (!title || !genre || !year) {

        showToast("Please fill all required fields!");

        return;

    }


    if (!Number.isInteger(year) || year < 1888 || year > 2100) {

        showToast("Please enter a valid release year!");

        return;

    }


    if (ratingInput !== "" && (!Number.isFinite(rating) || rating < 1 || rating > 10)) {

        showToast("Rating must be between 1 and 10!");

        return;

    }


    if (poster && !/^https?:\/\//i.test(poster)) {

        showToast("Please enter a valid poster URL!");

        return;

    }


    // NEW MOVIE OBJECT

    var newMovie = {

        id: Date.now(),

        title: title,

        genre: genre,

        year: year,

        rating: rating,

        poster: poster,

        status: status

    };


    movies.unshift(newMovie);


    saveMovies();

    updateStats();

    displayMovies();


    movieForm.reset();

    closeModal();

    showToast("Movie added successfully!");

});


// 12. MOVIE CARD BUTTONS
// EVENT DELEGATION

movieGrid.addEventListener("click", function(event) {

    var clickedButton = event.target.closest("button");

    if (!clickedButton) {
        return;
    }


    var movieId = Number(clickedButton.dataset.id);

    if (!movieId) {
        return;
    }


    // MARK AS WATCHED / TO WATCH

    if (clickedButton.classList.contains("toggle-btn")) {

        var selectedMovie = movies.find(function(movie) {

            return movie.id === movieId;

        });


        if (selectedMovie) {

            selectedMovie.status =
                selectedMovie.status === "watched"
                    ? "to-watch"
                    : "watched";


            saveMovies();

            updateStats();

            displayMovies();

            showToast(
                selectedMovie.status === "watched"
                    ? "Movie marked as watched!"
                    : "Movie moved to To Watch!"
            );

        }

    }


    // OPEN CUSTOM DELETE POPUP

    if (clickedButton.classList.contains("delete-btn")) {

        pendingDeleteId = movieId;

        deleteModal.classList.add("show");

    }

});


// 13. CANCEL DELETE

cancelDelete.addEventListener("click", function() {

    deleteModal.classList.remove("show");

    pendingDeleteId = null;

});


// 14. CONFIRM DELETE

confirmDelete.addEventListener("click", function() {

    if (pendingDeleteId === null) {
        return;
    }


    movies = movies.filter(function(movie) {

        return movie.id !== pendingDeleteId;

    });


    saveMovies();

    updateStats();

    displayMovies();


    deleteModal.classList.remove("show");

    pendingDeleteId = null;


    showToast("Movie removed from your collection!");

});


// 15. CLOSE DELETE POPUP ON BACKGROUND CLICK

deleteModal.addEventListener("click", function(event) {

    if (event.target === deleteModal) {

        deleteModal.classList.remove("show");

        pendingDeleteId = null;

    }

});


// 16. SEARCH MOVIES

searchInput.addEventListener("input", function() {

    displayMovies();

});


// 17. SORT MOVIES

sortSelect.addEventListener("change", function() {

    displayMovies();

});


// 18. FILTER MOVIES

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {


        filterButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });


        button.classList.add("active");


        currentFilter = button.dataset.filter;


        displayMovies();

    });

});


// 19. MODAL BUTTON EVENTS

openFormBtn.addEventListener("click", openModal);

emptyAddBtn.addEventListener("click", openModal);

closeModalBtn.addEventListener("click", closeModal);


// 20. CLOSE MODAL ON BACKGROUND CLICK

movieModal.addEventListener("click", function(event) {

    if (event.target === movieModal) {

        closeModal();

    }

});


// 21. ESCAPE KEY

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeModal();

        deleteModal.classList.remove("show");

        pendingDeleteId = null;

    }

});


// 22. INITIAL DISPLAY

updateStats();

displayMovies();
