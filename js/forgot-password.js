// forgot-password.js - for forgot-password.html
// A simple demo reset: the user proves who they are by entering the email AND
// phone number registered on the account, then chooses a new password.

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("fpBtn").addEventListener("click", resetPassword);
});

function resetPassword() {
  var email = document.getElementById("fpEmail").value.trim();
  var phone = document.getElementById("fpPhone").value.trim();
  var newPassword = document.getElementById("fpNewPassword").value;
  var confirmPassword = document.getElementById("fpConfirmPassword").value;
  var msg = document.getElementById("fpMsg");

  if (email === "" || phone === "" || newPassword === "" || confirmPassword === "") {
    showMsg(msg, "Please fill in all fields.", false);
    return;
  }
  if (!isValidEmail(email)) {
    showMsg(msg, "Please enter a valid email address.", false);
    return;
  }
  if (!isValidPhone(phone)) {
    showMsg(msg, "Phone number should be a valid 10 digit mobile number.", false);
    return;
  }
  if (!isValidPassword(newPassword)) {
    showMsg(msg, "Password must be at least 6 characters and include both letters and numbers.", false);
    return;
  }
  if (newPassword !== confirmPassword) {
    showMsg(msg, "The two passwords do not match.", false);
    return;
  }

  var users = getUsers();
  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase() && users[i].phone === phone) {
      user = users[i];
      break;
    }
  }

  if (!user) {
    showMsg(msg, "No account matches this email and phone number.", false);
    return;
  }

  user.password = newPassword;
  saveUsers(users);

  showMsg(msg, "Password updated successfully! Redirecting to login...", true);
  setTimeout(function () {
    window.location.href = "login.html";
  }, 1200);
}

function showMsg(element, text, isSuccess) {
  element.textContent = text;
  element.classList.remove(isSuccess ? "error" : "success");
  element.classList.add(isSuccess ? "success" : "error");
}
