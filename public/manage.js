const form = document.getElementById("event-form");
const list = document.getElementById("event-list");
const resetButton = document.getElementById("reset-button");

const idInput = document.getElementById("event-id");
const datetimeInput = document.getElementById("datetime");
const descriptionInput = document.getElementById("description");
const referenceLinkInput = document.getElementById("referenceLink");
const significanceInput = document.getElementById("significance");

function normalizeSignificance(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "high") {
    return "High";
  }
  if (normalized === "mid") {
    return "Mid";
  }
  return "Low";
}

async function fetchEvents() {
  const response = await fetch("/api/events");
  if (!response.ok) {
    throw new Error("Failed to load events.");
  }
  const data = await response.json();
  return (data.events || []).map((event) => ({
    ...event,
    significance: normalizeSignificance(event.significance)
  }));
}

function toDateTimeLocal(dateValue) {
  const date = new Date(dateValue);
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
}

function clearForm() {
  idInput.value = "";
  form.reset();
  significanceInput.value = "High";
}

function fillForm(event) {
  idInput.value = event.id;
  datetimeInput.value = toDateTimeLocal(event.datetime);
  descriptionInput.value = event.description;
  referenceLinkInput.value = event.referenceLink || "";
  significanceInput.value = normalizeSignificance(event.significance);
}

async function saveEvent(payload, eventId) {
  const url = eventId ? `/api/events/${eventId}` : "/api/events";
  const method = eventId ? "PUT" : "POST";
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Save failed.");
  }
}

async function deleteEvent(eventId) {
  const response = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Delete failed.");
  }
}

function renderList(events) {
  list.innerHTML = events
    .map(
      (event) => `
      <li class="event-row">
        <div><strong>${event.description}</strong></div>
        <div>${new Date(event.datetime).toLocaleString()}</div>
        <div>significance: ${event.significance}</div>
        <div>${event.referenceLink ? `<a href="${event.referenceLink}" target="_blank" rel="noreferrer">reference</a>` : ""}</div>
        <div class="buttons">
          <button data-action="edit" data-id="${event.id}" type="button">Edit</button>
          <button data-action="delete" data-id="${event.id}" type="button">Delete</button>
        </div>
      </li>
    `
    )
    .join("");
}

async function refreshList() {
  const events = await fetchEvents();
  renderList(events);
  return events;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const payload = {
      datetime: new Date(datetimeInput.value).toISOString(),
      description: descriptionInput.value.trim(),
      referenceLink: referenceLinkInput.value.trim(),
      significance: normalizeSignificance(significanceInput.value)
    };
    await saveEvent(payload, idInput.value || null);
    await refreshList();
    clearForm();
  } catch (error) {
    alert(error.message);
  }
});

resetButton.addEventListener("click", () => {
  clearForm();
});

list.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }
  const action = target.dataset.action;
  const eventId = target.dataset.id;
  if (!eventId) {
    return;
  }
  try {
    const events = await fetchEvents();
    const selected = events.find((item) => item.id === eventId);
    if (action === "edit" && selected) {
      fillForm(selected);
      return;
    }
    if (action === "delete") {
      await deleteEvent(eventId);
      await refreshList();
      if (idInput.value === eventId) {
        clearForm();
      }
    }
  } catch (error) {
    alert(error.message);
  }
});

refreshList();
