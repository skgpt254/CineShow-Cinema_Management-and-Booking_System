// common.js
// Small helper functions used on every page: navbar login state, the city
// selector dropdown, and a couple of formatting helpers.
// Plain JavaScript only - no libraries needed.

document.addEventListener("DOMContentLoaded", function () {
  showLoginStatus();
  setupCitySelector();
});

// ---------- login / logout ----------

function getLoggedInUser() {
  var raw = localStorage.getItem("loggedInUser");
  return raw ? JSON.parse(raw) : null;
}

function showLoginStatus() {
  var user = getLoggedInUser();
  var greeting = document.getElementById("userGreeting");
  var loginLink = document.getElementById("loginLink");
  var logoutLink = document.getElementById("logoutLink");
  var adminLink = document.getElementById("adminLink");

  if (user) {
    if (greeting) {
      greeting.innerHTML = "";
      var accountLink = document.createElement("a");
      accountLink.href = "profile.html";
      accountLink.title = "My Account";
      accountLink.textContent = "Hi, " + user.name;   // textContent keeps it safe from HTML
      greeting.appendChild(accountLink);
    }
    if (loginLink) loginLink.style.display = "none";
    if (logoutLink) logoutLink.style.display = "inline-block";
    if (adminLink) adminLink.style.display = (user.role === "admin") ? "inline-block" : "none";
  } else {
    if (greeting) greeting.textContent = "";
    if (loginLink) loginLink.style.display = "inline-block";
    if (logoutLink) logoutLink.style.display = "none";
    if (adminLink) adminLink.style.display = "none";
  }
}

function logoutUser() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
}

// Pages that require login call this at the top of their JS file.
// Pages that require an admin account pass requireAdmin = true.
function requireLogin(requireAdmin) {
  var user = getLoggedInUser();
  if (!user) {
    // remember this page so we can bring the user back after they login
    var currentFile = window.location.pathname.split("/").pop();
    localStorage.setItem("redirectAfterLogin", currentFile + window.location.search);
    alert("Please login to continue.");
    window.location.href = "login.html";
    return null;
  }
  if (requireAdmin && user.role !== "admin") {
    alert("This page is only for admins.");
    window.location.href = "index.html";
    return null;
  }
  return user;
}

// ---------- city selector ----------

function getSelectedCityId() {
  var cities = getCities();
  var saved = localStorage.getItem("selectedCityId");

  // use the saved city only if it still exists (the admin may have deleted it)
  if (saved && findById(cities, saved)) return Number(saved);

  // otherwise default to the first city in the list
  return cities.length > 0 ? cities[0].id : null;
}

function setupCitySelector() {
  var select = document.getElementById("citySelect");
  if (!select) return;

  var cities = getCities();
  var currentCityId = getSelectedCityId();

  select.innerHTML = "";
  for (var i = 0; i < cities.length; i++) {
    var option = document.createElement("option");
    option.value = cities[i].id;
    option.textContent = cities[i].name;
    if (cities[i].id === currentCityId) {
      option.selected = true;
    }
    select.appendChild(option);
  }

  select.addEventListener("change", function () {
    localStorage.setItem("selectedCityId", select.value);
    // reload the page so the movie/theatre lists update for the new city
    window.location.reload();
  });
}

// ---------- small helpers ----------

function getQueryParam(name) {
  var params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function formatPrice(amount) {
  return "₹" + amount;
}

// ---------- show time + cancellation helpers ----------

// Turns a show's date ("2026-12-19") and time ("06:00 PM") into a real Date object
function getShowStartTime(dateText, timeText) {
  var parts = timeText.split(" ");            // ["06:00", "PM"]
  var hourMin = parts[0].split(":");          // ["06", "00"]
  var hour = Number(hourMin[0]);
  var minute = Number(hourMin[1]);

  if (parts[1] === "PM" && hour < 12) hour = hour + 12;
  if (parts[1] === "AM" && hour === 12) hour = 0;

  var start = new Date(dateText + "T00:00:00");
  start.setHours(hour, minute, 0, 0);
  return start;
}

// A booking can be cancelled only if it is still confirmed and the show
// starts more than 2 hours from now (cancellation window)
function canCancelBooking(booking) {
  if (booking.status === "Cancelled") return false;
  var start = getShowStartTime(booking.date, booking.time);
  var twoHours = 2 * 60 * 60 * 1000;
  return (start.getTime() - Date.now()) > twoHours;
}

// Cancels a booking: marks it Cancelled and frees its seats on the show.
// Used by both the customer (my-bookings) and the admin panel.
function cancelBookingById(bookingId) {
  var bookings = getBookings();
  var booking = findById(bookings, bookingId);
  if (!booking || booking.status === "Cancelled") return false;

  var shows = getShows();
  var show = findById(shows, booking.showId);
  if (show) {
    show.bookedSeats = (show.bookedSeats || []).filter(function (seat) {
      return booking.seats.indexOf(seat) === -1;
    });
    saveShows(shows);
  }

  booking.status = "Cancelled";
  booking.cancelledOn = new Date().toLocaleString();
  saveBookings(bookings);
  return true;
}

// ---------- movie summary strip (poster + title + details) ----------
// Used on the seats, payment and success pages so a movie is never shown as text only
function renderMovieStrip(elementId, movie, line2, line3) {
  var box = document.getElementById(elementId);
  if (!box || !movie) return;
  box.innerHTML =
    '<img src="' + movie.poster + '" alt="' + movie.title + '">' +
    '<div><h3>' + movie.title + '</h3>' +
    '<small>' + line2 + '</small><br>' +
    '<small>' + line3 + '</small></div>';
}

// Decides where to send the user right after login / signup
function getPostLoginPage(user) {
  var saved = localStorage.getItem("redirectAfterLogin");
  localStorage.removeItem("redirectAfterLogin");
  if (saved && saved !== "admin.html") return saved;
  if (saved === "admin.html" && user.role === "admin") return saved;
  return (user.role === "admin") ? "admin.html" : "index.html";
}
