const rowsContainer = document.querySelector("#box-rows");
const rowTemplate = document.querySelector("#box-row-template");
const addBoxButton = document.querySelector("#add-box");
const compareButton = document.querySelector("#compare-rates");
const compareHelp = document.querySelector("#compare-help");
const validationSummary = document.querySelector("#validation-summary");
const entryStatus = document.querySelector("#entry-status");
const rateResults = document.querySelector("#rate-results");
const rateGrid = document.querySelector("#rate-grid");

const summaryElements = {
  boxConfigurations: document.querySelector("#box-type-count"),
  totalPackages: document.querySelector("#package-count"),
  totalWeight: document.querySelector("#total-weight"),
  totalVolume: document.querySelector("#total-volume"),
  largestBox: document.querySelector("#largest-box"),
  shipmentType: document.querySelector("#summary-shipment-type"),
  cheapestCarrier: document.querySelector("#summary-cheapest-carrier"),
  savings: document.querySelector("#summary-savings"),
};

const fieldNames = {
  length: "Length",
  width: "Width",
  height: "Height",
  weight: "Weight",
  quantity: "Quantity",
};

let approvedBoxes = [];
let summaryTimer;
let summaryRequestId = 0;

function validateInput(input, showEmptyError = true) {
  const value = input.value.trim();
  let message = "";

  if (value === "" && showEmptyError) {
    message = "Required";
  } else if (value !== "" && Number(value) < Number(input.min)) {
    message = input.name === "quantity" ? "At least 1" : "Must be positive";
  } else if (
    input.name === "quantity"
    && value !== ""
    && !Number.isInteger(Number(value))
  ) {
    message = "Whole number";
  }

  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", String(message !== ""));
  input.closest("td").querySelector(".field-error").textContent = message;
  return message === "";
}

function validateRow(row, showEmptyErrors = true) {
  const results = [...row.querySelectorAll("input")].map(
    (input) => validateInput(input, showEmptyErrors),
  );
  return results.every(Boolean);
}

function readBox(row) {
  return Object.fromEntries(
    [...row.querySelectorAll("input")].map((input) => [
      input.name,
      input.name === "quantity"
        ? Number.parseInt(input.value, 10)
        : Number.parseFloat(input.value),
    ]),
  );
}

function collectBoxes() {
  return [...rowsContainer.querySelectorAll(".box-row")].map(readBox);
}

function isCompleteBox(box) {
  return box.length > 0
    && box.width > 0
    && box.height > 0
    && box.weight > 0
    && Number.isInteger(box.quantity)
    && box.quantity > 0;
}

function collectCompleteBoxes() {
  return collectBoxes().filter(isCompleteBox);
}

function hasCompleteBoxes() {
  const inputs = [...rowsContainer.querySelectorAll("input")];
  return inputs.length > 0 && inputs.every((input) => {
    const value = Number(input.value);
    return input.value.trim() !== ""
      && value >= Number(input.min)
      && (input.name !== "quantity" || Number.isInteger(value));
  });
}

function formatMeasurement(value, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

function renderSummary(summary, comparison = null) {
  summaryElements.boxConfigurations.textContent = summary.total_boxes;
  summaryElements.totalPackages.textContent = summary.total_units;
  summaryElements.totalWeight.textContent = formatMeasurement(summary.total_weight);
  summaryElements.totalVolume.textContent = formatMeasurement(summary.total_volume);
  summaryElements.largestBox.textContent =
    summary.largest_box_dimensions.replaceAll(" x ", " × ");
  summaryElements.shipmentType.textContent = summary.estimated_shipment_type;

  if (comparison) {
    const cheapest = comparison.rates.find((rate) => rate.is_cheapest);
    summaryElements.cheapestCarrier.textContent =
      `${cheapest.carrier} ${cheapest.service}`;
    summaryElements.savings.textContent =
      `$${comparison.total_savings.toFixed(2)}`;
  }
}

function clearSummary() {
  Object.values(summaryElements).forEach((element) => {
    element.textContent = "—";
  });
  summaryElements.shipmentType.textContent = "Parcel";
}

async function refreshSummary() {
  const requestId = ++summaryRequestId;
  const completeBoxes = collectCompleteBoxes();

  if (completeBoxes.length === 0) {
    clearSummary();
    return;
  }

  try {
    const response = await fetch("/api/quotes/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boxes: completeBoxes }),
    });

    if (!response.ok) {
      throw new Error("Shipment summary is unavailable.");
    }

    const summary = await response.json();
    if (requestId === summaryRequestId) {
      renderSummary(summary);
    }
  } catch {
    if (requestId === summaryRequestId) {
      clearSummary();
    }
  }
}

function scheduleSummaryRefresh() {
  window.clearTimeout(summaryTimer);
  summaryTimer = window.setTimeout(refreshSummary, 120);
}

function invalidateRates() {
  rateResults.hidden = true;
  rateGrid.replaceChildren();
  summaryElements.cheapestCarrier.textContent = "—";
  summaryElements.savings.textContent = "—";
}

function updateEntryState() {
  const rows = [...rowsContainer.querySelectorAll(".box-row")];

  rows.forEach((row, index) => {
    const boxNumber = index + 1;
    row.querySelector(".box-number").textContent = `#${boxNumber}`;
    const catalog = row.querySelector(".box-catalog");
    catalog.setAttribute("aria-label", `Approved box for row ${boxNumber}`);
    row.querySelector('[data-label="catalog"]').textContent =
      `Approved box for row ${boxNumber}`;

    row.querySelectorAll("input").forEach((input) => {
      const label = row.querySelector(`[data-label="${input.name}"]`);
      label.textContent = `${fieldNames[input.name]} for box ${boxNumber}`;
      input.setAttribute("aria-label", label.textContent);
    });
  });

  rowsContainer.querySelectorAll(".remove-button").forEach((button) => {
    button.disabled = rows.length === 1;
    button.title = rows.length === 1 ? "At least one box is required" : "";
  });

  entryStatus.textContent =
    `${rows.length} box ${rows.length === 1 ? "configuration" : "configurations"} entered`;
  compareButton.disabled = !hasCompleteBoxes();
  compareHelp.textContent = hasCompleteBoxes()
    ? "Mock estimates ready"
    : "Complete all box fields to compare";
}

function syncCatalogSelection(row) {
  const box = readBox(row);
  const match = approvedBoxes.find((approved) => (
    approved.length === box.length
    && approved.width === box.width
    && approved.height === box.height
  ));
  row.querySelector(".box-catalog").value = match?.code ?? "";
}

function handleBoxChange(row) {
  invalidateRates();
  updateEntryState();
  scheduleSummaryRefresh();

  row.querySelectorAll("input.invalid").forEach((input) => {
    validateInput(input, false);
  });
}

function populateCatalog(select) {
  approvedBoxes.forEach((box) => {
    const option = document.createElement("option");
    option.value = box.code;
    option.textContent =
      `${box.name} (${box.length} × ${box.width} × ${box.height} in)`;
    select.append(option);
  });
}

function handleEnter(event, row) {
  if (event.key !== "Enter") {
    return;
  }

  event.preventDefault();
  const target = event.currentTarget;

  if (target.classList.contains("box-catalog")) {
    const next = target.value
      ? row.querySelector('[name="weight"]')
      : row.querySelector('[name="length"]');
    next.focus();
    return;
  }

  if (target.name === "quantity") {
    if (validateRow(row)) {
      addBox();
    } else {
      validationSummary.hidden = false;
      row.querySelector(".invalid")?.focus();
    }
    return;
  }

  const inputs = [...row.querySelectorAll("input")];
  const currentIndex = inputs.indexOf(target);
  inputs[currentIndex + 1]?.focus();
}

function addBox({ focus = true } = {}) {
  const row = rowTemplate.content.firstElementChild.cloneNode(true);
  const catalog = row.querySelector(".box-catalog");
  populateCatalog(catalog);

  catalog.addEventListener("change", () => {
    const approved = approvedBoxes.find((box) => box.code === catalog.value);
    if (approved) {
      row.querySelector('[name="length"]').value = approved.length;
      row.querySelector('[name="width"]').value = approved.width;
      row.querySelector('[name="height"]').value = approved.height;
    }
    handleBoxChange(row);
  });
  catalog.addEventListener("keydown", (event) => handleEnter(event, row));

  row.querySelectorAll("input").forEach((input) => {
    input.addEventListener("blur", () => validateInput(input));
    input.addEventListener("input", () => {
      if (["length", "width", "height"].includes(input.name)) {
        syncCatalogSelection(row);
      }
      handleBoxChange(row);
    });
    input.addEventListener("keydown", (event) => handleEnter(event, row));
  });

  row.querySelector(".remove-button").addEventListener("click", () => {
    const nextFocusTarget =
      row.previousElementSibling?.querySelector(".box-catalog")
      ?? row.nextElementSibling?.querySelector(".box-catalog");
    row.remove();
    invalidateRates();
    updateEntryState();
    scheduleSummaryRefresh();
    validationSummary.hidden = true;
    nextFocusTarget?.focus();
  });

  rowsContainer.append(row);
  updateEntryState();
  scheduleSummaryRefresh();
  validationSummary.hidden = true;

  if (focus) {
    catalog.focus();
  }
}

function validateAllRows() {
  const rows = [...rowsContainer.querySelectorAll(".box-row")];
  return rows.map((row) => validateRow(row)).every(Boolean);
}

function addRateDetail(list, label, value, className = "") {
  const wrapper = document.createElement("div");
  wrapper.className = "rate-detail";
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.className = className;
  description.textContent = value;
  wrapper.append(term, description);
  list.append(wrapper);
}

function renderRates(comparison) {
  rateGrid.replaceChildren();

  comparison.rates.forEach((rate) => {
    const card = document.createElement("article");
    card.className = `rate-card${rate.is_cheapest ? " cheapest" : ""}`;

    if (rate.is_cheapest) {
      const cheapestLabel = document.createElement("span");
      cheapestLabel.className = "cheapest-label";
      cheapestLabel.textContent = "Cheapest";
      card.append(cheapestLabel);
    }

    const carrier = document.createElement("p");
    carrier.className = "rate-carrier";
    carrier.textContent = rate.carrier;
    const service = document.createElement("p");
    service.className = "rate-service";
    service.textContent = rate.service;
    const details = document.createElement("dl");
    details.className = "rate-details";

    addRateDetail(details, "Estimated Cost", `$${rate.total_cost.toFixed(2)}`);
    addRateDetail(
      details,
      "Difference",
      rate.is_cheapest
        ? "$0.00"
        : `+$${rate.difference_from_cheapest.toFixed(2)}`,
    );
    addRateDetail(
      details,
      "Status",
      rate.is_cheapest ? "Best rate" : "Higher cost",
      "rate-status",
    );

    card.append(carrier, service, details);
    rateGrid.append(card);
  });

  document.querySelector("#cheapest-total").textContent =
    `$${comparison.cheapest_total.toFixed(2)}`;
  document.querySelector("#highest-total").textContent =
    `$${comparison.most_expensive_total.toFixed(2)}`;
  document.querySelector("#total-savings").textContent =
    `$${comparison.total_savings.toFixed(2)}`;
  renderSummary(comparison.shipment_summary, comparison);
  rateResults.hidden = false;
  rateResults.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function compareRates() {
  if (!validateAllRows()) {
    validationSummary.hidden = false;
    rowsContainer.querySelector(".invalid")?.focus();
    return;
  }

  compareButton.disabled = true;
  compareButton.textContent = "Comparing…";
  compareHelp.textContent = "Calculating deterministic mock rates";

  try {
    const response = await fetch("/api/quotes/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boxes: collectBoxes() }),
    });

    if (!response.ok) {
      throw new Error("The mock rate service could not complete the comparison.");
    }

    renderRates(await response.json());
    compareHelp.textContent = "Mock comparison complete";
  } catch (error) {
    compareHelp.textContent = error.message;
  } finally {
    compareButton.textContent = "Compare rates";
    compareButton.disabled = !hasCompleteBoxes();
  }
}

async function loadApprovedBoxes() {
  const response = await fetch("/api/boxes/catalog");
  if (!response.ok) {
    throw new Error("Approved box catalog is unavailable.");
  }
  approvedBoxes = await response.json();
}

addBoxButton.addEventListener("click", () => {
  const rows = [...rowsContainer.querySelectorAll(".box-row")];
  const lastRow = rows.at(-1);

  if (lastRow && !validateRow(lastRow)) {
    validationSummary.hidden = false;
    lastRow.querySelector(".invalid")?.focus();
    return;
  }
  addBox();
});

compareButton.addEventListener("click", compareRates);

loadApprovedBoxes()
  .catch(() => {
    compareHelp.textContent = "Using custom dimensions; catalog unavailable";
  })
  .finally(() => addBox({ focus: false }));
