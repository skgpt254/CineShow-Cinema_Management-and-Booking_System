// movie-details.js - for movie-details.html
// Reads movieId from the URL (?movieId=1) and shows that movie's details.

document.addEventListener("DOMContentLoaded", function () {
  var movieId = getQueryParam("movieId");
  var box = document.getElementById("movieDetailsBox");

  if (!movieId) {
    box.innerHTML = "<p>No movie selected. Please go back to <a href='movies.html'>Movies</a>.</p>";
    return;
  }

  var movie = findById(getMovies(), movieId);

  if (!movie) {
    box.innerHTML = "<p>Movie not found.</p>";
    return;
  }

  box.innerHTML =
    '<img src="' + movie.poster + '" class="movie-poster" alt="' + movie.title + '">' +
    '<div class="movie-info">' +
      '<h1>' + movie.title + '</h1>' +
      '<p><span class="label">Category:</span> ' + movie.category + '</p>' +
      '<p><span class="label">Language:</span> ' + movie.language + '</p>' +
      '<p><span class="label">Genre:</span> ' + movie.genre + '</p>' +
      '<p><span class="label">Duration:</span> ' + (movie.duration ? movie.duration + ' mins' : 'To be announced') + '</p>' +
      '<p><span class="label">Certificate:</span> ' + movie.certificate + '</p>' +
      '<p><span class="label">Release Date:</span> ' + movie.releaseDate + '</p>' +
      '<p><span class="label">Availability:</span> ' + (movie.releaseDate === "To be announced" ? "Not yet released" : "Showing now") + '</p>' +
      '<p><span class="label">Director:</span> ' + movie.director + '</p>' +
      '<p><span class="label">Cast:</span> ' + movie.cast + '</p>' +
      '<p style="margin-top:10px;">' + movie.synopsis + '</p>' +
      // Passing the movie id in the URL so the booking page already knows
      // which movie was picked - the user should NOT be asked to choose it again.
      '<a href="booking.html?movieId=' + movie.id + '" class="btn mt-20">Book Now</a>' +
    '</div>';
});
