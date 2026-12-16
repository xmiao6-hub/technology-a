let rec = null;
let canvasEl = null;
let current = null;
let flat = [];
let buttons = [];
let selectedIndex = -1;
let currentWhite = false;

function tidy(s) {
  return s.replace(/\s+/g, " ").trim();
}

function itemLabel(item) {
  return [item.week.label, item.groupDisplay, item.file].join(" / ");
}

function itemUrl(item) {
  return encodeURI(item.group.path + "/" + item.url);
}

function setCrumb(text) {
  document.getElementById("crumb").textContent = text;
}

function setCounter(text) {
  document.getElementById("counter").textContent = text;
}

function buildSidebar() {
  const sidebar = document.getElementById("sidebar");
  LIBRARY.forEach((week) => {
    const count = week.groups.reduce((n, g) => n + g.files.length, 0);
    const details = document.createElement("details");
    details.className = "week";
    if (week === LIBRARY[0]) details.open = true;

    const summary = document.createElement("summary");
    summary.textContent = week.label;
    const weekCount = document.createElement("span");
    weekCount.className = "week-count";
    weekCount.textContent = count;
    summary.appendChild(weekCount);
    details.appendChild(summary);

    week.groups.forEach((group) => {
      const groupEl = document.createElement("div");
      groupEl.className = "group";

      const isWeekRoot =
        tidy(group.label).replace(/\s+/g, "").toUpperCase() ===
        week.id.replace(/\s+/g, "").toUpperCase();
      const groupDisplay = isWeekRoot ? "ROOT FILES" : tidy(group.label);

      const groupLabel = document.createElement("div");
      groupLabel.className = "group-label";
      groupLabel.textContent = groupDisplay + " · " + group.files.length;
      groupEl.appendChild(groupLabel);

      const thumbs = document.createElement("div");
      thumbs.className = "thumbs";

      group.files.forEach((file) => {
        const idx = flat.length;
        flat.push({ week, group, file, groupDisplay, url: group.urls ? group.urls[group.files.indexOf(file)] : file });

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumb";
        btn.title = itemLabel(flat[idx]);
        btn.setAttribute("aria-label", btn.title);

        const img = document.createElement("img");
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "";
        img.src = itemUrl(flat[idx]);

        btn.appendChild(img);
        btn.addEventListener("click", () => select(idx));
        thumbs.appendChild(btn);
        buttons.push(btn);
      });

      groupEl.appendChild(thumbs);
      details.appendChild(groupEl);
    });

    sidebar.appendChild(details);
  });
}

function showFallback(url) {
  const holder = document.getElementById("canvas-holder");
  if (canvasEl) canvasEl.style.display = "none";
  let img = document.getElementById("fallback-img");
  if (!img) {
    img = document.createElement("img");
    img.id = "fallback-img";
    holder.appendChild(img);
  }
  img.src = url;
}

function hideFallback() {
  const img = document.getElementById("fallback-img");
  if (img) img.remove();
  if (canvasEl) canvasEl.style.display = "block";
}

function drawCurrent() {
  if (currentWhite) {
    background(255);
  } else {
    background(244, 242, 236);
  }
  if (!current) return;
  const pad = Math.min(width, height) * 0.05;
  const availW = width - pad * 2;
  const availH = height - pad * 2;
  const s = Math.min(availW / current.width, availH / current.height);
  const w = current.width * s;
  const h = current.height * s;
  image(current, (width - w) / 2, (height - h) / 2, w, h);
}

async function select(i) {
  if (!flat.length) return;
  selectedIndex = (i + flat.length) % flat.length;
  const item = flat[selectedIndex];
  const url = itemUrl(item);

  buttons.forEach((b, j) => b.classList.toggle("active", j === selectedIndex));
  buttons[selectedIndex].scrollIntoView({ block: "nearest" });
  currentWhite = item.week.id.toUpperCase() === "WEEK5";
  document
    .getElementById("canvas-holder")
    .classList.toggle("white-base", currentWhite);
  setCounter(selectedIndex + 1 + " / " + flat.length);
  setCrumb("LOADING — " + itemLabel(item));

  if (rec) {
    try {
      const img = await rec.load(url, {
        whiteTransparent: true,
        ignoreWhite: 250,
      });
      current = img;
      hideFallback();
      drawCurrent();
      setCrumb(itemLabel(item));
      return;
    } catch (err) {
      console.error("svgkit load failed, falling back to <img>:", err);
    }
  }
  showFallback(url);
  setCrumb(itemLabel(item));
}

function onResize() {
  if (!rec || !canvasEl) return;
  const holder = document.getElementById("canvas-holder");
  resizeCanvas(holder.clientWidth, holder.clientHeight);
  drawCurrent();
}

async function setup() {
  const holder = document.getElementById("canvas-holder");
  const c = createCanvas(holder.clientWidth, holder.clientHeight);
  canvasEl = c.canvas;
  holder.appendChild(canvasEl);
  document.querySelectorAll(".layout > canvas").forEach((el) => {
    if (el !== canvasEl) el.remove();
  });
  rec = svgkit.record();
  window.addEventListener("resize", onResize);
  await select(selectedIndex >= 0 ? selectedIndex : 0);
}

buildSidebar();
if (flat.length) select(0);
