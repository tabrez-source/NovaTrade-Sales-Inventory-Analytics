#!/usr/bin/env node

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const pagesRoot = path.join(
  root,
  "powerbi",
  "NovaTrade.Report",
  "definition",
  "pages",
);
const pagesFile = path.join(pagesRoot, "pages.json");
const pageId = "23cb36a80e3d6e90d5eb";
const pageRoot = path.join(pagesRoot, pageId);
const pageFile = path.join(pageRoot, "page.json");
const visualsRoot = path.join(pageRoot, "visuals");
const measuresFile = path.join(
  root,
  "powerbi",
  "NovaTrade.SemanticModel",
  "definition",
  "tables",
  "Measuress.tmdl",
);

const expectedName = "RLS Validation — All Time";
const expectedTitle = "RLS Validation — All Time";
const expectedSubtitle =
  "Verify six-year branch access under the active security role.";
const executivePageId = "57f63e365ec04b378b4b";
const validationPageId = "046c19d6b1632318bc76";

const requiredCards = new Map([
  ["RLS Effective User", "Effective User"],
  ["RLS Visible Branch Count", "Visible Branches"],
  ["RLS Visible Branches", "Accessible Branch List"],
  ["Total Sales", "All-Time Sales"],
  ["Sales Order Count", "All-Time Orders"],
  ["Total Quantity Sold", "Units Sold"],
  ["Total Inward Quantity", "Inward Units"],
  ["Total Outward Quantity", "Outward Units"],
]);

const expectedTableFields = [
  "dim DimBranch.RegionName",
  "dim DimBranch.BranchName",
  "Measuress.Total Sales",
  "Measuress.Sales Order Count",
  "Measuress.Total Quantity Sold",
  "Measuress.Total Inward Quantity",
  "Measuress.Total Outward Quantity",
  "Measuress.Net Movement Quantity",
];

const issues = [];
const evidence = {
  page: expectedName,
  visibility: null,
  visuals: 0,
  slicers: 0,
  savedFilters: 0,
  cards: [],
  tableFields: [],
  yearAxis: null,
  yearMeasure: null,
  altTextCoverage: null,
  outOfCanvas: 0,
  duplicateTabOrders: 0,
  diagnosticMeasures: [],
};

function issue(code, message, file = undefined) {
  issues.push({ code, message, ...(file ? { file } : {}) });
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

function literalValue(property) {
  return property?.expr?.Literal?.Value;
}

function unquote(value = "") {
  return value.replace(/^'|'$/g, "").replaceAll("''", "'");
}

function title(visual) {
  return unquote(
    literalValue(
      visual.visual?.visualContainerObjects?.title?.[0]?.properties?.text,
    ),
  );
}

function text(visual) {
  return (
    visual.visual?.objects?.general?.[0]?.properties?.paragraphs ?? []
  )
    .flatMap((paragraph) => paragraph.textRuns ?? [])
    .map((run) => run.value ?? "")
    .join("");
}

function altText(visual) {
  return unquote(
    literalValue(
      visual.visual?.visualContainerObjects?.general?.[0]?.properties?.altText,
    ),
  );
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function compact(value) {
  return value.replace(/\s+/g, "");
}

function measureBlock(model, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    model.match(
      new RegExp(
        `(?:^|\\r?\\n)\\tmeasure '${escaped}' =([\\s\\S]*?)(?=\\r?\\n\\t(?:measure|column) )`,
        "m",
      ),
    )?.[1] ?? ""
  );
}

const [metadata, page, measures] = await Promise.all([
  readJson(pagesFile),
  readJson(pageFile),
  readFile(measuresFile, "utf8"),
]);

const pageOccurrences = metadata.pageOrder.filter((value) => value === pageId)
  .length;
if (pageOccurrences !== 1) {
  issue(
    "page-registration",
    `RLS page must occur exactly once in pageOrder; found ${pageOccurrences}.`,
    relative(pagesFile),
  );
}
const validationIndex = metadata.pageOrder.indexOf(validationPageId);
if (metadata.pageOrder[validationIndex + 1] !== pageId) {
  issue(
    "page-order",
    "RLS page must follow DAX & Measures Validation in the hidden technical-page section.",
    relative(pagesFile),
  );
}
if (metadata.activePageName !== executivePageId) {
  issue(
    "active-page",
    "Executive Overview must remain the active report page.",
    relative(pagesFile),
  );
}

if (page.name !== pageId || page.displayName !== expectedName) {
  issue(
    "page-identity",
    `Expected page ${expectedName} with ID ${pageId}.`,
    relative(pageFile),
  );
}
if (page.visibility !== "HiddenInViewMode") {
  issue(
    "page-visibility",
    "RLS validation page must remain hidden from report consumers.",
    relative(pageFile),
  );
}
evidence.visibility = page.visibility;
if (page.width !== 1440 || page.height !== 810) {
  issue(
    "page-size",
    "RLS validation page must use the 1440 × 810 NovaTrade canvas.",
    relative(pageFile),
  );
}
if (page.filterConfig || page.filters) {
  issue(
    "page-filter",
    "RLS validation page must not contain a page-level filter configuration.",
    relative(pageFile),
  );
}

const entries = await readdir(visualsRoot, { withFileTypes: true });
const visuals = [];
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const file = path.join(visualsRoot, entry.name, "visual.json");
  visuals.push({ file, visual: await readJson(file) });
}
evidence.visuals = visuals.length;

const titleVisual = visuals.find(
  ({ visual }) =>
    visual.visual?.visualType === "textbox" && visual.position?.tabOrder === 9,
)?.visual;
const subtitleVisual = visuals.find(
  ({ visual }) =>
    visual.visual?.visualType === "textbox" && visual.position?.tabOrder === 10,
)?.visual;
if (!titleVisual || text(titleVisual) !== expectedTitle) {
  issue("visible-title", "RLS page visible title is missing or incorrect.");
}
if (!subtitleVisual || text(subtitleVisual) !== expectedSubtitle) {
  issue("visible-subtitle", "RLS page visible subtitle is missing or incorrect.");
}

const tabOrders = new Map();
let dataVisuals = 0;
let dataVisualsWithAltText = 0;
for (const { file, visual } of visuals) {
  const visualType = visual.visual?.visualType;
  if (visualType === "slicer") evidence.slicers += 1;
  if (visual.filterConfig || visual.visual?.filterConfig) {
    evidence.savedFilters += 1;
    issue(
      "visual-filter",
      `${title(visual) || visual.name} contains a saved visual filter.`,
      relative(file),
    );
  }

  const tabOrder = visual.position?.tabOrder;
  if (tabOrder !== undefined) {
    if (tabOrders.has(tabOrder)) {
      evidence.duplicateTabOrders += 1;
      issue(
        "duplicate-tab-order",
        `Tab order ${tabOrder} is shared by ${tabOrders.get(tabOrder)} and ${visual.name}.`,
        relative(file),
      );
    } else {
      tabOrders.set(tabOrder, visual.name);
    }
  }

  const { x = 0, y = 0, width = 0, height = 0 } = visual.position ?? {};
  if (x < 0 || y < 0 || x + width > 1440 || y + height > 810) {
    evidence.outOfCanvas += 1;
    issue(
      "out-of-canvas",
      `${visual.name} extends beyond the page canvas.`,
      relative(file),
    );
  }

  if (["actionButton", "cardVisual", "tableEx", "columnChart"].includes(visualType)) {
    dataVisuals += 1;
    if (altText(visual).trim()) dataVisualsWithAltText += 1;
    else {
      issue(
        "missing-alt-text",
        `${title(visual) || visual.name} is missing alt text.`,
        relative(file),
      );
    }
  }

  if (visualType === "cardVisual") {
    const measure =
      visual.visual?.query?.queryState?.Data?.projections?.[0]?.field?.Measure
        ?.Property;
    if (measure) evidence.cards.push(measure);
    if (requiredCards.has(measure) && title(visual) !== requiredCards.get(measure)) {
      issue(
        "card-title",
        `${measure} card must be titled ${requiredCards.get(measure)}.`,
        relative(file),
      );
    }
  }
}

evidence.altTextCoverage = `${dataVisualsWithAltText}/${dataVisuals}`;
if (evidence.slicers !== 0) {
  issue("slicer", `RLS page must contain zero slicers; found ${evidence.slicers}.`);
}
if (evidence.savedFilters !== 0) {
  issue(
    "saved-filter",
    `RLS page must contain zero saved filters; found ${evidence.savedFilters}.`,
  );
}
for (const measure of requiredCards.keys()) {
  if (evidence.cards.filter((value) => value === measure).length !== 1) {
    issue(
      "required-card",
      `Expected exactly one card for ${measure}.`,
    );
  }
}

const table = visuals.find(
  ({ visual }) =>
    visual.visual?.visualType === "tableEx" &&
    title(visual) === "All-Time Branch Reconciliation",
);
if (!table) {
  issue("branch-table", "All-Time Branch Reconciliation table is missing.");
} else {
  evidence.tableFields =
    table.visual.visual?.query?.queryState?.Values?.projections?.map(
      (projection) => projection.queryRef,
    ) ?? [];
  if (evidence.tableFields.join("|") !== expectedTableFields.join("|")) {
    issue(
      "branch-table-fields",
      "Branch reconciliation table does not contain the approved fields in the approved order.",
      relative(table.file),
    );
  }
}

const chart = visuals.find(
  ({ visual }) =>
    visual.visual?.visualType === "columnChart" &&
    title(visual) === "Six-Year Sales Visibility",
);
if (!chart) {
  issue("year-chart", "Six-Year Sales Visibility chart is missing.");
} else {
  evidence.yearAxis =
    chart.visual.visual?.query?.queryState?.Category?.projections?.[0]?.queryRef;
  evidence.yearMeasure =
    chart.visual.visual?.query?.queryState?.Y?.projections?.[0]?.queryRef;
  if (evidence.yearAxis !== "dim DimDate.YearNumber") {
    issue(
      "year-axis",
      "Six-year chart must use DimDate[YearNumber].",
      relative(chart.file),
    );
  }
  if (evidence.yearMeasure !== "Measuress.Total Sales") {
    issue(
      "year-measure",
      "Six-year chart must use Total Sales.",
      relative(chart.file),
    );
  }
  const sort = chart.visual.visual?.query?.sortDefinition?.sort?.[0];
  if (
    sort?.field?.Column?.Property !== "YearNumber" ||
    sort?.direction !== "Ascending"
  ) {
    issue(
      "year-sort",
      "Six-year chart must sort YearNumber ascending.",
      relative(chart.file),
    );
  }
}

const serializedPage = JSON.stringify({ page, visuals: visuals.map(({ visual }) => visual) });
if (/@novatrade\.example|onmicrosoft\.com/i.test(serializedPage)) {
  issue(
    "serialized-identity",
    "RLS page must not store a test or personal user identity.",
    relative(pageRoot),
  );
}
for (const marker of ["No slicers or filters", "Six-year view"]) {
  if (!serializedPage.includes(marker)) {
    issue("scope-marker", `RLS page is missing the ${marker} scope marker.`);
  }
}

const measureRequirements = new Map([
  [
    "RLS Effective User",
    ["USERPRINCIPALNAME()", "displayFolder:12_RLSValidation"],
  ],
  [
    "RLS Visible Branch Count",
    [
      "COUNTROWS(VALUES('dimDimBranch'[BranchID]))",
      "displayFolder:12_RLSValidation",
    ],
  ],
  [
    "RLS Visible Branches",
    [
      "VALUES('dimDimBranch'[BranchName])",
      '"NOACCESS"',
      "CONCATENATEX(",
      "displayFolder:12_RLSValidation",
    ],
  ],
]);
for (const [name, requirements] of measureRequirements) {
  const block = compact(measureBlock(measures, name));
  if (!block) {
    issue("diagnostic-measure", `${name} is missing.`, relative(measuresFile));
    continue;
  }
  evidence.diagnosticMeasures.push(name);
  for (const requirement of requirements) {
    if (!block.includes(requirement)) {
      issue(
        "diagnostic-measure-logic",
        `${name} is missing required logic: ${requirement}.`,
        relative(measuresFile),
      );
    }
  }
}

const result = {
  status: issues.length === 0 ? "passed" : "failed",
  issueCount: issues.length,
  evidence,
  issues,
};

console.log(JSON.stringify(result, null, 2));
process.exitCode = issues.length === 0 ? 0 : 1;
