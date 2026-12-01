// index.js - for index.html (home page)
// Shows all available titles in a consistent card layout. City selection
// still controls which theatres/showtimes appear later in the booking
// flow - it does not hide a title from the home page discovery grid.

document.addEventListener("DOMContentLoaded", function () {
  loadMoviesForSelectedCity();
});

function loadMoviesForSelectedCity() {
  var cityId = getSelectedCityId();
  var city = findById(getCities(), cityId);
  var cityLabel = document.getElementById("cityNameLabel");
  if (cityLabel && city) cityLabel.textContent = city.name;

  renderMovieGrid(getMovies());
}

function renderMovieGrid(movies) {
  var grid = document.getElementById("movieGrid");
  grid.innerHTML = "";

  if (movies.length === 0) {
    grid.innerHTML = "<p class='empty-msg'>No movies are currently showing in this city.</p>";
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
