import "./rooms.css";

const filters = document.querySelector("#filters");
const search = filters.querySelector("button");
const refresh = document.querySelector("#refresh");
const dateInput = filters.elements.available_date;
const today = new Date();
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

function formatTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hours, minutes));
}

function roomCard(room, view) {
  const card = document.createElement("article");
  card.className = "card";
  const title = document.createElement("h3");
  title.textContent = "Room " + (room.RoomNumber ?? room.RoomID);
  card.append(title);

  const features = [
    room.Floor == null ? "" : "Floor " + room.Floor,
    room.Seats == null ? "" : room.Seats + (room.Seats === 1 ? " seat" : " seats"),
    room.Whiteboard ? "Whiteboard" : "",
  ].filter(Boolean);
  if (features.length) {
    const details = document.createElement("p");
    details.textContent = features.join(" · ");
    card.append(details);
  }

  const status = document.createElement("span");
  status.className = "pill";
  if (view === "availability") {
    status.textContent = formatTime(room.StartTime) + " – " + formatTime(room.EndTime);
  } else {
    status.textContent = room.RoomOccupancyStatus;
    status.classList.toggle("occupied", room.RoomOccupancyStatus === "Occupied");
  }
  card.append(status);
  return card;
}

async function loadRooms(view, endpoint, button) {
  const status = document.querySelector("#" + view + "-status");
  const results = document.querySelector("#" + view + "-results");
  const isSearch = view === "availability";
  button.disabled = true;
  results.replaceChildren();
  results.setAttribute("aria-busy", "true");
  status.classList.remove("error");
  status.textContent = isSearch ? "Searching for open time slots…" : "Checking room occupancy…";

  try {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) throw new Error("Room request failed");
    const { data } = await response.json();
    results.replaceChildren(...data.map((room) => roomCard(room, view)));

    if (isSearch) {
      status.textContent = data.length
        ? data.length + (data.length === 1 ? " open time slot found." : " open time slots found.")
        : "No open time slots match these filters. Try another date or fewer filters.";
    } else {
      const vacant = data.filter((room) => room.RoomOccupancyStatus === "Vacant").length;
      status.textContent = data.length
        ? vacant + " of " + data.length + " rooms vacant."
        : "No rooms were returned.";
    }
  } catch {
    status.classList.add("error");
    status.textContent = isSearch
      ? "Availability is temporarily unavailable. Try searching again."
      : "Occupancy is temporarily unavailable. Try refreshing.";
  } finally {
    results.removeAttribute("aria-busy");
    button.disabled = false;
  }
}

const startTime = filters.elements.start_time;
const endTime = filters.elements.end_time;
function validateTimes() {
  const invalid = startTime.value && endTime.value && endTime.value <= startTime.value;
  endTime.setCustomValidity(invalid ? "End time must be after start time." : "");
}
startTime.addEventListener("input", validateTimes);
endTime.addEventListener("input", validateTimes);

filters.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = new URLSearchParams();
  for (const [name, value] of new FormData(filters)) {
    if (value) query.set(name, value);
  }
  loadRooms("availability", "check_room_availability/?" + query, search);
});

function refreshOccupancy() {
  loadRooms("occupancy", "get_occupancy_status_for_all_rooms/", refresh);
}

refresh.addEventListener("click", refreshOccupancy);
filters.requestSubmit();
refreshOccupancy();
