const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const yaml = require("js-yaml");

const app = express();
const port = 3000;

const dataFilePath = path.join(__dirname, "data", "events.yaml");
const publicDir = path.join(__dirname, "public");

app.use(express.json());
app.use(express.static(publicDir));

async function readEventsYaml() {
  const raw = await fs.readFile(dataFilePath, "utf8");
  const doc = yaml.load(raw) || {};
  const events = Array.isArray(doc.events) ? doc.events : [];
  return { events };
}

async function writeEventsYaml(events) {
  const doc = { events };
  const raw = yaml.dump(doc, { noRefs: true, lineWidth: 120 });
  await fs.writeFile(dataFilePath, raw, "utf8");
}

function compareDateAsc(a, b) {
  return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
}

function sanitizeSignificance(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "high") {
    return "High";
  }
  if (normalized === "mid") {
    return "Mid";
  }
  if (normalized === "low") {
    return "Low";
  }
  return "Low";
}

function validateEventInput(input) {
  if (!input || typeof input !== "object") {
    return "Invalid event input.";
  }
  if (!input.datetime || Number.isNaN(new Date(input.datetime).getTime())) {
    return "Invalid datetime.";
  }
  if (!input.description || typeof input.description !== "string") {
    return "Description is required.";
  }
  if (input.referenceLink && typeof input.referenceLink !== "string") {
    return "referenceLink must be a string.";
  }
  const normalized = String(input.significance || "").trim().toLowerCase();
  if (!["high", "mid", "low"].includes(normalized)) {
    return "significance must be one of High, Mid, Low.";
  }
  return null;
}

app.get("/api/events", async (_req, res) => {
  try {
    const { events } = await readEventsYaml();
    events.forEach((event) => {
      event.significance = sanitizeSignificance(event.significance);
    });
    events.sort(compareDateAsc);
    res.json({ events });
  } catch (error) {
    res.status(500).json({ error: "Failed to read events." });
  }
});

app.post("/api/events", async (req, res) => {
  try {
    const errorMessage = validateEventInput(req.body);
    if (errorMessage) {
      return res.status(400).json({ error: errorMessage });
    }
    const { events } = await readEventsYaml();
    const event = {
      id: `evt-${Date.now()}`,
      datetime: req.body.datetime,
      description: req.body.description.trim(),
      referenceLink: (req.body.referenceLink || "").trim(),
      significance: sanitizeSignificance(req.body.significance)
    };
    events.push(event);
    events.sort(compareDateAsc);
    await writeEventsYaml(events);
    return res.status(201).json({ event });
  } catch (error) {
    return res.status(500).json({ error: "Failed to create event." });
  }
});

app.put("/api/events/:id", async (req, res) => {
  try {
    const errorMessage = validateEventInput(req.body);
    if (errorMessage) {
      return res.status(400).json({ error: errorMessage });
    }
    const { events } = await readEventsYaml();
    const idx = events.findIndex((event) => event.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Event not found." });
    }
    events[idx] = {
      ...events[idx],
      datetime: req.body.datetime,
      description: req.body.description.trim(),
      referenceLink: (req.body.referenceLink || "").trim(),
      significance: sanitizeSignificance(req.body.significance)
    };
    events.sort(compareDateAsc);
    await writeEventsYaml(events);
    return res.json({ event: events[idx] });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update event." });
  }
});

app.delete("/api/events/:id", async (req, res) => {
  try {
    const { events } = await readEventsYaml();
    const nextEvents = events.filter((event) => event.id !== req.params.id);
    if (nextEvents.length === events.length) {
      return res.status(404).json({ error: "Event not found." });
    }
    await writeEventsYaml(nextEvents);
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete event." });
  }
});

app.get("/manage", (_req, res) => {
  res.sendFile(path.join(publicDir, "manage.html"));
});

app.listen(port, () => {
  console.log(`Timeline app running at http://localhost:${port}`);
});
