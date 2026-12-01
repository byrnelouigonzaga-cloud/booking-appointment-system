var OPEN_HOUR = 8;   // 8:00 AM
var CLOSE_HOUR = 20; // 8:00 PM (12 hours total)
var bookings = [];

var form = document.getElementById("booking-form");
var idField = document.getElementById("booking-id");
var courtField = document.getElementById("court");
var hoursField = document.getElementById("hours");
var dateField = document.getElementById("date");
var timeField = document.getElementById("time");
var timeHint = document.getElementById("time-hint");
var nameField = document.getElementById("name");
var phoneField = document.getElementById("phone");
var listEl = document.getElementById("booking-list");
var emptyEl = document.getElementById("empty");
var searchField = document.getElementById("search");
var saveBtn = document.getElementById("save-btn");
var cancelBtn = document.getElementById("cancel-btn");
var formTitle = document.getElementById("form-title");

// Helper: converts 13 to "1:00 PM"
function formatHour(h) {
  var ampm = h >= 12 ? "PM" : "AM";
  var display = h > 12 ? h - 12 : h;
  return display + ":00 " + ampm;
}

// 1. READ from MySQL
function loadBookings() {
  fetch("api.php?action=read")
    .then(res => res.json())
    .then(data => {
      bookings = data;
      renderList();
      updateTimes();
    });
}

// Show available time slots for however many hours the user typed
function updateTimes(keepTime) {
  var court = courtField.value;
  var date = dateField.value;
  var hours = Number(hoursField.value) || 1;
  timeField.innerHTML = "";
  timeHint.textContent = "";

  if (!date) {
    timeHint.textContent = "Pick a date first.";
    return;
  }

  for (var start = OPEN_HOUR; start + hours <= CLOSE_HOUR; start++) {
    var end = start + hours;
    var slot = (start < 10 ? "0" + start : start) + ":00";

    // Check if [start, end] overlaps any booking on the same court & date
    var taken = bookings.some(b => {
      if (b.court !== court || b.date !== date || b.id === idField.value) return false;
      var bStart = Number(b.time.split(":")[0]);
      var bEnd = bStart + Number(b.hours);
      return start < bEnd && end > bStart;
    });

    if (!taken || slot === keepTime) {
      var opt = document.createElement("option");
      opt.value = slot;
      opt.textContent = formatHour(start) + " - " + formatHour(end);
      timeField.appendChild(opt);
    }
  }

  if (keepTime) timeField.value = keepTime;

  if (timeField.options.length === 0) {
    timeHint.textContent = "No " + hours + "-hour slot available on this date.";
  }
}

// 2. CREATE or UPDATE in MySQL
form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!timeField.value) {
    alert("Please pick an available time slot.");
    return;
  }

  var data = {
    id: idField.value,
    court: courtField.value,
    hours: Number(hoursField.value),
    date: dateField.value,
    time: timeField.value,
    name: nameField.value,
    phone: phoneField.value
  };

  fetch("api.php?action=save", {
    method: "POST",
    body: JSON.stringify(data)
  }).then(() => {
    resetForm();
    loadBookings();
  });
});

// Display list
function renderList() {
  var search = searchField.value.toLowerCase();
  listEl.innerHTML = "";
  var count = 0;

  bookings.forEach(b => {
    if (search && !(b.name + b.court).toLowerCase().includes(search)) return;

    var startH = Number(b.time.split(":")[0]);
    var endH = startH + Number(b.hours);

    var li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <div class="when">${b.date}<small>${formatHour(startH)} - ${formatHour(endH)}</small></div>
      <div class="who">
        <strong>${b.name}</strong>
        <span><span class="tag">${b.court}</span> (${b.hours} hr${b.hours > 1 ? "s" : ""})</span>
        <span>${b.phone}</span>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-text" onclick="editBooking('${b.id}')">Edit</button>
        <button type="button" class="btn-text danger" onclick="deleteBooking('${b.id}')">Delete</button>
      </div>
    `;
    listEl.appendChild(li);
    count++;
  });

  emptyEl.hidden = count > 0;
}

// 3. EDIT (fill form)
function editBooking(id) {
  var b = bookings.find(item => item.id === id);
  idField.value = b.id;
  courtField.value = b.court;
  hoursField.value = b.hours;
  dateField.value = b.date;
  nameField.value = b.name;
  phoneField.value = b.phone;
  updateTimes(b.time);

  formTitle.textContent = "Edit Booking";
  saveBtn.textContent = "Update";
  cancelBtn.hidden = false;
}

// 4. DELETE from MySQL
function deleteBooking(id) {
  if (!confirm("Delete this booking?")) return;

  fetch("api.php?action=delete", {
    method: "POST",
    body: JSON.stringify({ id: id })
  }).then(() => loadBookings());
}

function resetForm() {
  form.reset();
  hoursField.value = 1;
  idField.value = "";
  formTitle.textContent = "Rent a Court";
  saveBtn.textContent = "Book Court";
  cancelBtn.hidden = true;
}

// Events (updates immediately when typing hours or changing court/date)
courtField.addEventListener("change", () => updateTimes());
hoursField.addEventListener("input", () => updateTimes());
dateField.addEventListener("change", () => updateTimes());
searchField.addEventListener("input", renderList);
cancelBtn.addEventListener("click", resetForm);

// Start
loadBookings();