// payment.js - for payment.html
// Snacks are NOT selected by default - the user picks what they want using
// the + / - buttons. The user also picks one of 3 payment methods, and
// each method has its own form + its own validation rules (using the
// regex helpers from validation.js).

var booking = null;      // the seat booking info saved from seats.html
var allSnacks = [];      // list of snacks
var snackQty = {};       // { snackId: quantity } -> starts at 0 for everything
var loggedInUser = null;

document.addEventListener("DOMContentLoaded", function () {
  loggedInUser = requireLogin(false);
  if (!loggedInUser) return;

  var savedBooking = localStorage.getItem("currentBooking");
  if (!savedBooking) {
    alert("No seats selected. Please select seats first.");
    window.location.href = "movies.html";
    return;
  }

  booking = JSON.parse(savedBooking);

  document.getElementById("sumSeats").textContent = booking.seats.map(function (s) { return s.seatId; }).join(", ");
  document.getElementById("sumSeatPrice").textContent = formatPrice(booking.seatTotal);

  var movie = findById(getMovies(), booking.movieId);
  var theatre = findById(getTheatres(), booking.theatreId);
  renderMovieStrip("payMovieStrip", movie,
    (theatre ? theatre.name : "") + " (" + booking.screen + ")",
    booking.date + " at " + booking.time);

  loadSnacks();
  updateGrandTotal();
  setupPaymentMethodToggle();

  document.getElementById("payNowBtn").addEventListener("click", payNow);
});

// ---------- snacks ----------

function loadSnacks() {
  allSnacks = getSnacks();
  renderSnacks();
}

function renderSnacks() {
  var list = document.getElementById("snackList");
  list.innerHTML = "";

  for (var i = 0; i < allSnacks.length; i++) {
    var snack = allSnacks[i];
    snackQty[snack.id] = 0; // nothing selected by default

    var row = document.createElement("div");
    row.className = "snack-item";
    row.innerHTML =
      '<div class="snack-info">' +
        '<img src="' + snack.image + '" class="snack-icon" alt="' + snack.name + '">' +
        '<div>' +
          '<div class="snack-name">' + snack.name + '</div>' +
          '<div class="snack-price">' + formatPrice(snack.price) + ' each</div>' +
        '</div>' +
      '</div>' +
      '<div class="qty-control">' +
        '<button type="button" class="qty-btn" data-snack-id="' + snack.id + '" data-change="-1">-</button>' +
        '<span class="qty-value" id="qty-' + snack.id + '">0</span>' +
        '<button type="button" class="qty-btn" data-snack-id="' + snack.id + '" data-change="1">+</button>' +
      '</div>';

    list.appendChild(row);
  }

  var qtyButtons = document.querySelectorAll(".qty-btn");
  for (var b = 0; b < qtyButtons.length; b++) {
    qtyButtons[b].addEventListener("click", function () {
      var snackId = Number(this.getAttribute("data-snack-id"));
      var change = Number(this.getAttribute("data-change"));
      changeQty(snackId, change);
    });
  }
}

function changeQty(snackId, change) {
  var newQty = snackQty[snackId] + change;
  if (newQty < 0) newQty = 0; // cannot go below 0, no snack is forced on the user

  snackQty[snackId] = newQty;
  document.getElementById("qty-" + snackId).textContent = newQty;
  updateGrandTotal();
}

function getSnackTotal() {
  var total = 0;
  for (var i = 0; i < allSnacks.length; i++) {
    total += allSnacks[i].price * (snackQty[allSnacks[i].id] || 0);
  }
  return total;
}

function updateGrandTotal() {
  var snackTotal = getSnackTotal();
  var grandTotal = booking.seatTotal + snackTotal;

  document.getElementById("sumSnackPrice").textContent = formatPrice(snackTotal);
  document.getElementById("sumGrandTotal").textContent = formatPrice(grandTotal);
}

// ---------- payment method switching ----------

function setupPaymentMethodToggle() {
  var radios = document.querySelectorAll('input[name="paymentMethod"]');
  for (var i = 0; i < radios.length; i++) {
    radios[i].addEventListener("change", showSelectedPaymentForm);
  }
}

function showSelectedPaymentForm() {
  var method = getSelectedPaymentMethod();
  document.getElementById("upiForm").style.display = (method === "upi") ? "block" : "none";
  document.getElementById("cardForm").style.display = (method === "card") ? "block" : "none";
  document.getElementById("netbankingForm").style.display = (method === "netbanking") ? "block" : "none";
  document.getElementById("paymentMsg").textContent = "";
}

function getSelectedPaymentMethod() {
  var radios = document.querySelectorAll('input[name="paymentMethod"]');
  for (var i = 0; i < radios.length; i++) {
    if (radios[i].checked) return radios[i].value;
  }
  return "upi";
}

// ---------- validation per payment method ----------

function validatePaymentDetails() {
  var method = getSelectedPaymentMethod();
  var msg = document.getElementById("paymentMsg");

  if (method === "upi") {
    var upiId = document.getElementById("upiId").value.trim();
    if (!isValidUPI(upiId)) {
      msg.textContent = "Please enter a valid UPI ID (example: name@okhdfc).";
      return null;
    }
    return { method: "UPI", details: "UPI ID: " + upiId };
  }

  if (method === "card") {
    var cardName = document.getElementById("cardName").value.trim();
    var cardNumber = document.getElementById("cardNumber").value.trim();
    var cardExpiry = document.getElementById("cardExpiry").value.trim();
    var cardCvv = document.getElementById("cardCvv").value.trim();

    if (!isValidName(cardName)) {
      msg.textContent = "Please enter the name exactly as printed on the card.";
      return null;
    }
    if (!isValidCardNumber(cardNumber)) {
      msg.textContent = "Card number should be exactly 16 digits.";
      return null;
    }
    if (!isValidCardExpiry(cardExpiry)) {
      msg.textContent = "Expiry date should be in MM/YY format.";
      return null;
    }
    if (!isValidCVV(cardCvv)) {
      msg.textContent = "CVV should be exactly 3 digits.";
      return null;
    }

    // for safety we never store the full card number or CVV - only the
    // last 4 digits are kept, just so the user can recognize their booking
    var maskedCard = "**** **** **** " + cardNumber.slice(-4);
    return { method: "Card", details: maskedCard };
  }

  if (method === "netbanking") {
    var bank = document.getElementById("bankSelect").value;
    var accountNumber = document.getElementById("accountNumber").value.trim();

    if (bank === "") {
      msg.textContent = "Please select your bank.";
      return null;
    }
    if (!isValidAccountNumber(accountNumber)) {
      msg.textContent = "Account number should be 9 to 18 digits.";
      return null;
    }

    var maskedAccount = accountNumber.slice(0, 2) + "******" + accountNumber.slice(-2);
    return { method: "Net Banking (" + bank + ")", details: "A/C " + maskedAccount };
  }

  return null;
}

// ---------- final payment + booking creation ----------

var paymentInProgress = false; // stops a double-click from creating two bookings

function payNow() {
  if (paymentInProgress) return;

  document.getElementById("paymentMsg").textContent = "";

  // defensive re-check: booking should always be set at this point (the
  // page redirects away in DOMContentLoaded if it isn't), but never create
  // a booking with no seats on it under any circumstance
  if (!booking || !booking.seats || booking.seats.length === 0) {
    alert("No seats selected. Please select seats first.");
    window.location.href = "movies.html";
    return;
  }

  var paymentInfo = validatePaymentDetails();
  if (!paymentInfo) return; // the message is already shown by validatePaymentDetails()

  paymentInProgress = true;
  document.getElementById("payNowBtn").disabled = true;

  // make sure nobody else booked one of these seats while we were on this page
  var latestShow = findById(getShows(), booking.showId);
  if (!latestShow) {
    alert("Sorry, this show is no longer available.");
    window.location.href = "movies.html";
    return;
  }
  var chosenSeatIds = booking.seats.map(function (s) { return s.seatId; });
  var alreadyTaken = chosenSeatIds.filter(function (id) {
    return (latestShow.bookedSeats || []).indexOf(id) !== -1;
  });
  if (alreadyTaken.length > 0) {
    alert("Sorry, seat(s) " + alreadyTaken.join(", ") + " were just booked by someone else. Please choose again.");
    window.location.href = "seats.html?showId=" + booking.showId;
    return;
  }

  // build the list of snacks the user actually chose (qty > 0 only)
  var chosenSnacks = [];
  for (var i = 0; i < allSnacks.length; i++) {
    var snack = allSnacks[i];
    var qty = snackQty[snack.id];
    if (qty > 0) {
      chosenSnacks.push({ name: snack.name, price: snack.price, qty: qty });
    }
  }

  var grandTotal = booking.seatTotal + getSnackTotal();

  var bookings = getBookings();
  var newBooking = {
    id: getNextId(bookings),
    userEmail: loggedInUser.email,
    showId: booking.showId,
    movieId: booking.movieId,
    theatreId: booking.theatreId,
    date: booking.date,
    time: booking.time,
    screen: booking.screen,
    seats: booking.seats.map(function (s) { return s.seatId; }),
    snacks: chosenSnacks,
    paymentMethod: paymentInfo.method,
    paymentDetails: paymentInfo.details,
    totalAmount: grandTotal,
    status: "Confirmed",
    bookedOn: new Date().toISOString()
  };

  bookings.push(newBooking);
  saveBookings(bookings);

  // mark these seats as booked on the show, so nobody else can pick them
  var shows = getShows();
  var show = findById(shows, booking.showId);
  if (show) {
    show.bookedSeats = (show.bookedSeats || []).concat(newBooking.seats);
    saveShows(shows);
  }

  localStorage.setItem("lastBooking", JSON.stringify(newBooking));
  localStorage.removeItem("currentBooking");
  window.location.href = "success.html";
}
