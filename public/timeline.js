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

const zoomLevels = ["High", "Mid", "Low"];
let zoomLevelIndex = 0;
let eventsCache = [];
let sortMode = "oldest";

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

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function compareDate(a, b) {
  return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
}

function getVisibleSignificanceSet() {
  if (zoomLevels[zoomLevelIndex] === "High") {
    return new Set(["High"]);
  }
  if (zoomLevels[zoomLevelIndex] === "Mid") {
    return new Set(["High", "Mid"]);
  }
  return new Set(["High", "Mid", "Low"]);
}

function monthKey(dateValue) {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function monthLabel(dateValue) {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}.${month}`;
}

function toSignificanceClass(value) {
  return normalizeSignificance(value).toLowerCase();
}

function renderEvent(event, showMonthLabel) {
  const ref = event.referenceLink
    ? `<a href="${event.referenceLink}" target="_blank" rel="noreferrer">reference</a>`
    : "";
  const monthNode = showMonthLabel
    ? `<div class="timeline-month-label"><span>${monthLabel(event.datetime)}</span></div>`
    : `<div class="timeline-month-placeholder"></div>`;
  return `
    <div class="timeline-row">
      <div class="timeline-rail">
        ${monthNode}
        <div class="timeline-marker ${toSignificanceClass(event.significance)}"></div>
      </div>
      <article class="timeline-item ${toSignificanceClass(event.significance)}">
        <div class="timeline-body">
          <div class="timeline-meta">
            <span>${formatDate(event.datetime)}</span>
            ${ref}
          </div>
          <p class="timeline-description">${event.description}</p>
        </div>
      </article>
    </div>
  `;
}

function sortEvents(events) {
  const sorted = [...events].sort(compareDate);
  if (sortMode === "newest") {
    sorted.reverse();
  }
  return sorted;
}

function renderTimelineRows(events) {
  let previousMonth = "";
  return events
    .map((event) => {
      const currentMonth = monthKey(event.datetime);
      const shouldShowMonth = currentMonth !== previousMonth;
      previousMonth = currentMonth;
      return renderEvent(event, shouldShowMonth);
    })
    .join("");
}

function updateSortModeButton() {
  const button = document.getElementById("sort-mode");
  button.textContent = sortMode === "oldest" ? "Oldest First" : "Newest First";
}

function bindSortModeButton() {
  const button = document.getElementById("sort-mode");
  button.addEventListener("click", () => {
    sortMode = sortMode === "oldest" ? "newest" : "oldest";
    updateSortModeButton();
    renderTimeline();
  });
}

function updateZoomButtons() {
  const zoomInButton = document.getElementById("zoom-in");
  const zoomOutButton = document.getElementById("zoom-out");
  zoomInButton.disabled = zoomLevelIndex >= zoomLevels.length - 1;
  zoomOutButton.disabled = zoomLevelIndex <= 0;
}

function renderTimeline() {
  const timeline = document.getElementById("timeline");
  const zoomStatus = document.getElementById("zoom-status");
  const visibleSet = getVisibleSignificanceSet();
  const filteredEvents = eventsCache.filter((event) => visibleSet.has(event.significance));
  const visibleEvents = sortEvents(filteredEvents);
  zoomStatus.textContent = zoomLevels[zoomLevelIndex];
  updateZoomButtons();
  if (visibleEvents.length === 0) {
    timeline.innerHTML = "<p>No events for current zoom level.</p>";
    return;
  }
  timeline.innerHTML = `<div class="timeline-list">${renderTimelineRows(visibleEvents)}</div>`;
}

function bindZoomControls() {
  const zoomInButton = document.getElementById("zoom-in");
  const zoomOutButton = document.getElementById("zoom-out");
  zoomInButton.addEventListener("click", () => {
    if (zoomLevelIndex < zoomLevels.length - 1) {
      zoomLevelIndex += 1;
      renderTimeline();
    }
  });
  zoomOutButton.addEventListener("click", () => {
    if (zoomLevelIndex > 0) {
      zoomLevelIndex -= 1;
      renderTimeline();
    }
  });
}

async function init() {
  try {
    eventsCache = await fetchEvents();
    bindZoomControls();
    bindSortModeButton();
    updateSortModeButton();
    renderTimeline();
  } catch (error) {
    const timeline = document.getElementById("timeline");
    timeline.innerHTML = "<p>Failed to load timeline events.</p>";
  }
}

init();
