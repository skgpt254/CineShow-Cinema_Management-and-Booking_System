// data.js
// This file is our "database" layer. The actual data now lives in a real
// backend: JSON Server, reading and writing the file "db.json" (see
// README.md for how to start it). Every other JS file still calls the same
// functions as before - getMovies(), saveBookings(), etc. - so this is the
// ONLY file that needed to change when we moved from localStorage to a
// real server. That is the whole point of keeping a separate data layer.
//
// HOW IT TALKS TO THE SERVER
// We use jQuery's AJAX function ($.ajax) to send real HTTP requests to
// JSON Server at API_BASE below. Every request uses { async: false } on
// purpose: it makes $.ajax wait for the server's reply before the line of
// code after it runs, so getMovies() can still simply "return" an array,
// exactly like it used to with localStorage. This keeps every other page's
// JavaScript short and easy to read (no callbacks or promises needed), at
// the small cost of the page waiting a moment for each request - perfectly
// fine for a local college project talking to a server on the same laptop.
//
// IMPORTANT: "npm start" now runs JSON Server WITH --static, which serves
// this entire project folder AND the REST API from the exact same address
// (http://localhost:3000). That is deliberate: it means every page and the
// API are on the same origin, so there is no cross-origin request involved
// at all - no CORS, and no file:// quirks some browsers have with AJAX or
// localStorage across different pages. API_BASE is left empty ("") so
// every request below goes to whatever address the page itself was loaded
// from (e.g. "/movies" instead of a hardcoded host), which keeps this
// working even if the port is ever changed.
//
// START THE BACKEND FIRST: run "npm start" in this folder, then open
// http://localhost:3000 in your browser (see README.md) - do NOT open the
// .html files directly (by double-clicking them) any more, since that
// opens them on a different origin than the API and can behave
// unreliably in some browsers.

var API_BASE = "";
var backendIsDown = false; // true after the first failed request, so we only show one alert

// ---------- generic AJAX helpers (GET / POST / PUT / PATCH / DELETE) ----------

function apiRequest(method, path, body) {
  var result = null;
  $.ajax({
    url: API_BASE + path,
    method: method,
    async: false,
    contentType: "application/json",
    data: body !== undefined ? JSON.stringify(body) : undefined,
    dataType: "json",
    success: function (data) { result = data; },
    error: function (xhr) {
      backendIsDown = true;
      showBackendDownBanner();
    }
  });
  return result;
}

// Returns true if the most recent request to the backend failed. Pages use
// this to tell the difference between "the server said there is genuinely
// no data" and "the server could not be reached at all" - those two cases
// need very different messages, or an empty result looks like a bug.
function isBackendDown() { return backendIsDown; }

// Shows one persistent red banner at the top of the page (instead of a
// one-time alert() popup) so the problem stays visible no matter how many
// AJAX calls fail while the page is open, and does not block the page with
// a dialog the user has to click through repeatedly.
function showBackendDownBanner() {
  if (document.getElementById("backendDownBanner")) return; // already shown
  var banner = document.createElement("div");
  banner.id = "backendDownBanner";
  banner.style.cssText =
    "position:fixed;top:0;left:0;right:0;z-index:9999;background:#c0392b;color:#fff;" +
    "padding:10px 16px;font-size:14px;text-align:center;font-family:Arial,sans-serif;";
  banner.innerHTML =
    "Could not reach the backend. Make sure <code>npm start</code> is running in the " +
    "project folder and that this page was opened from http://localhost:3000 (not by " +
    "double-clicking the .html file), then " +
    "<a href='#' onclick='location.reload();return false;' " +
    "style='color:#fff;text-decoration:underline;'>reload this page</a>.";
  document.body.insertBefore(banner, document.body.firstChild);
}

function apiGet(path) { return apiRequest("GET", path) || []; }
function apiPost(path, body) { return apiRequest("POST", path, body); }
function apiPut(path, body) { return apiRequest("PUT", path, body); }
function apiPatch(path, body) { return apiRequest("PATCH", path, body); }
function apiDelete(path) { return apiRequest("DELETE", path); }

// Works out the next id to use when adding a new record (max existing id + 1).
// IDs are still assigned on the browser side (simple for a beginner project);
// JSON Server accepts a specific id in a POST body as long as nothing else
// already uses it, which is guaranteed here because we just read the
// current highest id from the server first.
function getNextId(array) {
  var maxId = 0;
  for (var i = 0; i < array.length; i++) {
    if (array[i].id > maxId) maxId = array[i].id;
  }
  return maxId + 1;
}

// ---------- "save a whole collection" helper ----------
// Older code in this project (admin.js, payment.js, common.js, etc.) was
// written for localStorage: it reads a whole array, changes it in memory
// (push a new record / edit one / filter one out), then calls something
// like saveMovies(movies) to save the WHOLE array back. A REST API like
// JSON Server does not have one endpoint to "replace the whole list" -
// every change has to be its own POST (create), PUT (update) or DELETE
// (remove) call to /movies/:id. So syncCollection() compares the array the
// page built against what the server currently has, and sends exactly the
// right POST/PUT/DELETE requests to make the server match it. This means
// every add/edit/delete you do anywhere in the app becomes a real,
// separate REST request - you can watch them happen in your browser's
// Network tab - while every page's own code stays exactly as simple as it
// was with localStorage.
function syncCollection(resource, newList) {
  var oldList = apiGet("/" + resource);
  var oldIds = oldList.map(function (r) { return r.id; });
  var newIds = newList.map(function (r) { return r.id; });

  for (var i = 0; i < oldList.length; i++) {
    if (newIds.indexOf(oldList[i].id) === -1) {
      apiDelete("/" + resource + "/" + oldList[i].id); // DELETE - removed record
    }
  }
  for (var j = 0; j < newList.length; j++) {
    var record = newList[j];
    if (oldIds.indexOf(record.id) === -1) {
      apiPost("/" + resource, record); // POST - brand new record
    } else {
      apiPut("/" + resource + "/" + record.id, record); // PUT - existing record, resend full copy
    }
  }
}

// ---------- getters / setters for each collection ----------
// Each one is now a real REST resource at API_BASE + "/<name>" inside db.json.

function getCities() { return apiGet("/cities"); }
function saveCities(data) { syncCollection("cities", data); }

function getTheatres() { return apiGet("/theatres"); }
function saveTheatres(data) { syncCollection("theatres", data); }

function getMovies() { return apiGet("/movies"); }
function saveMovies(data) { syncCollection("movies", data); }

function getShows() { return apiGet("/shows"); }
function saveShows(data) { syncCollection("shows", data); }

function getSnacks() { return apiGet("/snacks"); }
function saveSnacks(data) { syncCollection("snacks", data); }

function getUsers() { return apiGet("/users"); }
function saveUsers(data) { syncCollection("users", data); }

function getBookings() { return apiGet("/bookings"); }
function saveBookings(data) { syncCollection("bookings", data); }

// list of every collection, used by the admin "Database" tab to show
// everything in one place without repeating this list in several files
var ALL_COLLECTIONS = [
  { label: "Cities", key: "cities", getter: getCities },
  { label: "Theatres", key: "theatres", getter: getTheatres },
  { label: "Movies", key: "movies", getter: getMovies },
  { label: "Shows", key: "shows", getter: getShows },
  { label: "Snacks", key: "snacks", getter: getSnacks },
  { label: "Users", key: "users", getter: getUsers },
  { label: "Bookings", key: "bookings", getter: getBookings }
];

// ---------- small helper lookups used across pages ----------

function findById(array, id) {
  id = Number(id);
  for (var i = 0; i < array.length; i++) {
    if (array[i].id === id) return array[i];
  }
  return null;
}

// Returns the city a theatre belongs to
function getCityOfTheatre(theatreId) {
  var theatre = findById(getTheatres(), theatreId);
  if (!theatre) return null;
  return findById(getCities(), theatre.cityId);
}

// ---------- seed data (only used by resetAllData(), below) ----------
// This is the same starting data that db.json ships with. "Reset Demo
// Data" in the admin panel calls resetAllData() to put the server's data
// back to exactly this, in case the demo data gets messed up while testing.

var DEFAULT_CITIES = [
  { id: 1, name: "Mathura" },
  { id: 2, name: "Agra" },
  { id: 3, name: "Delhi NCR" },
  { id: 4, name: "Noida" }
];

var DEFAULT_THEATRES = [
  { id: 1, name: "CineShow Grand Multiplex", location: "Civil Lines, Mathura", cityId: 1, image: "images/cinema1.svg" },
  { id: 2, name: "CineShow Krishna Plaza", location: "Vrindavan Road, Mathura", cityId: 1, image: "images/cinema4.svg" },
  { id: 3, name: "CineShow Imperial IMAX", location: "Sanjay Place, Agra", cityId: 2, image: "images/cinema2.svg" },
  { id: 4, name: "CineShow Heritage Screen", location: "Connaught Place, Delhi", cityId: 3, image: "images/cinema3.svg" },
  { id: 5, name: "CineShow Saket Luxe", location: "Saket, South Delhi", cityId: 3, image: "images/cinema5.svg" },
  { id: 6, name: "CineShow Sector 18 Multiplex", location: "Sector 18, Noida", cityId: 4, image: "images/cinema6.svg" }
];

// Only these nine titles are shown in the app (project requirement). Each
// belongs to one content "category" (Movie, Film, Web Series, Drama, Anime
// or Shows). For titles whose official release date, runtime, director or
// cast is not confirmed yet, the field says "To be announced" instead of a
// made-up value. Posters are original CineShow artwork made for this
// project, not official studio posters.
var DEFAULT_MOVIES = [
  { id: 1, title: "Ranabaalli", category: "Movie", language: "Kannada", genre: "Action, Drama", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-ranabaalli.svg", director: "To be announced", cast: "To be announced", synopsis: "Details for this title have not been officially confirmed yet. Information will be updated here once available." },
  { id: 2, title: "Jailer 2", category: "Movie", language: "Tamil", genre: "Action, Thriller", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-jailer-2.svg", director: "To be announced", cast: "To be announced", synopsis: "The sequel to the hit action film Jailer. Official plot details have not been confirmed yet." },
  { id: 3, title: "The Vvaan", category: "Film", language: "Hindi", genre: "Drama", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-the-vvaan.svg", director: "To be announced", cast: "To be announced", synopsis: "Details for this title have not been officially confirmed yet. Information will be updated here once available." },
  { id: 4, title: "Hanuman Ansh", category: "Anime", language: "Hindi", genre: "Mythology, Animation", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-hanuman-ansh.svg", director: "To be announced", cast: "To be announced", synopsis: "An animated mythological title. Official plot and cast details have not been confirmed yet." },
  { id: 5, title: "Avengers: Doomsday", category: "Film", language: "English", genre: "Action, Adventure, Sci-Fi", certificate: "UA", releaseDate: "18 Dec 2026", duration: 180, poster: "images/poster-avengers-doomsday.svg", director: "Anthony Russo, Joe Russo", cast: "Marvel Studios ensemble cast", synopsis: "Earth's mightiest heroes assemble once more to face a multiversal threat tied to the enigmatic Victor Von Doom." },
  { id: 6, title: "418", category: "Shows", language: "Hindi", genre: "Drama, Thriller", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-418.svg", director: "To be announced", cast: "To be announced", synopsis: "Details for this title have not been officially confirmed yet. Information will be updated here once available." },
  { id: 7, title: "Ramayana", category: "Film", language: "Hindi", genre: "Mythology, Drama, Action", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-ramayana.svg", director: "To be announced", cast: "To be announced", synopsis: "A big-budget mythological retelling. Official release details have not been confirmed yet." },
  { id: 8, title: "OM Operation Mole", category: "Web Series", language: "Hindi", genre: "Thriller, Spy", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-om-operation-mole.svg", director: "To be announced", cast: "To be announced", synopsis: "A spy-thriller web series. Official plot and cast details have not been confirmed yet." },
  { id: 9, title: "Kaali Kheti", category: "Drama", language: "Hindi", genre: "Drama", certificate: "To be announced", releaseDate: "To be announced", duration: null, poster: "images/poster-kaali-kheti.svg", director: "To be announced", cast: "To be announced", synopsis: "A rural drama. Official plot and cast details have not been confirmed yet." }
];

// Every show belongs to one theatre, and every theatre belongs to one city -
// so a show's city is always found through its theatre (we don't repeat it here).
// Only movie id 5 (Avengers: Doomsday) has a confirmed real-world release date,
// so its 4 shows below are the only ones presented as real. The other eight
// titles have no confirmed release date yet, but the booking workflow needs
// to be demonstrable for every title - so each of them also gets a couple of
// sample shows too (marked internally with "demo: true", not shown in the
// UI) purely so the full search -> seats -> payment -> confirmation flow
// can be demoed/tested end to end for every title in the project.
var DEFAULT_SHOWS = [
  { id: 1, movieId: 5, theatreId: 1, date: "2026-12-18", time: "09:00 AM", screen: "Screen 1", price: 280, bookedSeats: [] },
  { id: 2, movieId: 5, theatreId: 3, date: "2026-12-18", time: "08:00 PM", screen: "IMAX Screen", price: 400, bookedSeats: ["G1", "G2", "G3"] },
  { id: 3, movieId: 5, theatreId: 4, date: "2026-12-19", time: "03:00 PM", screen: "Screen 2", price: 300, bookedSeats: [] },
  { id: 4, movieId: 5, theatreId: 6, date: "2026-12-19", time: "07:00 PM", screen: "Screen 3", price: 290, bookedSeats: ["F1", "F2"] },

  { id: 5, movieId: 1, theatreId: 1, date: "2026-12-20", time: "10:00 AM", screen: "Screen 1", price: 200, bookedSeats: [], demo: true },
  { id: 6, movieId: 1, theatreId: 2, date: "2026-12-21", time: "06:00 PM", screen: "Screen 2", price: 220, bookedSeats: [], demo: true },

  { id: 7, movieId: 2, theatreId: 1, date: "2026-12-20", time: "01:00 PM", screen: "Screen 2", price: 210, bookedSeats: [], demo: true },
  { id: 8, movieId: 2, theatreId: 3, date: "2026-12-21", time: "09:00 PM", screen: "Screen 1", price: 230, bookedSeats: [], demo: true },

  { id: 9, movieId: 3, theatreId: 2, date: "2026-12-22", time: "11:00 AM", screen: "Screen 1", price: 190, bookedSeats: [], demo: true },
  { id: 10, movieId: 3, theatreId: 4, date: "2026-12-23", time: "05:00 PM", screen: "Screen 2", price: 240, bookedSeats: [], demo: true },

  { id: 11, movieId: 4, theatreId: 1, date: "2026-12-22", time: "02:30 PM", screen: "Screen 2", price: 180, bookedSeats: [], demo: true },
  { id: 12, movieId: 4, theatreId: 5, date: "2026-12-23", time: "07:30 PM", screen: "Screen 1", price: 250, bookedSeats: [], demo: true },

  { id: 13, movieId: 6, theatreId: 3, date: "2026-12-24", time: "12:00 PM", screen: "Screen 2", price: 200, bookedSeats: [], demo: true },
  { id: 14, movieId: 6, theatreId: 6, date: "2026-12-25", time: "06:30 PM", screen: "Screen 1", price: 230, bookedSeats: [], demo: true },

  { id: 15, movieId: 7, theatreId: 2, date: "2026-12-24", time: "09:30 AM", screen: "Screen 1", price: 280, bookedSeats: [], demo: true },
  { id: 16, movieId: 7, theatreId: 4, date: "2026-12-25", time: "08:00 PM", screen: "Screen 2", price: 300, bookedSeats: [], demo: true },

  { id: 17, movieId: 8, theatreId: 1, date: "2026-12-26", time: "03:00 PM", screen: "Screen 3", price: 220, bookedSeats: [], demo: true },
  { id: 18, movieId: 8, theatreId: 5, date: "2026-12-27", time: "07:00 PM", screen: "Screen 2", price: 240, bookedSeats: [], demo: true },

  { id: 19, movieId: 9, theatreId: 3, date: "2026-12-26", time: "11:30 AM", screen: "Screen 1", price: 210, bookedSeats: [], demo: true },
  { id: 20, movieId: 9, theatreId: 6, date: "2026-12-27", time: "09:30 PM", screen: "Screen 3", price: 260, bookedSeats: [], demo: true }
];

var DEFAULT_SNACKS = [
  { id: 1, name: "Large Salted Popcorn", price: 210, image: "images/snack-popcorn.svg" },
  { id: 2, name: "Chilled Soft Drink (500ml)", price: 120, image: "images/snack-drink.svg" },
  { id: 3, name: "Cheesy Nachos", price: 230, image: "images/snack-nachos.svg" },
  { id: 4, name: "Chocolate Cake Slice", price: 150, image: "images/snack-cake.svg" },
  { id: 5, name: "Veg Puff (2 pcs)", price: 90, image: "images/snack-puff.svg" }
];

// Default accounts. "admin" role can access admin.html, "user" role is a
// normal customer. Note: for a real project passwords should be hashed on
// the server - here they are kept simple on purpose, for classroom clarity.
var DEFAULT_USERS = [
  { id: 1, name: "Admin", email: "admin@cineshow.com", phone: "9999999999", password: "Admin@123", role: "admin" },
  { id: 2, name: "Demo User", email: "demo@cineshow.com", phone: "9876543210", password: "Demo@123", role: "user" }
];

var DEFAULT_BOOKINGS = [];

// Puts the server's data back to exactly the seed data above (used by the
// "Reset Demo Data" admin button). Every collection is synced with
// syncCollection(), the same function every normal save uses, so this is
// really just seven ordinary saves - nothing special about reset.
function resetAllData() {
  saveCities(DEFAULT_CITIES);
  saveTheatres(DEFAULT_THEATRES);
  saveMovies(DEFAULT_MOVIES);
  saveShows(DEFAULT_SHOWS);
  saveSnacks(DEFAULT_SNACKS);
  saveUsers(DEFAULT_USERS);
  saveBookings(DEFAULT_BOOKINGS);
  localStorage.removeItem("selectedCityId"); // this one stays in localStorage - see README Section 1
}
