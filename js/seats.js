// seats.js - for seats.html
// Builds a seat layout that looks like a real cinema hall:
// rows A-H, a center aisle, and 3 seat categories with different prices.

var rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
var seatsPerRow = 12;          // seats in each row
var seatsBeforeAisle = 6;      // how many seats before the center walking aisle
var maxSeatsPerBooking = 8;    // a user can book at most 8 seats at once

var currentShow = null;
var bookedSeats = [];
var selectedSeats = []; // array of { seatId, category, price }

document.addEventListener("DOMContentLoaded", function () {
  // login is required before picking seats (not only on the payment page),
  // so a seat selection is never lost to a login redirect part-way through
  if (!requireLogin(false)) return;

  var showId = getQueryParam("showId");

  if (!showId) {
    document.getElementById("seatMap").innerHTML = "<p>No show selected.</p>";
    return;
  }

  currentShow = findById(getShows(), showId);

  if (!currentShow) {
    document.getElementById("seatMap").innerHTML = "<p>Show not found.</p>";
    return;
  }

  bookedSeats = currentShow.bookedSeats || [];

  var movie = findById(getMovies(), currentShow.movieId);
  var theatre = findById(getTheatres(), currentShow.theatreId);
  document.getElementById("showInfoTitle").textContent = "Select Your Seats";
  renderMovieStrip("seatMovieStrip", movie,
    (theatre ? theatre.name : "") + " (" + currentShow.screen + ")",
    currentShow.date + " at " + currentShow.time);

  showCategoryPrices(currentShow.price);
  buildSeatMap();

  document.getElementById("proceedBtn").addEventListener("click", proceedToPayment);
});

function getCategory(rowLetter) {
  if (rowLetter === "A" || rowLetter === "B") return "silver";
  if (rowLetter === "C" || rowLetter === "D" || rowLetter === "E") return "gold";
  return "premium"; // F, G, H -> back rows, recliner seats
}

function getPrice(category, basePrice) {
  if (category === "silver") return basePrice;
  if (category === "gold") return basePrice + 60;
  return basePrice + 120; // premium
}

function showCategoryPrices(basePrice) {
  document.getElementById("categoryPrices").innerHTML =
    '<span><span class="legend-box" style="background-color:#e4e7eb;"></span> Silver: ' + formatPrice(getPrice("silver", basePrice)) + '</span>' +
    '<span><span class="legend-box" style="background-color:#fbf1da;"></span> Gold: ' + formatPrice(getPrice("gold", basePrice)) + '</span>' +
    '<span><span class="legend-box" style="background-color:#ede4fb;"></span> Premium: ' + formatPrice(getPrice("premium", basePrice)) + '</span>';
}

function buildSeatMap() {
  var seatMap = document.getElementById("seatMap");
  seatMap.innerHTML = "";

  for (var r = 0; r < rows.length; r++) {
    var rowLetter = rows[r];
    var category = getCategory(rowLetter);

    var rowDiv = document.createElement("div");
    rowDiv.className = "seat-row";
    rowDiv.innerHTML = '<div class="row-label">' + rowLetter + '</div>';

    var blockDiv = document.createElement("div");
    blockDiv.className = "seat-block";

    for (var seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
      var seatId = rowLetter + seatNum;
      var isBooked = bookedSeats.indexOf(seatId) !== -1;

      var seatDiv = document.createElement("div");
      seatDiv.className = "seat " + category + (isBooked ? " booked" : "");
      seatDiv.textContent = seatNum;
      seatDiv.setAttribute("data-seat", seatId);
      seatDiv.setAttribute("data-category", category);
      seatDiv.addEventListener("click", function () { toggleSeat(this); });

      blockDiv.appendChild(seatDiv);

      // add the walking aisle gap after the first half of seats
      if (seatNum === seatsBeforeAisle) {
        var gap = document.createElement("div");
        gap.className = "seat-aisle-gap";
        blockDiv.appendChild(gap);
      }
    }

    rowDiv.appendChild(blockDiv);
    seatMap.appendChild(rowDiv);
  }
}

function toggleSeat(seatDiv) {
  if (seatDiv.classList.contains("booked")) {
    return; // can't select an already booked seat
  }

  var seatId = seatDiv.getAttribute("data-seat");
  var category = seatDiv.getAttribute("data-category");

  if (seatDiv.classList.contains("selected")) {
    seatDiv.classList.remove("selected");
    selectedSeats = selectedSeats.filter(function (s) { return s.seatId !== seatId; });
  } else {
    if (selectedSeats.length >= maxSeatsPerBooking) {
      alert("You can book a maximum of " + maxSeatsPerBooking + " seats at a time.");
      return;
    }
    seatDiv.classList.add("selected");
    var price = getPrice(category, currentShow.price);
    selectedSeats.push({ seatId: seatId, category: category, price: price });
  }

  updateSummary();
}

function updateSummary() {
  var proceedBtn = document.getElementById("proceedBtn");

  if (selectedSeats.length === 0) {
    document.getElementById("selectedSeatsText").textContent = "None";
    document.getElementById("seatTotalPrice").textContent = "₹0";
    proceedBtn.disabled = true;
    return;
  }

  var seatIds = selectedSeats.map(function (s) { return s.seatId; });
  var total = selectedSeats.reduce(function (sum, s) { return sum + s.price; }, 0);

  document.getElementById("selectedSeatsText").textContent = seatIds.join(", ");
  document.getElementById("seatTotalPrice").textContent = formatPrice(total);
  proceedBtn.disabled = false;
}

var proceedInProgress = false; // stops a double-click from navigating twice

function proceedToPayment() {
  if (proceedInProgress) return;
  if (selectedSeats.length === 0) return;
  proceedInProgress = true;
  document.getElementById("proceedBtn").disabled = true;

  var seatTotal = selectedSeats.reduce(function (sum, s) { return sum + s.price; }, 0);

  var bookingData = {
    showId: currentShow.id,
    movieId: currentShow.movieId,
    theatreId: currentShow.theatreId,
    date: currentShow.date,
    time: currentShow.time,
    screen: currentShow.screen,
    seats: selectedSeats,
    seatTotal: seatTotal
  };

  // save this booking-in-progress so the payment page can read it
  localStorage.setItem("currentBooking", JSON.stringify(bookingData));
  window.location.href = "payment.html";
}
