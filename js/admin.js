// admin.js - for admin.html
// A simple admin panel to add/edit/delete movies, theatres, cities, shows,
// snacks, and to view/manage users and bookings. Only logged in accounts
// with role "admin" can reach this page (checked by requireLogin(true)).

// these remember which record is currently being edited in each form
// (null means the form is in "Add New" mode, not "Edit" mode)
var editingMovieId = null;
var editingTheatreId = null;
var editingCityId = null;
var editingShowId = null;
var editingSnackId = null;

var POSITIVE_NUMBER_REGEX = /^\d+(\.\d+)?$/;

document.addEventListener("DOMContentLoaded", function () {
  var admin = requireLogin(true);
  if (!admin) return;

  setupTabs();
  populateDropdowns();

  renderMovies();
  renderTheatres();
  renderCities();
  renderShows();
  renderSnacks();
  renderUsers();
  renderBookings();
  renderDashboard();
  renderDatabase();

  document.getElementById("refreshDbBtn").addEventListener("click", renderDatabase);
  document.getElementById("downloadDbBtn").addEventListener("click", downloadDatabase);

  document.getElementById("movieForm").addEventListener("submit", saveMovie);
  document.getElementById("movieCancelBtn").addEventListener("click", cancelMovieEdit);

  document.getElementById("theatreForm").addEventListener("submit", saveTheatre);
  document.getElementById("theatreCancelBtn").addEventListener("click", cancelTheatreEdit);

  document.getElementById("cityForm").addEventListener("submit", saveCity);
  document.getElementById("cityCancelBtn").addEventListener("click", cancelCityEdit);

  document.getElementById("showForm").addEventListener("submit", saveShow);
  document.getElementById("showCancelBtn").addEventListener("click", cancelShowEdit);

  document.getElementById("snackForm").addEventListener("submit", saveSnack);
  document.getElementById("snackCancelBtn").addEventListener("click", cancelSnackEdit);

  document.getElementById("resetDataBtn").addEventListener("click", function () {
    var sure = confirm("This will erase all admin changes and bookings, and restore the original demo data. Continue?");
    if (sure) {
      resetAllData();
      alert("Demo data has been reset.");
      location.reload();
    }
  });
});

// ---------- tabs ----------

function setupTabs() {
  var tabs = document.querySelectorAll(".admin-tab");
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener("click", function () {
      for (var t = 0; t < tabs.length; t++) tabs[t].classList.remove("active");
      this.classList.add("active");

      var sections = document.querySelectorAll(".admin-section");
      for (var s = 0; s < sections.length; s++) sections[s].style.display = "none";

      var tabName = this.getAttribute("data-tab");
      document.getElementById("section-" + tabName).style.display = "block";

      // always show the latest saved data when the Database tab is opened
      if (tabName === "database") {
        renderDatabase();
      }
      if (tabName === "dashboard") {
        renderDashboard();
      }
    });
  }
}

// fills the dropdowns used inside the Theatre form and the Show form
function populateDropdowns() {
  var cities = getCities();
  var theatreCitySelect = document.getElementById("theatreCity");
  theatreCitySelect.innerHTML = "";
  for (var i = 0; i < cities.length; i++) {
    var opt = document.createElement("option");
    opt.value = cities[i].id;
    opt.textContent = cities[i].name;
    theatreCitySelect.appendChild(opt);
  }

  var movies = getMovies();
  var showMovieSelect = document.getElementById("showMovie");
  showMovieSelect.innerHTML = "";
  for (var m = 0; m < movies.length; m++) {
    var mOpt = document.createElement("option");
    mOpt.value = movies[m].id;
    mOpt.textContent = movies[m].title;
    showMovieSelect.appendChild(mOpt);
  }

  var theatres = getTheatres();
  var showTheatreSelect = document.getElementById("showTheatre");
  showTheatreSelect.innerHTML = "";
  for (var t = 0; t < theatres.length; t++) {
    var city = findById(cities, theatres[t].cityId);
    var tOpt = document.createElement("option");
    tOpt.value = theatres[t].id;
    tOpt.textContent = theatres[t].name + " (" + (city ? city.name : "") + ")";
    showTheatreSelect.appendChild(tOpt);
  }
}

// ---------- MOVIES ----------

function renderMovies() {
  var movies = getMovies();
  var tbody = document.getElementById("moviesTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < movies.length; i++) {
    let m = movies[i];
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td><img src='" + m.poster + "' class='admin-thumb' alt='" + m.title + "'></td>" +
      "<td>" + m.title + "</td><td>" + m.category + "</td><td>" + m.language + "</td><td>" + m.genre + "</td><td>" + m.releaseDate + "</td><td></td>";
    tr.lastElementChild.appendChild(makeEditButton(function () { editMovie(m.id); }));
    tr.lastElementChild.appendChild(makeDeleteButton(function () { deleteMovie(m.id); }));
    tbody.appendChild(tr);
  }
}

function saveMovie(e) {
  e.preventDefault();

  var title = sanitizeText(document.getElementById("movieTitle").value.trim());
  var category = document.getElementById("movieCategory").value;
  var language = sanitizeText(document.getElementById("movieLanguage").value.trim());
  var genre = sanitizeText(document.getElementById("movieGenre").value.trim());
  var certificate = sanitizeText(document.getElementById("movieCertificate").value.trim());
  var releaseDate = sanitizeText(document.getElementById("movieReleaseDate").value.trim());
  var durationRaw = document.getElementById("movieDuration").value.trim();
  var poster = document.getElementById("moviePoster").value.trim();
  var director = sanitizeText(document.getElementById("movieDirector").value.trim());
  var cast = sanitizeText(document.getElementById("movieCast").value.trim());
  var synopsis = sanitizeText(document.getElementById("movieSynopsis").value.trim());

  if (!title || !category || !language || !genre || !certificate || !releaseDate || !poster || !director || !cast || !synopsis) {
    alert("Please fill in every field.");
    return;
  }
  if (durationRaw && !POSITIVE_NUMBER_REGEX.test(durationRaw)) {
    alert("Duration must be a positive number of minutes, or left blank if not announced yet.");
    return;
  }

  var movies = getMovies();
  var movieData = {
    title: title, category: category, language: language, genre: genre, certificate: certificate,
    releaseDate: releaseDate, duration: durationRaw ? Number(durationRaw) : null, poster: poster,
    director: director, cast: cast, synopsis: synopsis
  };

  if (editingMovieId) {
    var existing = findById(movies, editingMovieId);
    Object.assign(existing, movieData);
  } else {
    movieData.id = getNextId(movies);
    movies.push(movieData);
  }

  saveMovies(movies);
  cancelMovieEdit();
  populateDropdowns();
  renderMovies();
}

function editMovie(id) {
  var movie = findById(getMovies(), id);
  if (!movie) return;

  editingMovieId = id;
  document.getElementById("movieTitle").value = movie.title;
  document.getElementById("movieCategory").value = movie.category;
  document.getElementById("movieLanguage").value = movie.language;
  document.getElementById("movieGenre").value = movie.genre;
  document.getElementById("movieCertificate").value = movie.certificate;
  document.getElementById("movieReleaseDate").value = movie.releaseDate;
  document.getElementById("movieDuration").value = movie.duration || "";
  document.getElementById("moviePoster").value = movie.poster;
  document.getElementById("movieDirector").value = movie.director;
  document.getElementById("movieCast").value = movie.cast;
  document.getElementById("movieSynopsis").value = movie.synopsis;

  document.getElementById("movieFormTitle").textContent = "Edit Movie";
  document.getElementById("movieSubmitBtn").textContent = "Update Movie";
  document.getElementById("movieCancelBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelMovieEdit() {
  editingMovieId = null;
  document.getElementById("movieForm").reset();
  document.getElementById("movieFormTitle").textContent = "Add New Movie";
  document.getElementById("movieSubmitBtn").textContent = "Add Movie";
  document.getElementById("movieCancelBtn").style.display = "none";
}

function deleteMovie(id) {
  if (!confirm("Delete this movie? Its shows will be deleted and their confirmed bookings cancelled and refunded.")) return;

  cancelBookingsForShows(getShows().filter(function (s) { return s.movieId === id; }));
  saveMovies(getMovies().filter(function (m) { return m.id !== id; }));
  saveShows(getShows().filter(function (s) { return s.movieId !== id; }));

  populateDropdowns();
  renderMovies();
  renderShows();
}

// ---------- THEATRES ----------

function renderTheatres() {
  var theatres = getTheatres();
  var cities = getCities();
  var tbody = document.getElementById("theatresTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < theatres.length; i++) {
    let t = theatres[i];
    var city = findById(cities, t.cityId);
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td><img src='" + t.image + "' class='admin-thumb' alt='" + t.name + "'></td>" +
      "<td>" + t.name + "</td><td>" + (city ? city.name : "-") + "</td><td>" + t.location + "</td><td></td>";
    tr.lastElementChild.appendChild(makeEditButton(function () { editTheatre(t.id); }));
    tr.lastElementChild.appendChild(makeDeleteButton(function () { deleteTheatre(t.id); }));
    tbody.appendChild(tr);
  }
}

function saveTheatre(e) {
  e.preventDefault();

  var name = sanitizeText(document.getElementById("theatreName").value.trim());
  var cityId = Number(document.getElementById("theatreCity").value);
  var location = sanitizeText(document.getElementById("theatreLocation").value.trim());
  var image = document.getElementById("theatreImage").value.trim();

  if (!name || !location || !image) {
    alert("Please fill in every field.");
    return;
  }

  var theatres = getTheatres();
  var theatreData = { name: name, cityId: cityId, location: location, image: image };

  if (editingTheatreId) {
    Object.assign(findById(theatres, editingTheatreId), theatreData);
  } else {
    theatreData.id = getNextId(theatres);
    theatres.push(theatreData);
  }

  saveTheatres(theatres);
  cancelTheatreEdit();
  populateDropdowns();
  renderTheatres();
}

function editTheatre(id) {
  var theatre = findById(getTheatres(), id);
  if (!theatre) return;

  editingTheatreId = id;
  document.getElementById("theatreName").value = theatre.name;
  document.getElementById("theatreCity").value = theatre.cityId;
  document.getElementById("theatreLocation").value = theatre.location;
  document.getElementById("theatreImage").value = theatre.image;

  document.getElementById("theatreFormTitle").textContent = "Edit Theatre";
  document.getElementById("theatreSubmitBtn").textContent = "Update Theatre";
  document.getElementById("theatreCancelBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelTheatreEdit() {
  editingTheatreId = null;
  document.getElementById("theatreForm").reset();
  document.getElementById("theatreFormTitle").textContent = "Add New Theatre";
  document.getElementById("theatreSubmitBtn").textContent = "Add Theatre";
  document.getElementById("theatreCancelBtn").style.display = "none";
}

function deleteTheatre(id) {
  if (!confirm("Delete this theatre? Its shows will be deleted and their confirmed bookings cancelled and refunded.")) return;

  cancelBookingsForShows(getShows().filter(function (s) { return s.theatreId === id; }));
  saveTheatres(getTheatres().filter(function (t) { return t.id !== id; }));
  saveShows(getShows().filter(function (s) { return s.theatreId !== id; }));

  populateDropdowns();
  renderTheatres();
  renderShows();
}

// ---------- CITIES ----------

function renderCities() {
  var cities = getCities();
  var theatres = getTheatres();
  var tbody = document.getElementById("citiesTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < cities.length; i++) {
    let c = cities[i];
    var theatreCount = theatres.filter(function (t) { return t.cityId === c.id; }).length;
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + c.name + "</td><td>" + theatreCount + "</td><td></td>";
    tr.lastElementChild.appendChild(makeEditButton(function () { editCity(c.id); }));
    tr.lastElementChild.appendChild(makeDeleteButton(function () { deleteCity(c.id); }));
    tbody.appendChild(tr);
  }
}

function saveCity(e) {
  e.preventDefault();

  var name = sanitizeText(document.getElementById("cityName").value.trim());
  if (!isValidName(name)) {
    alert("City name should only contain letters and spaces.");
    return;
  }

  var cities = getCities();

  if (editingCityId) {
    findById(cities, editingCityId).name = name;
  } else {
    cities.push({ id: getNextId(cities), name: name });
  }

  saveCities(cities);
  cancelCityEdit();
  populateDropdowns();
  renderCities();
  renderTheatres();
}

function editCity(id) {
  var city = findById(getCities(), id);
  if (!city) return;

  editingCityId = id;
  document.getElementById("cityName").value = city.name;
  document.getElementById("cityFormTitle").textContent = "Edit City";
  document.getElementById("citySubmitBtn").textContent = "Update City";
  document.getElementById("cityCancelBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelCityEdit() {
  editingCityId = null;
  document.getElementById("cityForm").reset();
  document.getElementById("cityFormTitle").textContent = "Add New City";
  document.getElementById("citySubmitBtn").textContent = "Add City";
  document.getElementById("cityCancelBtn").style.display = "none";
}

function deleteCity(id) {
  if (!confirm("Delete this city? Its theatres and shows will be deleted and their confirmed bookings cancelled and refunded.")) return;

  var theatreIdsInCity = getTheatres().filter(function (t) { return t.cityId === id; }).map(function (t) { return t.id; });

  cancelBookingsForShows(getShows().filter(function (s) { return theatreIdsInCity.indexOf(s.theatreId) !== -1; }));
  saveCities(getCities().filter(function (c) { return c.id !== id; }));
  saveTheatres(getTheatres().filter(function (t) { return t.cityId !== id; }));
  saveShows(getShows().filter(function (s) { return theatreIdsInCity.indexOf(s.theatreId) === -1; }));

  populateDropdowns();
  renderCities();
  renderTheatres();
  renderShows();
}

// ---------- SHOWS ----------

function renderShows() {
  var shows = getShows();
  var movies = getMovies();
  var theatres = getTheatres();
  var tbody = document.getElementById("showsTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < shows.length; i++) {
    let s = shows[i];
    var movie = findById(movies, s.movieId);
    var theatre = findById(theatres, s.theatreId);
    var bookedCount = (s.bookedSeats || []).length;

    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + (movie ? "<img src='" + movie.poster + "' class='admin-thumb' alt='" + movie.title + "'>" : "-") + "</td>" +
      "<td>" + (movie ? movie.title : "-") + "</td>" +
      "<td>" + (theatre ? theatre.name : "-") + "</td>" +
      "<td>" + s.date + "</td><td>" + s.time + "</td><td>" + formatPrice(s.price) + "</td>" +
      "<td>" + bookedCount + " seat(s)</td><td></td>";
    tr.lastElementChild.appendChild(makeEditButton(function () { editShow(s.id); }));
    tr.lastElementChild.appendChild(makeDeleteButton(function () { deleteShow(s.id); }));
    tbody.appendChild(tr);
  }
}

function saveShow(e) {
  e.preventDefault();

  var movieId = Number(document.getElementById("showMovie").value);
  var theatreId = Number(document.getElementById("showTheatre").value);
  var date = document.getElementById("showDate").value;
  var time = sanitizeText(document.getElementById("showTime").value.trim());
  var screen = sanitizeText(document.getElementById("showScreen").value.trim());
  var price = document.getElementById("showPrice").value;

  if (!date || !time || !screen) {
    alert("Please fill in every field.");
    return;
  }
  if (!POSITIVE_NUMBER_REGEX.test(price)) {
    alert("Price must be a positive number.");
    return;
  }

  var shows = getShows();

  if (editingShowId) {
    var existing = findById(shows, editingShowId);
    existing.movieId = movieId;
    existing.theatreId = theatreId;
    existing.date = date;
    existing.time = time;
    existing.screen = screen;
    existing.price = Number(price);
  } else {
    shows.push({
      id: getNextId(shows), movieId: movieId, theatreId: theatreId,
      date: date, time: time, screen: screen, price: Number(price), bookedSeats: []
    });
  }

  saveShows(shows);
  cancelShowEdit();
  renderShows();
}

function editShow(id) {
  var show = findById(getShows(), id);
  if (!show) return;

  editingShowId = id;
  document.getElementById("showMovie").value = show.movieId;
  document.getElementById("showTheatre").value = show.theatreId;
  document.getElementById("showDate").value = show.date;
  document.getElementById("showTime").value = show.time;
  document.getElementById("showScreen").value = show.screen;
  document.getElementById("showPrice").value = show.price;

  document.getElementById("showFormTitle").textContent = "Edit Show";
  document.getElementById("showSubmitBtn").textContent = "Update Show";
  document.getElementById("showCancelBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelShowEdit() {
  editingShowId = null;
  document.getElementById("showForm").reset();
  document.getElementById("showFormTitle").textContent = "Add New Show";
  document.getElementById("showSubmitBtn").textContent = "Add Show";
  document.getElementById("showCancelBtn").style.display = "none";
}

function deleteShow(id) {
  if (!confirm("Delete this show? Any confirmed bookings for it will be cancelled and refunded.")) return;
  cancelBookingsForShows(getShows().filter(function (s) { return s.id === id; }));
  saveShows(getShows().filter(function (s) { return s.id !== id; }));
  renderShows();
}

// ---------- SNACKS ----------

function renderSnacks() {
  var snacks = getSnacks();
  var tbody = document.getElementById("snacksTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < snacks.length; i++) {
    let sn = snacks[i];
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td><img src='" + sn.image + "' class='admin-thumb' style='height:40px;' alt='" + sn.name + "'></td>" +
      "<td>" + sn.name + "</td><td>" + formatPrice(sn.price) + "</td><td></td>";
    tr.lastElementChild.appendChild(makeEditButton(function () { editSnack(sn.id); }));
    tr.lastElementChild.appendChild(makeDeleteButton(function () { deleteSnack(sn.id); }));
    tbody.appendChild(tr);
  }
}

function saveSnack(e) {
  e.preventDefault();

  var name = sanitizeText(document.getElementById("snackName").value.trim());
  var price = document.getElementById("snackPrice").value;
  var image = document.getElementById("snackImage").value.trim();

  if (!name || !image) {
    alert("Please fill in every field.");
    return;
  }
  if (!POSITIVE_NUMBER_REGEX.test(price)) {
    alert("Price must be a positive number.");
    return;
  }

  var snacks = getSnacks();
  var snackData = { name: name, price: Number(price), image: image };

  if (editingSnackId) {
    Object.assign(findById(snacks, editingSnackId), snackData);
  } else {
    snackData.id = getNextId(snacks);
    snacks.push(snackData);
  }

  saveSnacks(snacks);
  cancelSnackEdit();
  renderSnacks();
}

function editSnack(id) {
  var snack = findById(getSnacks(), id);
  if (!snack) return;

  editingSnackId = id;
  document.getElementById("snackName").value = snack.name;
  document.getElementById("snackPrice").value = snack.price;
  document.getElementById("snackImage").value = snack.image;

  document.getElementById("snackFormTitle").textContent = "Edit Snack";
  document.getElementById("snackSubmitBtn").textContent = "Update Snack";
  document.getElementById("snackCancelBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelSnackEdit() {
  editingSnackId = null;
  document.getElementById("snackForm").reset();
  document.getElementById("snackFormTitle").textContent = "Add New Snack";
  document.getElementById("snackSubmitBtn").textContent = "Add Snack";
  document.getElementById("snackCancelBtn").style.display = "none";
}

function deleteSnack(id) {
  if (!confirm("Delete this snack?")) return;
  saveSnacks(getSnacks().filter(function (s) { return s.id !== id; }));
  renderSnacks();
}

// ---------- USERS ----------

function renderUsers() {
  var users = getUsers();
  var loggedInUser = getLoggedInUser();
  var tbody = document.getElementById("usersTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < users.length; i++) {
    let u = users[i];
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + u.name + "</td><td>" + u.email + "</td><td>" + u.phone + "</td><td>" + u.role + "</td><td></td>";

    var actionsTd = tr.lastElementChild;

    var roleBtn = document.createElement("button");
    roleBtn.className = "btn btn-small btn-outline";
    roleBtn.textContent = (u.role === "admin") ? "Make User" : "Make Admin";
    roleBtn.addEventListener("click", function () { toggleUserRole(u.id); });
    actionsTd.appendChild(roleBtn);

    // an admin should not be able to delete their own account by mistake
    if (!loggedInUser || u.id !== loggedInUser.id) {
      actionsTd.appendChild(makeDeleteButton(function () { deleteUser(u.id); }));
    }

    tbody.appendChild(tr);
  }
}

function toggleUserRole(id) {
  var users = getUsers();
  var user = findById(users, id);
  if (!user) return;

  user.role = (user.role === "admin") ? "user" : "admin";
  saveUsers(users);
  renderUsers();
}

function deleteUser(id) {
  if (!confirm("Delete this user account?")) return;
  saveUsers(getUsers().filter(function (u) { return u.id !== id; }));
  renderUsers();
}

// ---------- BOOKINGS ----------

function renderBookings() {
  var bookings = getBookings();
  var movies = getMovies();
  var theatres = getTheatres();
  var tbody = document.getElementById("bookingsTableBody");
  tbody.innerHTML = "";

  if (bookings.length === 0) {
    tbody.innerHTML = "<tr><td colspan='11' class='empty-msg'>No bookings yet.</td></tr>";
    return;
  }

  for (var i = bookings.length - 1; i >= 0; i--) {   // newest first
    let b = bookings[i];
    var movie = findById(movies, b.movieId);
    var theatre = findById(theatres, b.theatreId);
    var cancelled = (b.status === "Cancelled");

    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + (movie ? "<img src='" + movie.poster + "' class='admin-thumb' alt='" + movie.title + "'>" : "-") + "</td>" +
      "<td>#" + b.id + "</td><td>" + b.userEmail + "</td>" +
      "<td>" + (movie ? movie.title : "-") + "</td><td>" + (theatre ? theatre.name : "-") + "</td>" +
      "<td>" + b.date + " " + b.time + "</td><td>" + b.seats.join(", ") + "</td>" +
      "<td>" + formatPrice(b.totalAmount) + "</td><td>" + b.paymentMethod + "</td>" +
      "<td>" + (cancelled ? "Cancelled" : "Confirmed") + "</td><td></td>";

    var actionsTd = tr.lastElementChild;
    if (!cancelled) {
      actionsTd.appendChild(makeDeleteButton(function () { adminCancelBooking(b.id); }, "Cancel"));
    }
    actionsTd.appendChild(makeEditButton(function () { adminDeleteBooking(b.id); }, "Delete Record"));
    tbody.appendChild(tr);
  }
}

// cancels a booking and frees up its seats on the related show
function adminCancelBooking(id) {
  if (!confirm("Cancel this booking? The seats will become available again and the customer is refunded.")) return;
  cancelBookingById(id);
  renderBookings();
  renderShows();
  renderDashboard();
}

// permanently removes a booking record from the database
function adminDeleteBooking(id) {
  if (!confirm("Permanently delete this booking record? This cannot be undone.")) return;

  var booking = findById(getBookings(), id);
  // if it was still confirmed, free its seats first so they are not blocked forever
  if (booking && booking.status !== "Cancelled") {
    cancelBookingById(id);
  }
  saveBookings(getBookings().filter(function (b) { return b.id !== id; }));
  renderBookings();
  renderShows();
  renderDashboard();
}

// when shows are deleted, their confirmed bookings are marked cancelled (refunded)
function cancelBookingsForShows(showsToRemove) {
  var showIds = showsToRemove.map(function (s) { return s.id; });
  var bookings = getBookings();
  for (var i = 0; i < bookings.length; i++) {
    if (showIds.indexOf(bookings[i].showId) !== -1 && bookings[i].status !== "Cancelled") {
      bookings[i].status = "Cancelled";
      bookings[i].cancelledOn = new Date().toLocaleString();
    }
  }
  saveBookings(bookings);
}

// ---------- DASHBOARD ----------

function renderDashboard() {
  var bookings = getBookings();
  var confirmed = bookings.filter(function (b) { return b.status !== "Cancelled"; });
  var revenue = confirmed.reduce(function (sum, b) { return sum + b.totalAmount; }, 0);
  var seatsSold = confirmed.reduce(function (sum, b) { return sum + b.seats.length; }, 0);

  var stats = [
    { label: "Movies", value: getMovies().length },
    { label: "Cities", value: getCities().length },
    { label: "Theatres", value: getTheatres().length },
    { label: "Shows", value: getShows().length },
    { label: "Users", value: getUsers().length },
    { label: "Confirmed Bookings", value: confirmed.length },
    { label: "Cancelled Bookings", value: bookings.length - confirmed.length },
    { label: "Seats Sold", value: seatsSold },
    { label: "Total Revenue", value: formatPrice(revenue) }
  ];

  var grid = document.getElementById("statGrid");
  grid.innerHTML = "";
  for (var i = 0; i < stats.length; i++) {
    var card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = "<div class='stat-number'>" + stats[i].value + "</div><div class='stat-label'>" + stats[i].label + "</div>";
    grid.appendChild(card);
  }

  // recent bookings (last 5)
  var movies = getMovies();
  var recentBody = document.getElementById("recentBookingsBody");
  recentBody.innerHTML = "";
  if (bookings.length === 0) {
    recentBody.innerHTML = "<tr><td colspan='6' class='empty-msg'>No bookings yet.</td></tr>";
  }
  var recent = bookings.slice(-5).reverse();
  for (var r = 0; r < recent.length; r++) {
    var b = recent[r];
    var mv = findById(movies, b.movieId);
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + (mv ? "<img src='" + mv.poster + "' class='admin-thumb' alt='" + mv.title + "'>" : "-") + "</td>" +
      "<td>#" + b.id + "</td><td>" + b.userEmail + "</td><td>" + (mv ? mv.title : "-") + "</td>" +
      "<td>" + formatPrice(b.totalAmount) + "</td><td>" + (b.status === "Cancelled" ? "Cancelled" : "Confirmed") + "</td>";
    recentBody.appendChild(tr);
  }

  // bookings per movie
  var perfBody = document.getElementById("moviePerformanceBody");
  perfBody.innerHTML = "";
  for (var m = 0; m < movies.length; m++) {
    var movie = movies[m];
    var movieBookings = confirmed.filter(function (bk) { return bk.movieId === movie.id; });
    var movieSeats = movieBookings.reduce(function (sum, bk) { return sum + bk.seats.length; }, 0);
    var movieRevenue = movieBookings.reduce(function (sum, bk) { return sum + bk.totalAmount; }, 0);
    var row = document.createElement("tr");
    row.innerHTML =
      "<td><img src='" + movie.poster + "' class='admin-thumb' alt='" + movie.title + "'></td>" +
      "<td>" + movie.title + "</td><td>" + movieBookings.length + "</td><td>" + movieSeats + "</td><td>" + formatPrice(movieRevenue) + "</td>";
    perfBody.appendChild(row);
  }
}

// ---------- DATABASE VIEWER ----------
// This tab exists so the actual stored data can be shown live during a
// project demo, without needing to open the browser's Developer Tools.

function renderDatabase() {
  var container = document.getElementById("databaseView");
  container.innerHTML = "";

  for (var i = 0; i < ALL_COLLECTIONS.length; i++) {
    var collection = ALL_COLLECTIONS[i];
    var records = collection.getter();

    var box = document.createElement("div");
    box.className = "db-collection";
    box.innerHTML =
      "<h4>" + collection.label + " <span class='db-key'>GET /" + collection.key + "</span> " +
      "<span class='db-count'>(" + records.length + " record" + (records.length === 1 ? "" : "s") + ")</span></h4>" +
      "<pre class='db-json'>" + JSON.stringify(records, null, 2) + "</pre>";
    container.appendChild(box);
  }
}

// Saves every collection into one JSON file the student can open in a text
// editor (or VS Code) to literally show the "database file" to a teacher.
function downloadDatabase() {
  var fullDatabase = {};
  for (var i = 0; i < ALL_COLLECTIONS.length; i++) {
    fullDatabase[ALL_COLLECTIONS[i].key] = ALL_COLLECTIONS[i].getter();
  }

  var jsonText = JSON.stringify(fullDatabase, null, 2);
  var blob = new Blob([jsonText], { type: "application/json" });
  var url = URL.createObjectURL(blob);

  var link = document.createElement("a");
  link.href = url;
  link.download = "cineshow-database.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ---------- small shared helpers for building table action buttons ----------

function makeEditButton(onClick, label) {
  var btn = document.createElement("button");
  btn.className = "btn btn-small btn-outline";
  btn.textContent = label || "Edit";
  btn.addEventListener("click", onClick);
  return btn;
}

function makeDeleteButton(onClick, label) {
  var btn = document.createElement("button");
  btn.className = "btn btn-small";
  btn.style.backgroundColor = "#e50914";
  btn.textContent = label || "Delete";
  btn.addEventListener("click", onClick);
  return btn;
}
