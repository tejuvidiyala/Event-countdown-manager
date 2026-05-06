let intervals = [];

function addEvent() {
  const name = document.getElementById("event-name").value;
  const time = document.getElementById("time-to").value;

  if (!name || !time) {
    alert("Enter event name and time");
    return;
  }

  const event = {
    name,
    time: new Date(time).getTime(),
    created: new Date().getTime()
  };

  let events = JSON.parse(localStorage.getItem("events")) || [];
  events.push(event);

  localStorage.setItem("events", JSON.stringify(events));

  document.getElementById("event-name").value = "";
  document.getElementById("time-to").value = "";

  displayEvents();
}

function displayEvents() {
  const container = document.getElementById("event-list");
  container.innerHTML = "";

  // clear old timers
  intervals.forEach(i => clearInterval(i));
  intervals = [];

  let events = JSON.parse(localStorage.getItem("events")) || [];

  // sort by nearest
  events.sort((a, b) => a.time - b.time);

  events.forEach((event, index) => {
    const div = document.createElement("div");
    div.className = "event";

    div.innerHTML = `
      <h3>${event.name}</h3>
      <p id="timer-${index}" class="timer-text">Loading...</p>
      <div class="progress-bar">
        <div id="progress-${index}" class="progress"></div>
      </div>
      <button class="delete-btn" onclick="deleteEvent(${index})">Delete</button>
    `;

    container.appendChild(div);

    startTimer(event, index, div);
  });
}

function startTimer(event, index, element) {
  const totalDuration = event.time - event.created;

  const interval = setInterval(() => {
    const now = new Date().getTime();
    const diff = event.time - now;

    if (diff <= 0) {
      document.getElementById(`timer-${index}`).innerText = "🎉 DONE";
      element.classList.add("urgent");
      clearInterval(interval);
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById(`timer-${index}`).innerText =
      `${d}d ${h}h ${m}m ${s}s`;

    // progress bar
    const progress = totalDuration > 0
      ? ((totalDuration - diff) / totalDuration) * 100
      : 0;

    document.getElementById(`progress-${index}`).style.width =
      progress + "%";

    // urgent highlight (<24h)
    if (diff < 86400000) {
      element.classList.add("urgent");
    }

  }, 1000);

  intervals.push(interval);
}

function deleteEvent(index) {
  let events = JSON.parse(localStorage.getItem("events")) || [];

  events.splice(index, 1);
  localStorage.setItem("events", JSON.stringify(events));

  displayEvents();
}

window.onload = displayEvents;