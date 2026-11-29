// booking.js - for booking.html
// The movie was already selected on the movie-details page, so we just
// read its id from the URL. The user should NOT have to pick the movie
// again here. We also only show cinemas from the currently selected city.

var currentMovie = null;
var showsForThisMovieAndCity = [];
var selectedDate = "";

document.addEventListener("DOMContentLoaded", function () {
  var movieId = getQueryParam("movieId");
  var strip = document.getElementById("selectedMovieStrip");

  if (!movieId) {
    strip.innerHTML = "<p>No movie selected. Please choose a movie first from <a href='movies.html'>Movies</a>.</p>";
    return;
  }

  currentMovie = findById(getMovies(), movieId);

  if (!currentMovie) {
    strip.innerHTML = "<p>Movie not found.</p>";
    return;
  }

  strip.innerHTML =
    '<img src="' + currentMovie.poster + '" alt="' + currentMovie.title + '">' +
    '<div><h3>' + currentMovie.title + '</h3>' +
    '<small>' + currentMovie.language + ' | ' + currentMovie.duration + ' mins</small></div>';

  var cityId = getSelectedCityId();
  var city = findById(getCities(), cityId);
  document.getElementById("cityNameLabel").textContent = city ? city.name : "";

  // only theatres in the selected city
  var theatresInCity = getTheatres().filter(function (t) { return t.cityId === cityId; });
  var theatreIdsInCity = theatresInCity.map(function (t) { return t.id; });

  showsForThisMovieAndCity = getShows().filter(function (s) {
    return s.movieId === currentMovie.id && theatreIdsInCity.indexOf(s.theatreId) !== -1;
  });

  buildDateTabs();
});

function buildDateTabs() {
  var dateTabs = document.getElementById("dateTabs");
  var theatreList = document.getElementById("theatreList");

  // unique list of dates for this movie in this city
  var dates = [];
  for (var i = 0; i < showsForThisMovieAndCity.length; i++) {
    if (dates.indexOf(showsForThisMovieAndCity[i].date) === -1) {
      dates.push(showsForThisMovieAndCity[i].date);
    }
  }
  dates.sort();

  if (dates.length === 0) {
    dateTabs.innerHTML = "";
    if (isBackendDown()) {
      theatreList.innerHTML = "<p class='empty-msg'>Showtimes could not be loaded because the backend is not reachable - see the banner at the top of the page.</p>";
      return;
    }
    theatreList.innerHTML = "<p class='empty-msg'>This movie is not showing in your selected city right now.</p>";
    showOtherCities();
    return;
  }

  dateTabs.innerHTML = "";
  for (var j = 0; j < dates.length; j++) {
    var tab = document.createElement("div");
    tab.className = "date-tab";
    tab.textContent = new Date(dates[j]).toDateString();
    tab.setAttribute("data-date", dates[j]);
    tab.addEventListener("click", function () {
      var allTabs = document.querySelectorAll(".date-tab");
      for (var t = 0; t < allTabs.length; t++) allTabs[t].classList.remove("active");
      this.classList.add("active");
      selectedDate = this.getAttribute("data-date");
      renderTheatresForDate(selectedDate);
    });
    dateTabs.appendChild(tab);
  }

  // auto-select the first date
  dateTabs.querySelector(".date-tab").click();
}

function renderTheatresForDate(date) {
  var theatreList = document.getElementById("theatreList");
  theatreList.innerHTML = "";

  var showsOnDate = showsForThisMovieAndCity.filter(function (s) { return s.date === date; });

  if (showsOnDate.length === 0) {
    theatreList.innerHTML = "<p class='empty-msg'>No shows on this date.</p>";
    return;
  }

  var theatreIds = [];
  for (var i = 0; i < showsOnDate.length; i++) {
    if (theatreIds.indexOf(showsOnDate[i].theatreId) === -1) {
      theatreIds.push(showsOnDate[i].theatreId);
    }
  }

  var allTheatres = getTheatres();

  for (var t = 0; t < theatreIds.length; t++) {
    var theatre = findById(allTheatres, theatreIds[t]);
    var showsForThisTheatre = showsOnDate.filter(function (s) { return s.theatreId === theatreIds[t]; });

    var block = document.createElement("div");
    block.className = "theatre-block";

    var buttonsHtml = "";
    for (var k = 0; k < showsForThisTheatre.length; k++) {
      var show = showsForThisTheatre[k];
      buttonsHtml += '<button class="showtime-btn" data-show-id="' + show.id + '">' + show.time + ' (' + show.screen + ')</button>';
    }

    block.className = "theatre-block cinema-card";
    block.innerHTML =
      (theatre ? '<img src="' + theatre.image + '" class="cinema-photo" alt="' + theatre.name + '">' : '') +
      '<div class="cinema-info">' +
        '<h3>' + (theatre ? theatre.name : "Theatre") + '</h3>' +
        '<p class="theatre-location">' + (theatre ? theatre.location : "") + '</p>' +
        '<div class="showtime-list">' + buttonsHtml + '</div>' +
      '</div>';

    theatreList.appendChild(block);
  }

  // attach click events to all the showtime buttons we just created
  var showtimeButtons = document.querySelectorAll(".showtime-btn");
  for (var b = 0; b < showtimeButtons.length; b++) {
    showtimeButtons[b].addEventListener("click", function () {
      var showId = this.getAttribute("data-show-id");
      window.location.href = "seats.html?showId=" + showId;
    });
  }
}

// When a movie has no shows in the selected city, tell the user where it IS playing
function showOtherCities() {
  var theatres = getTheatres();
  var cities = getCities();
  var movieShows = getShows().filter(function (s) { return s.movieId === currentMovie.id; });

  var cityIds = [];
  for (var i = 0; i < movieShows.length; i++) {
    var theatre = findById(theatres, movieShows[i].theatreId);
    if (theatre && cityIds.indexOf(theatre.cityId) === -1) cityIds.push(theatre.cityId);
  }

  var box = document.getElementById("theatreList");
  if (cityIds.length === 0) {
    box.innerHTML += "<p class='empty-msg'>No shows have been scheduled for this movie yet.</p>";
    return;
  }

  var html = "<p class='text-center'>This movie is playing in:</p><div class='text-center mt-20'>";
  for (var c = 0; c < cityIds.length; c++) {
    var city = findById(cities, cityIds[c]);
    if (city) html += '<button class="btn btn-outline btn-small switch-city-btn" data-city-id="' + city.id + '">' + city.name + '</button> ';
  }
  html += "</div>";
  box.innerHTML += html;

  var buttons = document.querySelectorAll(".switch-city-btn");
  for (var b = 0; b < buttons.length; b++) {
    buttons[b].addEventListener("click", function () {
      localStorage.setItem("selectedCityId", this.getAttribute("data-city-id"));
      window.location.reload();
    });
  }
}
