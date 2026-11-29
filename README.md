# CineShow — Movie, Web Series, Drama, Anime & Show Booking System

A full ticket-booking platform for films, web series, dramas, anime and shows, built on
**HTML, CSS, JavaScript, jQuery + AJAX, and a JSON Server REST backend** — every add, edit
and delete anywhere in the app is a real HTTP request against a live database file (`db.json`),
nothing is faked with hardcoded arrays or localStorage standing in for a backend.

**Live Demo:** [Website](https://fullstack-miniproject.vercel.app/index.html)

**Repository:** https://github.com/skgpt254/CineShow-Cinema_Management-and-Booking_System

---

## Overview

CineShow replicates a complete cinema-booking journey end to end: discover a title → pick a
city, cinema and showtime → select seats on a realistic seat map → add snacks → pay → get a
printable ticket. It also ships a full 9-tab admin panel for managing movies, theatres,
cities, shows, snacks, users and bookings.

## Objectives

- Model the full theatre-booking domain: cities → theatres → shows → seats → bookings, with
  correct foreign-key relationships
- Prevent double-booking by re-checking seat availability against the server at the moment
  of payment
- Give admins real content-management power without a database GUI
- Keep every form honestly validated (regex) and sensitive fields (passwords, card numbers,
  CVV) handled the way a production system would at least gesture toward

## Goals

- A working, demoable booking flow for all nine catalog titles
- A database any teacher/reviewer can open directly (`db.json`) and watch change in real time
- A codebase split cleanly enough that a team can each own a complete vertical slice

---

## Tech Stack

| Layer | Technology |
|---|---|
| Markup & styling | HTML5, CSS3 (Flexbox + Grid) |
| Client logic | JavaScript + jQuery (`$.ajax`) |
| Backend | JSON Server — turns `db.json` into a full REST API |
| Validation | Regular Expressions (`js/validation.js`) |
| Assets | Original SVG artwork (posters, cinema photos, snack icons) |

No build step, no bundler, no framework — `npm install && npm start` serves the static site
and the API from the same origin.

---

## System Architecture

```mermaid
flowchart LR
    A["Frontend<br/>14 HTML pages + jQuery"] -- "$.ajax (CRUD)" --> B["JSON Server<br/>REST API on :3000"]
    B -- "JSON response" --> A
    B -- "reads & writes" --> C["db.json<br/>file on disk"]
    C -- "stored data" --> B
```

---

## Project Folder Structure

```
cineshow/
├─ index.html              Home — all 9 titles in a card grid
├─ movies.html             Full catalog — search, genre + category filters
├─ movie-details.html      Poster, cast, director, availability, Book Now
├─ cinemas.html            City-wise cinema list with photos
├─ booking.html            Dates → cinemas → showtimes for the chosen movie
├─ seats.html              Seat map (rows A–H, aisle, 3 price tiers, 8-seat cap)
├─ payment.html            Snacks + UPI/Card/Net Banking with validation
├─ success.html            Ticket confirmation + Print Ticket
├─ my-bookings.html        Booking history, cancel (up to 2h before showtime)
├─ profile.html            Account details, change password
├─ login.html / signup.html  Validated auth, duplicate email/phone blocked
├─ forgot-password.html    Reset via email + phone verification
├─ admin.html              9-tab admin panel
│
├─ package.json            "npm start" → json-server --watch db.json --static . --port 3000
├─ db.json                 THE DATABASE — every collection JSON Server serves
├─ README.md
│
├─ css/
│  └─ style.css            Sectioned by page/feature
│
├─ images/                 Original SVGs — posters, cinema photos, snack icons
│
└─ js/
   ├─ data.js               REST wrapper — getMovies(), saveBookings(), syncCollection()
   ├─ validation.js         Every regex used across the site
   ├─ common.js             Navbar, login state, city selector, cancel helpers
   ├─ admin.js              CRUD + dashboard + database viewer (9 tabs)
   └─ one file per page: index, movies, movie-details, cinemas, booking,
      seats, payment, success, my-bookings, profile, login, signup,
      forgot-password
```

---

## Workflow Diagrams

### Customer Workflow

```mermaid
flowchart LR
    Home --> Details["Movie Details"]
    Details --> Booking
    Booking -- "login check" --> Seats
    Seats -- "seats locked" --> Payment
    Payment --> Success
    Success --> Bookings["My Bookings"]
```

### Booking Transaction (Data Flow)

```mermaid
flowchart LR
    A["Pick seats"] --> B["Review order & pay"]
    B --> C{"Seats still free?"}
    C -- "yes" --> D["POST /bookings"]
    D -- "both requests succeed" --> E["PUT /shows/:id"]
    C -- "no" --> F["Seats already taken"]
    F -- "user picks another seat" --> A
```
