// signup.js - for signup.html
// Validates every field with regex (see validation.js) and makes sure the
// same email or phone number cannot be used to create a second account.

document.addEventListener("DOMContentLoaded", function () {
  // already logged in? no need to see the signup form
  if (getLoggedInUser()) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("signupBtn").addEventListener("click", signupUser);
});

var signupInProgress = false; // stops a double-click from creating two accounts

function signupUser() {
  if (signupInProgress) return;

  var name = document.getElementById("signupName").value.trim();
  var email = document.getElementById("signupEmail").value.trim();
  var phone = document.getElementById("signupPhone").value.trim();
  var password = document.getElementById("signupPassword").value;
  var msg = document.getElementById("signupMsg");

  // ----- basic "required" check -----
  if (name === "" || email === "" || phone === "" || password === "") {
    showMsg(msg, "Please fill in all fields.", false);
    return;
  }

  // ----- regex validation for each field -----
  if (!isValidName(name)) {
    showMsg(msg, "Name should only contain letters and spaces (2-50 characters).", false);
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
  if (!isValidPassword(password)) {
    showMsg(msg, "Password must be at least 6 characters and include both letters and numbers.", false);
    return;
  }

  var users = getUsers();

  // ----- check for an already registered email -----
  var emailExists = users.some(function (u) { return u.email.toLowerCase() === email.toLowerCase(); });
  if (emailExists) {
    showMsg(msg, "An account with this email already exists. Please login instead.", false);
    return;
  }

  // ----- check for an already registered phone number -----
  var phoneExists = users.some(function (u) { return u.phone === phone; });
  if (phoneExists) {
    showMsg(msg, "An account with this phone number already exists. Please login instead.", false);
    return;
  }

  // ----- create the new user -----
  signupInProgress = true;
  document.getElementById("signupBtn").disabled = true;

  var newUser = {
    id: getNextId(users),
    name: sanitizeText(name),
    email: email,
    phone: phone,
    password: password,
    role: "user"
  };

  users.push(newUser);
  saveUsers(users);

  // do NOT log the user in automatically - send them to the login page so
  // they log in themselves with the account they just created. The alert()
  // guarantees the user actually sees the confirmation (it must be
  // dismissed before anything else happens), and the redirect happens
  // immediately after - not on a timer that could be missed or skipped.
  showMsg(msg, "Account created successfully! You can now log in.", true);
  alert("Account created successfully! You can now log in.");
  window.location.href = "login.html";
}

function showMsg(element, text, isSuccess) {
  element.textContent = text;
  element.classList.remove(isSuccess ? "error" : "success");
  element.classList.add(isSuccess ? "success" : "error");
}
