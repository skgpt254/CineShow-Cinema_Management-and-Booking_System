// cinemas.js - for cinemas.html
// Lists the cinemas of the selected city, each with its photo, address and
// the movies currently scheduled there (click a poster to book that movie).

document.addEventListener("DOMContentLoaded", function () {
  var cityId = getSelectedCityId();
  var city = findById(getCities(), cityId);
  document.getElementById("cityNameLabel").textContent = city ? city.name : "";

  var list = document.getElementById("cinemaList");
  var theatres = getTheatres().filter(function (t) { return t.cityId === cityId; });

  if (theatres.length === 0) {
    list.innerHTML = "<p class='empty-msg'>There are no cinemas in this city yet.</p>";
    return;
  }

  var shows = getShows();
  var movies = getMovies();

  for (var i = 0; i < theatres.length; i++) {
    var theatre = theatres[i];

    // unique movies that have a show at this theatre
    var movieIds = [];
    var showCount = 0;
    for (var s = 0; s < shows.length; s++) {
      if (shows[s].theatreId === theatre.id) {
        showCount++;
        if (movieIds.indexOf(shows[s].movieId) === -1) movieIds.push(shows[s].movieId);
      }
    }

    var postersHtml = "";
    for (var m = 0; m < movieIds.length; m++) {
      var movie = findById(movies, movieIds[m]);
      if (movie) {
        postersHtml +=
          '<a href="booking.html?movieId=' + movie.id + '" class="cinema-movie" title="Book ' + movie.title + '">' +
            '<img src="' + movie.poster + '" alt="' + movie.title + '">' +
            '<span>' + movie.title + '</span>' +
          '</a>';
      }
    }
    if (postersHtml === "") postersHtml = "<p>No shows scheduled right now.</p>";

    var card = document.createElement("div");
    card.className = "theatre-block cinema-card";
    card.innerHTML =
      '<img src="' + theatre.image + '" class="cinema-photo" alt="' + theatre.name + '">' +
      '<div class="cinema-info">' +
        '<h3>' + theatre.name + '</h3>' +
        '<p class="theatre-location">' + theatre.location + '</p>' +
        '<p>' + showCount + ' show(s) scheduled, ' + movieIds.length + ' movie(s)</p>' +
        '<div class="cinema-movies">' + postersHtml + '</div>' +
      '</div>';
    list.appendChild(card);
  }
});
