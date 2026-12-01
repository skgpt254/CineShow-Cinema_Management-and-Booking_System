// login.js - for login.html
// NOTE: this is a learning project, so the password is just checked as plain
// text against the users saved on the JSON Server backend (see js/data.js).
// A real application should never store or check passwords like this - it
// should hash them on a proper server. We also never show stored passwords
// anywhere in the UI.

document.addEventListener("DOMContentLoaded", function () {
  // already logged in? no need to see the login form again
  var current = getLoggedInUser();
  if (current) {
    window.location.href = (current.role === "admin") ? "admin.html" : "index.html";
    return;
  }

  document.getElementById("loginBtn").addEventListener("click", loginUser);

  // pressing Enter in the password box also logs in
  document.getElementById("loginPassword").addEventListener("keydown", function (e) {
    if (e.key === "Enter") loginUser();
  });
});

function loginUser() {
  var email = document.getElementById("loginEmail").value.trim();
  var password = document.getElementById("loginPassword").value;
  var msg = document.getElementById("loginMsg");

  if (email === "" || password === "") {
    showMsg(msg, "Please enter both email and password.", false);
    return;
  }

  if (!isValidEmail(email)) {
    showMsg(msg, "Please enter a valid email address.", false);
    return;
  }

  var users = getUsers();
  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase()) {
      user = users[i];
      break;
    }
  }

  if (!user) {
    showMsg(msg, "No account found with this email. Please sign up first.", false);
    return;
  }

  if (user.password !== password) {
    showMsg(msg, "Incorrect password. Please try again.", false);
    return;
  }

  // save logged in user (without password) in localStorage
  var loggedInUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));

  showMsg(msg, "Login successful! Redirecting...", true);

  setTimeout(function () {
    window.location.href = getPostLoginPage(user);
  }, 700);
}

function showMsg(element, text, isSuccess) {
  element.textContent = text;
  element.classList.remove(isSuccess ? "error" : "success");
  element.classList.add(isSuccess ? "success" : "error");
}
