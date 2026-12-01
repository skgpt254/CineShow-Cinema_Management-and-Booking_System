// movies.js - for movies.html
// Shows every title in the catalog, with a search box, a genre filter and
// a category filter (Movie / Film / Web Series / Drama / Anime / Shows).
// City selection controls theatre/showtime availability later in the
// booking flow, not whether a title appears in this browsing grid.

var allMoviesList = [];

document.addEventListener("DOMContentLoaded", function () {
  var cityId = getSelectedCityId();
  var city = findById(getCities(), cityId);
  var cityLabel = document.getElementById("cityNameLabel");
  if (cityLabel && city) cityLabel.textContent = city.name;

  allMoviesList = getMovies();
  renderMovies(allMoviesList);

  document.getElementById("searchInput").addEventListener("keyup", filterMovies);
  document.getElementById("genreFilter").addEventListener("change", filterMovies);
  var categoryFilter = document.getElementById("categoryFilter");
  if (categoryFilter) categoryFilter.addEventListener("change", filterMovies);
});

function filterMovies() {
  var searchText = document.getElementById("searchInput").value.toLowerCase();
  var genre = document.getElementById("genreFilter").value;
  var categoryEl = document.getElementById("categoryFilter");
  var category = categoryEl ? categoryEl.value : "";

  var filtered = allMoviesList.filter(function (movie) {
    var matchesSearch = movie.title.toLowerCase().indexOf(searchText) !== -1;
    var matchesGenre = genre === "" || movie.genre.indexOf(genre) !== -1;
    var matchesCategory = category === "" || movie.category === category;
    return matchesSearch && matchesGenre && matchesCategory;
  });

  renderMovies(filtered);
}

function renderMovies(movies) {
  var grid = document.getElementById("movieGrid");
  grid.innerHTML = "";

  if (movies.length === 0) {
    grid.innerHTML = "<p class='empty-msg'>No titles match your search/filter.</p>";
    return;
  }

  for (var i = 0; i < movies.length; i++) {
    var movie = movies[i];

    var card = document.createElement("a");
    card.href = "movie-details.html?movieId=" + movie.id;
    card.className = "movie-card";
    card.innerHTML =
      '<img src="' + movie.poster + '" class="movie-poster" alt="' + movie.title + '">' +
      '<div class="movie-card-body">' +
        '<div class="movie-card-title">' + movie.title + '</div>' +
        '<div class="movie-card-meta">' + movie.language + ' | ' + movie.genre + '</div>' +
        '<div class="movie-card-meta">' + movie.category + '</div>' +
        '<span class="release-badge">' + (movie.releaseDate === "To be announced" ? "Release: To be announced" : "In Theatres: " + movie.releaseDate) + '</span>' +
      '</div>';

    grid.appendChild(card);
  }
}
