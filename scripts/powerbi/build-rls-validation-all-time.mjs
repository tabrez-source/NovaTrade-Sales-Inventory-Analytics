#!/usr/bin/env node

import { createHash } from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const reportRoot = path.join(
  root,
  "powerbi",
  "NovaTrade.Report",
  "definition",
);
const pagesRoot = path.join(reportRoot, "pages");
const pagesFile = path.join(pagesRoot, "pages.json");
const measuresFile = path.join(
  root,
  "powerbi",
  "NovaTrade.SemanticModel",
  "definition",
  "tables",
  "Measuress.tmdl",
);

const executivePageId = "57f63e365ec04b378b4b";
const validationPageId = "046c19d6b1632318bc76";
const rlsPageId = "23cb36a80e3d6e90d5eb";
const rlsPageName = "RLS Validation — All Time";
const rlsPageTitle = "RLS Validation — All Time";
const rlsPageSubtitle =
  "Verify six-year branch access under the active security role.";
const acceptedExistingNames = new Set([
  rlsPageName,
  "RLS Validation - All Time",
  "Static RLS Tst Branch 1",
]);

const executiveRoot = path.join(pagesRoot, executivePageId);
const executiveVisuals = path.join(executiveRoot, "visuals");
const rlsPageRoot = path.join(pagesRoot, rlsPageId);
const rlsVisuals = path.join(rlsPageRoot, "visuals");

const templateIds = {
  headerBackground: "2e5d825f66e89ecb",
  title: "2dc35cc73f3b7be4",
  subtitle: "d608993a879cfc23",
  chipOne: "2abb00474541b410",
  chipOneBackground: "2ca4a7e2a7a0463a",
  chipTwo: "0a20b909c15b4a56",
  chipTwoBackground: "6f942d256f6edcc3",
  card: "dab956e4dea30777",
  yearChart: "91cc18e048e53159",
  footerBackground: "b3aca13e578bf54a",
  footerText: "6deba4df210b1ed5",
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function visualId(seed) {
  return createHash("sha256")
    .update(`rls-validation-all-time:${seed}`)
    .digest("hex")
    .slice(0, 16);
}

function literal(value) {
  return { expr: { Literal: { Value: value } } };
}

function quoted(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function measureProjection(
  property,
  nativeQueryRef = property,
  displayName = undefined,
) {
  return {
    field: {
      Measure: {
        Expression: { SourceRef: { Entity: "Measuress" } },
        Property: property,
      },
    },
    queryRef: `Measuress.${property}`,
    nativeQueryRef,
    active: true,
    ...(displayName ? { displayName } : {}),
  };
}

function columnProjection(
  entity,
  property,
  nativeQueryRef = property,
  displayName = undefined,
) {
  return {
    field: {
      Column: {
        Expression: { SourceRef: { Entity: entity } },
        Property: property,
      },
    },
    queryRef: `${entity}.${property}`,
    nativeQueryRef,
    active: true,
    ...(displayName ? { displayName } : {}),
  };
}

function setPosition(visual, position) {
  visual.position = { ...visual.position, ...position };
}

function setTextbox(visual, value) {
  visual.visual.objects.general[0].properties.paragraphs[0].textRuns[0].value =
    value;
}

function setTitle(visual, value) {
  visual.visual.visualContainerObjects.title[0].properties.text = literal(
    quoted(value),
  );
}

function setAltText(visual, value) {
  const general =
    visual.visual.visualContainerObjects.general ??
    (visual.visual.visualContainerObjects.general = [{ properties: {} }]);
  general[0].properties.altText = literal(quoted(value));
}

function setCardValueStyle(visual, fontSize, wrap = false) {
  const properties = visual.visual.objects?.value?.[0]?.properties;
  if (!properties) return;
  properties.fontSize = literal(`${fontSize}D`);
  properties.textWrap = literal(wrap ? "true" : "false");
}

function replaceStrings(value, replacements) {
  if (typeof value === "string") {
    let output = value;
    for (const [from, to] of replacements) {
      output = output.replaceAll(from, to);
    }
    return output;
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceStrings(item, replacements));
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      value[key] = replaceStrings(item, replacements);
    }
  }
  return value;
}

function markerFromAltText(visual) {
  return visual.visual?.visualContainerObjects?.general?.[0]?.properties?.altText
    ?.expr?.Literal?.Value;
}

function setShellInactive(visual) {
  const marker = markerFromAltText(visual) ?? "";
  const mainNav = marker.match(
    /NT_UI_NAV_([a-f0-9]+)_(SHAPE|TEXT)_(ACTIVE|INACTIVE)/,
  );

  if (mainNav) {
    const [, , kind] = mainNav;
    replaceStrings(visual, [
      [`_${kind}_ACTIVE`, `_${kind}_INACTIVE`],
      [`_${kind}_INACTIVE`, `_${kind}_INACTIVE`],
    ]);
    if (kind === "SHAPE") {
      const objects = visual.visual.objects;
      objects.fill[0].properties.fillColor.solid.color = literal(
        quoted("#172436"),
      );
      objects.outline[0].properties.show = literal("true");
      objects.outline[0].properties.lineColor = {
        solid: { color: literal(quoted("#2D4158")) },
      };
    } else {
      const textRun =
        visual.visual.objects.general[0].properties.paragraphs[0].textRuns[0];
      textRun.textStyle.fontWeight = "normal";
      textRun.textStyle.color = "#F4F7FA";
    }
    return;
  }

  const reference = marker.match(/NT_STAGE2_DOC_(SHAPE|TEXT) \| (.+)'?$/);
  if (!reference) return;
  const [, kind] = reference;
  if (kind === "SHAPE") {
    const objects = visual.visual.objects;
    objects.fill[0].properties.fillColor.solid.color = literal(
      quoted("#12384B"),
    );
    objects.outline[0].properties.show = literal("true");
    objects.outline[0].properties.lineColor = {
      solid: { color: literal(quoted("#365568")) },
    };
  } else {
    const textRun =
      visual.visual.objects.general[0].properties.paragraphs[0].textRuns[0];
    textRun.textStyle.fontWeight = "normal";
    textRun.textStyle.color = "#FFFCF7";
  }
}

function cardQuery(primary, tooltips = []) {
  return {
    queryState: {
      Data: { projections: [measureProjection(primary)] },
      ...(tooltips.length
        ? {
            Tooltips: {
              projections: tooltips.map((measure) =>
                measureProjection(measure),
              ),
            },
          }
        : {}),
    },
  };
}

function genericContainerObjects(altText) {
  return {
    general: [
      {
        properties: {
          altText: literal(quoted(altText)),
        },
      },
    ],
    visualHeader: [
      {
        properties: {
          show: literal("false"),
        },
      },
    ],
    dropShadow: [
      {
        properties: {
          show: literal("false"),
        },
      },
    ],
  };
}

function makeShape({
  x,
  y,
  width,
  height,
  fill,
  z,
  altText,
}) {
  return {
    $schema:
      "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json",
    name: "pending",
    position: { x, y, width, height, z },
    visual: {
      visualType: "shape",
      objects: {
        shape: [
          {
            properties: {
              tileShape: literal(quoted("rectangle")),
            },
          },
        ],
        rotation: [
          {
            properties: {
              shapeAngle: literal("0L"),
            },
          },
        ],
        fill: [
          {
            properties: {
              fillColor: { solid: { color: literal(quoted(fill)) } },
            },
            selector: { id: "default" },
          },
        ],
        outline: [
          {
            properties: { show: literal("false") },
            selector: { id: "default" },
          },
        ],
        shadow: [{ properties: { show: literal("false") } }],
      },
      visualContainerObjects: genericContainerObjects(altText),
      drillFilterOtherVisuals: false,
    },
    howCreated: "InsertVisualButton",
  };
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function readExecutiveTemplate(id) {
  return readJson(path.join(executiveVisuals, id, "visual.json"));
}

async function writeVisual(visual, seed) {
  const id = visualId(seed);
  visual.name = id;
  const directory = path.join(rlsVisuals, id);
  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, "visual.json"),
    `${JSON.stringify(visual, null, 2)}\n`,
    "utf8",
  );
  return id;
}

async function cloneExecutiveTemplate(id, seed, mutate = () => {}) {
  const visual = clone(await readExecutiveTemplate(id));
  mutate(visual);
  delete visual.filterConfig;
  if (visual.visual) visual.visual.drillFilterOtherVisuals = false;
  await writeVisual(visual, seed);
}

function titleOf(visual) {
  return visual.visual?.visualContainerObjects?.title?.[0]?.properties?.text
    ?.expr?.Literal?.Value?.replace(/^'|'$/g, "");
}

async function findVisualTemplateByTitle(expectedTitle) {
  const metadata = await readJson(pagesFile);
  for (const pageId of metadata.pageOrder) {
    const visualsRoot = path.join(pagesRoot, pageId, "visuals");
    let entries;
    try {
      entries = await readdir(visualsRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const visual = await readJson(
        path.join(visualsRoot, entry.name, "visual.json"),
      );
      if (titleOf(visual) === expectedTitle) return visual;
    }
  }
  throw new Error(`Could not find visual template: ${expectedTitle}`);
}

async function preflight() {
  await Promise.all([
    readJson(pagesFile),
    readFile(measuresFile, "utf8"),
    ...Object.values(templateIds).map((id) => readExecutiveTemplate(id)),
    findVisualTemplateByTitle("Replenishment Watchlist"),
  ]);

  const entries = await readdir(pagesRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const pageFile = path.join(pagesRoot, entry.name, "page.json");
    let page;
    try {
      page = await readJson(pageFile);
    } catch {
      continue;
    }
    if (
      acceptedExistingNames.has(page.displayName) &&
      entry.name !== rlsPageId
    ) {
      throw new Error(
        `A second RLS validation page already exists at ${entry.name}. Resolve the duplicate before running the generator.`,
      );
    }
    if (
      entry.name === rlsPageId &&
      !acceptedExistingNames.has(page.displayName)
    ) {
      throw new Error(
        `Page ID ${rlsPageId} is already used by ${page.displayName}.`,
      );
    }
  }
}

async function buildShell() {
  const entries = await readdir(executiveVisuals, { withFileTypes: true });
  const shell = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const visual = await readExecutiveTemplate(entry.name);
    if ((visual.position?.x ?? 9999) >= 196) continue;
    shell.push(visual);
  }
  shell.sort(
    (left, right) => (left.position?.z ?? 0) - (right.position?.z ?? 0),
  );
  for (const source of shell) {
    const visual = clone(source);
    setShellInactive(visual);
    if (visual.visual) visual.visual.drillFilterOtherVisuals = false;
    await writeVisual(visual, `shell-${source.name}`);
  }
}

async function buildHeader() {
  await cloneExecutiveTemplate(
    templateIds.headerBackground,
    "header-background",
  );
  await cloneExecutiveTemplate(templateIds.title, "header-title", (visual) => {
    setTextbox(visual, rlsPageTitle);
    setAltText(visual, `${rlsPageTitle} page title.`);
  });
  await cloneExecutiveTemplate(
    templateIds.subtitle,
    "header-subtitle",
    (visual) => {
      setTextbox(visual, rlsPageSubtitle);
      setAltText(visual, rlsPageSubtitle);
    },
  );

  for (const [templateId, seed] of [
    [templateIds.chipOneBackground, "chip-one-background"],
    [templateIds.chipTwoBackground, "chip-two-background"],
  ]) {
    await cloneExecutiveTemplate(templateId, seed);
  }
  await cloneExecutiveTemplate(
    templateIds.chipOne,
    "chip-one",
    (visual) => {
      setTextbox(visual, "No slicers or filters");
      setAltText(visual, "No slicers or saved filters are applied to this page.");
    },
  );
  await cloneExecutiveTemplate(
    templateIds.chipTwo,
    "chip-two",
    (visual) => {
      setTextbox(visual, "Six-year view");
      setAltText(visual, "All loaded fact years are included.");
    },
  );
}

async function buildCard({
  seed,
  x,
  y,
  width,
  height,
  title,
  measure,
  tooltips = [],
  altText,
  tabOrder,
  fontSize = 21,
  wrap = false,
}) {
  await cloneExecutiveTemplate(templateIds.card, seed, (visual) => {
    setPosition(visual, { x, y, width, height, tabOrder });
    visual.visual.query = cardQuery(measure, tooltips);
    setTitle(visual, title);
    setAltText(visual, altText);
    setCardValueStyle(visual, fontSize, wrap);
  });
}

async function buildAccessContext() {
  const cards = [
    {
      seed: "effective-user",
      x: 208,
      width: 372,
      title: "Effective User",
      measure: "RLS Effective User",
      altText:
        "Effective user principal name evaluated by the active Power BI security role.",
      fontSize: 12,
      wrap: true,
    },
    {
      seed: "visible-branch-count",
      x: 592,
      width: 236,
      title: "Visible Branches",
      measure: "RLS Visible Branch Count",
      altText: "Count of branch dimension members visible under the active role.",
      fontSize: 22,
    },
    {
      seed: "visible-branches",
      x: 840,
      width: 576,
      title: "Accessible Branch List",
      measure: "RLS Visible Branches",
      altText:
        "Branch names visible under the active role; NO ACCESS is shown when no branch is authorized.",
      fontSize: 12,
      wrap: true,
    },
  ];

  for (let index = 0; index < cards.length; index += 1) {
    const card = cards[index];
    await buildCard({
      ...card,
      y: 100,
      height: 86,
      tabOrder: 20 + index,
    });
  }
}

async function buildKpis() {
  const cards = [
    {
      seed: "all-time-sales",
      title: "All-Time Sales",
      measure: "Total Sales",
      tooltips: ["Sales Order Count", "Total Quantity Sold"],
      altText:
        "Total sales across every loaded year and the branches visible under the active role.",
    },
    {
      seed: "all-time-orders",
      title: "All-Time Orders",
      measure: "Sales Order Count",
      tooltips: ["Total Sales", "Total Quantity Sold"],
      altText:
        "Distinct sales orders across every loaded year and the branches visible under the active role.",
    },
    {
      seed: "all-time-units",
      title: "Units Sold",
      measure: "Total Quantity Sold",
      tooltips: ["Total Sales", "Sales Order Count"],
      altText:
        "Units sold across every loaded year and the branches visible under the active role.",
    },
    {
      seed: "all-time-inward",
      title: "Inward Units",
      measure: "Total Inward Quantity",
      tooltips: ["Total Outward Quantity", "Net Movement Quantity"],
      altText:
        "Inward inventory units across every loaded year and the branches visible under the active role.",
    },
    {
      seed: "all-time-outward",
      title: "Outward Units",
      measure: "Total Outward Quantity",
      tooltips: ["Total Inward Quantity", "Net Movement Quantity"],
      altText:
        "Outward inventory units across every loaded year and the branches visible under the active role.",
    },
  ];
  const colors = ["#0B6F6A", "#4F7A89", "#A8CF24", "#148D87", "#C97A2B"];

  for (let index = 0; index < cards.length; index += 1) {
    const x = 208 + index * 244;
    await buildCard({
      ...cards[index],
      x,
      y: 198,
      width: 232,
      height: 94,
      tabOrder: 30 + index,
    });
    await writeVisual(
      makeShape({
        x,
        y: 198,
        width: 232,
        height: 4,
        fill: colors[index],
        z: 17000,
        altText: `${cards[index].title} accent line.`,
      }),
      `kpi-accent-${index + 1}`,
    );
  }
}

function visualContainerObjectsFrom(template, title, altText) {
  const objects = clone(template.visual.visualContainerObjects);
  const wrapper = { visual: { visualContainerObjects: objects } };
  setTitle(wrapper, title);
  setAltText(wrapper, altText);
  return objects;
}

function numericFormatting(metadata, displayUnits, precision) {
  return {
    properties: {
      ...(displayUnits
        ? { labelDisplayUnits: literal(`${displayUnits}D`) }
        : {}),
      labelPrecision: literal(`${precision}L`),
      alignment: literal(quoted("Right")),
      styleHeader: literal("true"),
      styleValues: literal("true"),
      styleTotal: literal("true"),
    },
    selector: { metadata },
  };
}

function columnWidth(metadata, width) {
  return {
    properties: { value: literal(`${width}D`) },
    selector: { metadata },
  };
}

async function buildBranchTable() {
  const template = await findVisualTemplateByTitle("Replenishment Watchlist");
  const values = [
    columnProjection("dim DimBranch", "RegionName", "Region", "Region"),
    columnProjection("dim DimBranch", "BranchName", "Branch", "Branch"),
    measureProjection("Total Sales", "Sales", "Sales"),
    measureProjection("Sales Order Count", "Orders", "Orders"),
    measureProjection("Total Quantity Sold", "Units Sold", "Units Sold"),
    measureProjection("Total Inward Quantity", "Inward", "Inward"),
    measureProjection("Total Outward Quantity", "Outward", "Outward"),
    measureProjection("Net Movement Quantity", "Net Flow", "Net Flow"),
  ];
  const visual = {
    $schema:
      "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json",
    name: "pending",
    position: {
      x: 208,
      y: 304,
      width: 704,
      height: 424,
      z: 17100,
      tabOrder: 40,
    },
    visual: {
      visualType: "tableEx",
      query: {
        queryState: { Values: { projections: values } },
        sortDefinition: {
          sort: [
            {
              field: columnProjection("dim DimBranch", "BranchName").field,
              direction: "Ascending",
            },
          ],
          isDefaultSort: true,
        },
      },
      objects: {
        columnHeaders: [
          {
            properties: {
              bold: literal("true"),
              autoSizeColumnWidth: literal("false"),
              columnAdjustment: literal(quoted("fixedWidth")),
              customColumnWidth: literal("true"),
              defaultColumnWidth: literal("72D"),
              wordWrap: literal("false"),
            },
          },
        ],
        columnFormatting: [
          numericFormatting("Measuress.Total Sales", 1000000, 1),
          numericFormatting("Measuress.Sales Order Count", null, 0),
          numericFormatting("Measuress.Total Quantity Sold", 1000000, 2),
          numericFormatting("Measuress.Total Inward Quantity", 1000000, 2),
          numericFormatting("Measuress.Total Outward Quantity", 1000000, 2),
          numericFormatting("Measuress.Net Movement Quantity", 1000000, 2),
        ],
        columnWidth: [
          columnWidth("dim DimBranch.RegionName", 72),
          columnWidth("dim DimBranch.BranchName", 122),
          columnWidth("Measuress.Total Sales", 78),
          columnWidth("Measuress.Sales Order Count", 68),
          columnWidth("Measuress.Total Quantity Sold", 72),
          columnWidth("Measuress.Total Inward Quantity", 68),
          columnWidth("Measuress.Total Outward Quantity", 68),
          columnWidth("Measuress.Net Movement Quantity", 70),
        ],
        grid: [
          {
            properties: {
              gridVertical: literal("false"),
              gridHorizontal: literal("true"),
              rowPadding: literal("4D"),
            },
          },
        ],
        values: [{ properties: { wordWrap: literal("false") } }],
        total: [{ properties: { totals: literal("true") } }],
      },
      visualContainerObjects: visualContainerObjectsFrom(
        template,
        "All-Time Branch Reconciliation",
        "Branch-level six-year sales and inventory totals. Rows are restricted by the active RLS role and no visual filter is applied.",
      ),
      drillFilterOtherVisuals: false,
    },
  };
  await writeVisual(visual, "branch-reconciliation-table");
}

async function buildYearChart() {
  const visual = clone(await readExecutiveTemplate(templateIds.yearChart));
  setPosition(visual, {
    x: 924,
    y: 304,
    width: 492,
    height: 424,
    tabOrder: 41,
  });
  visual.visual.query = {
    queryState: {
      Category: {
        projections: [
          columnProjection("dim DimDate", "YearNumber", "Year", "Year"),
        ],
      },
      Y: {
        projections: [
          measureProjection("Total Sales", "Sales Revenue", "Sales Revenue"),
        ],
      },
      Tooltips: {
        projections: [
          measureProjection("Sales Order Count", "Orders", "Orders"),
          measureProjection("Total Quantity Sold", "Units Sold", "Units Sold"),
          measureProjection("Total Inward Quantity", "Inward", "Inward"),
          measureProjection("Total Outward Quantity", "Outward", "Outward"),
        ],
      },
    },
    sortDefinition: {
      sort: [
        {
          field: columnProjection("dim DimDate", "YearNumber").field,
          direction: "Ascending",
        },
      ],
      isDefaultSort: true,
    },
  };
  setTitle(visual, "Six-Year Sales Visibility");
  setAltText(
    visual,
    "Annual sales revenue across all loaded fact years for the branches visible under the active RLS role.",
  );
  delete visual.filterConfig;
  visual.visual.drillFilterOtherVisuals = false;

  const categoryAxis = visual.visual.objects?.categoryAxis?.[0]?.properties;
  if (categoryAxis) {
    categoryAxis.titleText = literal(quoted("Year"));
    categoryAxis.preferredCategoryWidth = literal("28D");
    categoryAxis.maxMarginFactor = literal("22L");
  }
  const valueAxis = visual.visual.objects?.valueAxis?.[0]?.properties;
  if (valueAxis) {
    valueAxis.titleText = literal(quoted("Sales Revenue"));
    valueAxis.labelDisplayUnits = literal("1000000D");
    valueAxis.labelPrecision = literal("1L");
  }
  const legend = visual.visual.objects?.legend?.[0]?.properties;
  if (legend) {
    legend.show = literal("false");
    legend.showTitle = literal("false");
  }
  visual.visual.objects.dataPoint = [
    {
      properties: {
        fill: { solid: { color: literal(quoted("#0B6F6A")) } },
      },
      selector: {
        data: [{ dataViewWildcard: { matchingOption: 0 } }],
      },
    },
  ];
  await writeVisual(visual, "six-year-sales-chart");
}

async function buildFooter() {
  await cloneExecutiveTemplate(
    templateIds.footerBackground,
    "footer-background",
  );
  await cloneExecutiveTemplate(
    templateIds.footerText,
    "footer-text",
    (visual) => {
      setPosition(visual, { tabOrder: 50 });
      const note =
        "Security test page: no slicers, page filters or visual filters. Compare unrestricted, authorized branch and unknown-user results; hide from the public App.";
      setTextbox(visual, note);
      setAltText(visual, note);
    },
  );
}

function pageDefinition() {
  return {
    $schema:
      "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json",
    name: rlsPageId,
    displayName: rlsPageName,
    displayOption: "FitToPage",
    height: 810,
    width: 1440,
    visibility: "HiddenInViewMode",
    objects: {
      background: [
        {
          properties: {
            color: { solid: { color: literal(quoted("#F7F3EA")) } },
            transparency: literal("0D"),
          },
        },
      ],
      outspace: [
        {
          properties: {
            color: { solid: { color: literal(quoted("#F7F3EA")) } },
          },
        },
      ],
    },
  };
}

async function updatePageRegistration() {
  const metadata = await readJson(pagesFile);
  const pageOrder = metadata.pageOrder.filter((id) => id !== rlsPageId);
  const validationIndex = pageOrder.indexOf(validationPageId);
  pageOrder.splice(
    validationIndex === -1 ? pageOrder.length : validationIndex + 1,
    0,
    rlsPageId,
  );
  metadata.pageOrder = pageOrder;
  await writeFile(pagesFile, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
}

function removeMeasure(lines, name) {
  const start = lines.findIndex((line) => line === `\tmeasure '${name}' =`);
  if (start === -1) return lines;
  let end = start + 1;
  while (
    end < lines.length &&
    !/^\t(?:measure|column) /.test(lines[end])
  ) {
    end += 1;
  }
  return [...lines.slice(0, start), ...lines.slice(end)];
}

async function updateRlsMeasures() {
  const original = await readFile(measuresFile, "utf8");
  const eol = original.includes("\r\n") ? "\r\n" : "\n";
  const hadFinalEol = /\r?\n$/.test(original);
  let lines = original.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");

  for (const name of [
    "RLS Effective User",
    "RLS Visible Branch Count",
    "RLS Visible Branches",
  ]) {
    lines = removeMeasure(lines, name);
  }

  const insertAt = lines.findIndex((line) => /^\tcolumn Value(?:\s|$)/.test(line));
  if (insertAt === -1) {
    throw new Error("Could not locate the Measures table Value column.");
  }

  const block = `\tmeasure 'RLS Effective User' =

\t\t\tCOALESCE ( USERPRINCIPALNAME (), "UNAVAILABLE" )
\t\tdisplayFolder: 12_RLS Validation
\t\tlineageTag: 9fddca46-741a-4f4e-9cdf-8d176cad3e01

\tmeasure 'RLS Visible Branch Count' =

\t\t\tCOUNTROWS ( VALUES ( 'dim DimBranch'[BranchID] ) )
\t\tformatString: 0
\t\tdisplayFolder: 12_RLS Validation
\t\tlineageTag: 9fddca46-741a-4f4e-9cdf-8d176cad3e02

\tmeasure 'RLS Visible Branches' =

\t\t\tVAR VisibleBranches =
\t\t\t    VALUES ( 'dim DimBranch'[BranchName] )
\t\t\tRETURN
\t\t\tIF (
\t\t\t    COUNTROWS ( VisibleBranches ) = 0,
\t\t\t    "NO ACCESS",
\t\t\t    CONCATENATEX (
\t\t\t        VisibleBranches,
\t\t\t        'dim DimBranch'[BranchName],
\t\t\t        ", ",
\t\t\t        'dim DimBranch'[BranchName],
\t\t\t        ASC
\t\t\t    )
\t\t\t)
\t\tdisplayFolder: 12_RLS Validation
\t\tlineageTag: 9fddca46-741a-4f4e-9cdf-8d176cad3e03
`.split("\n");

  lines.splice(insertAt, 0, ...block);
  const updated = `${lines.join(eol)}${hadFinalEol ? eol : ""}`;
  await writeFile(measuresFile, updated, "utf8");
}

async function main() {
  await preflight();
  await updateRlsMeasures();
  await mkdir(rlsPageRoot, { recursive: true });
  await writeFile(
    path.join(rlsPageRoot, "page.json"),
    `${JSON.stringify(pageDefinition(), null, 2)}\n`,
    "utf8",
  );
  await updatePageRegistration();
  await rm(rlsVisuals, { recursive: true, force: true });
  await mkdir(rlsVisuals, { recursive: true });

  await buildShell();
  await buildHeader();
  await buildAccessContext();
  await buildKpis();
  await buildBranchTable();
  await buildYearChart();
  await buildFooter();

  console.log(
    `Built ${rlsPageName} (${rlsPageId}) with no slicers or saved filters.`,
  );
}

await main();
