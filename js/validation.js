// validation.js
// All the regular expressions (regex) used to validate user input across
// the site are kept here in one place, so every page checks input the
// same way.

// Name: only letters and spaces, 2 to 50 characters
var NAME_REGEX = /^[A-Za-z ]{2,50}$/;

// Email: something@something.something (simple but effective check)
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// Indian mobile number: 10 digits, starting with 6, 7, 8 or 9
var PHONE_REGEX = /^[6-9]\d{9}$/;

// Password: at least 6 characters, with at least one letter and one number
var PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

// Card number: exactly 16 digits
var CARD_NUMBER_REGEX = /^\d{16}$/;

// Card expiry: MM/YY format, month between 01-12
var CARD_EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/\d{2}$/;

// CVV: exactly 3 digits
var CVV_REGEX = /^\d{3}$/;

// UPI ID: something@bank (e.g. sandesh@okhdfc)
var UPI_REGEX = /^[\w.\-]{2,256}@[A-Za-z]{2,64}$/;

// Bank account number: 9 to 18 digits
var ACCOUNT_NUMBER_REGEX = /^\d{9,18}$/;

function isValidName(value) {
  return NAME_REGEX.test(value.trim());
}

function isValidEmail(value) {
  return EMAIL_REGEX.test(value.trim());
}

function isValidPhone(value) {
  return PHONE_REGEX.test(value.trim());
}

function isValidPassword(value) {
  return PASSWORD_REGEX.test(value);
}

function isValidCardNumber(value) {
  return CARD_NUMBER_REGEX.test(value.trim());
}

function isValidCardExpiry(value) {
  return CARD_EXPIRY_REGEX.test(value.trim());
}

function isValidCVV(value) {
  return CVV_REGEX.test(value.trim());
}

function isValidUPI(value) {
  return UPI_REGEX.test(value.trim());
}

function isValidAccountNumber(value) {
  return ACCOUNT_NUMBER_REGEX.test(value.trim());
}

// Very basic protection against HTML being typed into text fields
// (so a name/review field can't break the page layout). This is NOT
// real security, just a simple beginner-level safety check.
function sanitizeText(value) {
  return value.replace(/[<>]/g, "");
}
