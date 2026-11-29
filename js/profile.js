// profile.js - for profile.html
// Shows the logged in user's details and lets them change their password.

document.addEventListener("DOMContentLoaded", function () {
  var sessionUser = requireLogin(false);
  if (!sessionUser) return;

  var user = findById(getUsers(), sessionUser.id);
  if (!user) {
    // the account was deleted by an admin: log the person out
    alert("Your account no longer exists.");
    logoutUser();
    return;
  }

  var myBookings = getBookings().filter(function (b) { return b.userEmail === user.email; });
  var confirmed = myBookings.filter(function (b) { return b.status !== "Cancelled"; }).length;

  document.getElementById("profileBox").innerHTML =
    '<h3 style="margin-top:0;">Account Details</h3>' +
    '<div class="summary-row"><span>Name</span><span>' + user.name + '</span></div>' +
    '<div class="summary-row"><span>Email</span><span>' + user.email + '</span></div>' +
    '<div class="summary-row"><span>Phone</span><span>' + user.phone + '</span></div>' +
    '<div class="summary-row"><span>Account Type</span><span>' + (user.role === "admin" ? "Administrator" : "Customer") + '</span></div>' +
    '<div class="summary-row"><span>Total Bookings</span><span>' + myBookings.length + ' (' + confirmed + ' active)</span></div>' +
    '<p style="margin-top:10px;"><a href="my-bookings.html">View my bookings</a></p>';

  document.getElementById("changePasswordBtn").addEventListener("click", changePassword);
});

function changePassword() {
  var oldPassword = document.getElementById("oldPassword").value;
  var newPassword = document.getElementById("newPassword").value;
  var confirmPassword = document.getElementById("confirmNewPassword").value;
  var msg = document.getElementById("profileMsg");

  if (oldPassword === "" || newPassword === "" || confirmPassword === "") {
    showMsg(msg, "Please fill in all fields.", false);
    return;
  }

  var users = getUsers();
  var user = findById(users, getLoggedInUser().id);

  if (!user || user.password !== oldPassword) {
    showMsg(msg, "Your current password is incorrect.", false);
    return;
  }
  if (!isValidPassword(newPassword)) {
    showMsg(msg, "New password must be at least 6 characters and include both letters and numbers.", false);
    return;
  }
  if (newPassword === oldPassword) {
    showMsg(msg, "The new password must be different from the current one.", false);
    return;
  }
  if (newPassword !== confirmPassword) {
    showMsg(msg, "The two new passwords do not match.", false);
    return;
  }

  user.password = newPassword;
  saveUsers(users);

  document.getElementById("oldPassword").value = "";
  document.getElementById("newPassword").value = "";
  document.getElementById("confirmNewPassword").value = "";
  showMsg(msg, "Password updated successfully.", true);
}

function showMsg(element, text, isSuccess) {
  element.textContent = text;
  element.classList.remove(isSuccess ? "error" : "success");
  element.classList.add(isSuccess ? "success" : "error");
}
