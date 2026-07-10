# Obsidian Chronological Map

A lightweight DataviewJS script for Obsidian that visualizes your notes on an interactive Leaflet map. 

By reading `coord` and `date` properties from your YAML frontmatter, this script automatically plots your notes and connects them chronologically. It uses a clean, graph-view inspired aesthetic to show the flow of events, travel routes, or historical timelines directly inside your Obsidian vault without needing to compile a dedicated plugin.

## Features

* **Chronological Routing:** Automatically sorts notes by date and draws a sequential path connecting them.
* **Graph-View Aesthetic:** Styled to match Obsidian's native graph connections using your active theme's CSS variables.
* **Lightweight & Zero-Install:** Runs entirely via DataviewJS. No heavy plugin installation or local storage overhead required.
* **Flexible Parsing:** Handles both array-based `[lat, lng]` and string-based `"lat, lng"` coordinate formats.

---

## Prerequisites

Since this is a script and not a standalone plugin, you must have the **Dataview** community plugin installed in your Obsidian vault.

1. Install **Dataview** from the Obsidian Community Plugins directory.
2. Go to Dataview Settings.
3. Enable **Enable JavaScript Queries**.
4. Enable **Enable Inline JavaScript Queries**.

---

## Installation

1. Create a new note in your Obsidian vault (e.g., `Map View.md`).
2. Add a `dataviewjs` code block to the note.
3. Paste the script from `map-script.js` (or copy the code below) into the block.

---

## Usage

For a note to appear on the map, it must contain two specific properties in its YAML frontmatter:
1. `coord`: The latitude and longitude of the location.
2. `date`: A valid date format (YYYY-MM-DD).

### Frontmatter Examples

The script is flexible and accepts coordinates as either a string or a list.

**Option A: String (Recommended)**
```yaml
---
coord: "13.7563, 100.5018"
date: 2026-07-10
---
```

**Option B: List/Array**
```yaml
---
coord: [13.7563, 100.5018]
date: 2026-07-10
---
```

---

## Configuration

You can easily tweak the script's behavior by modifying the variables at the very top of the DataviewJS block:

```javascript
// --- CONFIGURATION ---
const mapHeight = "500px";        // Height of the map in your note
const propertyName = "coord";     // The frontmatter property to look for
const defaultCenter = [20, 0];    // Default view when the map loads [Lat, Lng]
const defaultZoom = 2;            // Default zoom level (lower is further out)
```

---

## Applicable Use Case (My setup)

<img src="imgs/Mapviewplugin.png">
<img src="imgs/Rawdata.png">

---

## Privacy Note (Network Requests)

This is a highly lightweight script that saves disk space by *not* downloading the Leaflet mapping engine or map tiles to your hard drive. Because of this, it requires an internet connection to render the map.

When you open the note containing this map, your Obsidian app will make network requests to:
1. **unpkg.com:** To load the open-source Leaflet mapping library.
2. **cartocdn.com:** To download the visual map tiles for the coordinates you are viewing.

Your actual note text and data are **never** uploaded, but standard map tile requests do inherently reveal the geographic coordinates you are viewing to the map tile provider.

