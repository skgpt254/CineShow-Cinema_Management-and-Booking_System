// my-bookings.js - for my-bookings.html
// Shows every booking of the logged in user (newest first) with the movie
// poster, its status, and a Cancel button when cancellation is still allowed.

document.addEventListener("DOMContentLoaded", function () {
  showMyBookings();
});

function showMyBookings() {
  var list = document.getElementById("bookingsList");
  var loggedInUser = getLoggedInUser();

  if (!loggedInUser) {
    list.innerHTML = "<p class='empty-msg'>Please <a href='login.html'>login</a> to see your bookings.</p>";
    return;
  }

  var myBookings = getBookings().filter(function (b) { return b.userEmail === loggedInUser.email; });

  if (myBookings.length === 0) {
    list.innerHTML = "<p class='empty-msg'>You have no bookings yet. <a href='movies.html'>Book a movie now!</a></p>";
    return;
  }

  myBookings.reverse(); // newest first

  var movies = getMovies();
  var theatres = getTheatres();

  list.innerHTML = "";
  for (var i = 0; i < myBookings.length; i++) {
    let b = myBookings[i];
    var movie = findById(movies, b.movieId);
    var theatre = findById(theatres, b.theatreId);
    var cancelled = (b.status === "Cancelled");

    var snacksText = (b.snacks && b.snacks.length > 0)
      ? b.snacks.map(function (s) { return s.name + " x" + s.qty; }).join(", ")
      : "No snacks";

    var statusHtml = cancelled
      ? '<span class="release-badge badge-cancelled">Cancelled</span>'
      : '<span class="release-badge">Confirmed</span>';

    var card = document.createElement("div");
    card.className = "booking-card";
    card.innerHTML =
      '<div style="display:flex; gap:15px;">' +
        (movie ? '<img src="' + movie.poster + '" alt="' + movie.title + '" style="width:80px; height:115px; object-fit:cover; border-radius:6px;">' : '') +
        '<div>' +
          '<div class="booking-card-id">Booking #' + b.id + ' ' + statusHtml + '</div>' +
          '<p><strong>' + (movie ? movie.title : "Movie removed") + '</strong></p>' +
          '<p>' + (theatre ? theatre.name : "Cinema removed") + '</p>' +
          '<p>' + b.date + ' - ' + b.time + ' (' + b.screen + ')</p>' +
          '<p>Seats: ' + b.seats.join(", ") + '</p>' +
          '<p>Snacks: ' + snacksText + '</p>' +
          '<p>Paid via: ' + b.paymentMethod + '</p>' +
        '</div>' +
      '</div>';

    var right = document.createElement("div");
    right.className = "booking-actions";
    right.innerHTML = '<p style="font-size:20px; font-weight:bold;">' + formatPrice(b.totalAmount) + '</p>';

    if (cancelled) {
      right.innerHTML += '<small>Refund of ' + formatPrice(b.totalAmount) + ' will reach you in 5-7 working days.</small>';
    } else if (canCancelBooking(b)) {
      var btn = document.createElement("button");
      btn.className = "btn btn-small btn-outline";
      btn.textContent = "Cancel Booking";
      btn.addEventListener("click", function () { cancelMyBooking(b.id); });
      right.appendChild(btn);
    } else {
      right.innerHTML += '<small>Cancellation closed (less than 2 hours to show).</small>';
    }

    card.appendChild(right);
    list.appendChild(card);
  }
}

function cancelMyBooking(id) {
  var sure = confirm("Cancel this booking? Your seats will be released and a full refund will be initiated.");
  if (!sure) return;

  var done = cancelBookingById(id);
  if (done) {
    alert("Booking cancelled. Your refund will be processed in 5-7 working days.");
  }
  showMyBookings();
}
