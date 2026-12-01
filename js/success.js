// success.js - for success.html
// Reads the booking we just saved (from payment.js) and shows a ticket summary

document.addEventListener("DOMContentLoaded", function () {
  var lastBooking = JSON.parse(localStorage.getItem("lastBooking"));
  var box = document.getElementById("bookingSummary");

  if (!lastBooking) {
    box.innerHTML = "<p>No recent booking found. Go to <a href='my-bookings.html'>My Bookings</a> to see your tickets.</p>";
    return;
  }

  var movie = findById(getMovies(), lastBooking.movieId);
  var theatre = findById(getTheatres(), lastBooking.theatreId);

  var snacksText = "None";
  if (lastBooking.snacks && lastBooking.snacks.length > 0) {
    snacksText = lastBooking.snacks.map(function (s) { return s.name + " x" + s.qty; }).join(", ");
  }

  box.innerHTML =
    (movie ? '<img src="' + movie.poster + '" alt="' + movie.title + '" style="width:120px; margin:0 auto 15px auto; border-radius:6px;">' : '') +
    '<div class="summary-row"><span>Booking ID</span><span>#' + lastBooking.id + '</span></div>' +
    '<div class="summary-row"><span>Movie</span><span>' + (movie ? movie.title : "") + '</span></div>' +
    '<div class="summary-row"><span>Cinema</span><span>' + (theatre ? theatre.name : "") + '</span></div>' +
    '<div class="summary-row"><span>Date &amp; Time</span><span>' + lastBooking.date + ' - ' + lastBooking.time + '</span></div>' +
    '<div class="summary-row"><span>Screen</span><span>' + lastBooking.screen + '</span></div>' +
    '<div class="summary-row"><span>Seats</span><span>' + lastBooking.seats.join(", ") + '</span></div>' +
    '<div class="summary-row"><span>Snacks</span><span>' + snacksText + '</span></div>' +
    '<div class="summary-row"><span>Payment Method</span><span>' + lastBooking.paymentMethod + '</span></div>' +
    '<div class="summary-total"><span>Total Paid</span><span>' + formatPrice(lastBooking.totalAmount) + '</span></div>';
});
