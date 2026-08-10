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

const publicPageIds = [
  "57f63e365ec04b378b4b",
  "97dd004d959bc353cfef",
  "0c293fb867ead9beb4cc",
  "6e63e51a13c0cbcb29b1",
  "0833d451cbce4704acf3",
];

const expectedLineSeries = new Map([
  [
    "35295e3fe4369375",
    new Map([["Measuress.Total Sales", true]]),
  ],
  [
    "3c718c6c966e04a3",
    new Map([
      ["Measuress.Total Sales", true],
      ["Measuress.Previous Year Sales", false],
    ]),
  ],
  [
    "e5a764b5129e4803",
    new Map([
      ["Measuress.Total Inward Quantity", true],
      ["Measuress.Total Outward Quantity", true],
    ]),
  ],
]);

const stackedColumns = new Set([
  "91cc18e048e53159",
  "5e73e0e84737fd44",
]);

const compactTopTenRankings = new Set([
  "326bfac800472e91",
  "5eeef9541c69b971",
]);

const issues = [];
const evidence = {
  publicPages: 0,
  dataVisuals: 0,
  labelledRankings: 0,
  labelledTrends: 0,
  stackedTotals: 0,
  directCategoryLabels: 0,
  legendBackedMatrices: 0,
  visibleTables: 0,
  hoverDependentFooters: 0,
};

function issue(code, message, file) {
  issues.push({ code, message, file });
}

function literalValue(property) {
  return property?.expr?.Literal?.Value;
}

function unquote(value = "") {
  return value.replace(/^'|'$/g, "").replaceAll("''", "'");
}

function text(visual) {
  return (
    visual.visual?.objects?.general?.[0]?.properties?.paragraphs ?? []
  )
    .flatMap((paragraph) => paragraph.textRuns ?? [])
    .map((run) => run.value ?? "")
    .join("");
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function isTrue(property) {
  return literalValue(property) === "true";
}

function displayUnits(properties) {
  return unquote(literalValue(properties?.labelDisplayUnits));
}

function precision(properties) {
  return literalValue(properties?.labelPrecision);
}

async function readVisuals(pageId) {
  const visualsRoot = path.join(pagesRoot, pageId, "visuals");
  const entries = await readdir(visualsRoot, { withFileTypes: true });
  const visuals = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const file = path.join(visualsRoot, entry.name, "visual.json");
    visuals.push({
      file,
      visual: JSON.parse(await readFile(file, "utf8")),
    });
  }
  return visuals;
}

function checkLineChart(visual, file) {
  const expected = expectedLineSeries.get(visual.name);
  if (!expected) {
    issue(
      "unapproved-line-chart",
      `Public line chart ${visual.name} is outside the static-label contract.`,
      relative(file),
    );
    return;
  }

  const labels = visual.visual.objects?.labels ?? [];
  const global = labels.find((item) => !item.selector)?.properties;
  if (
    !isTrue(global?.show) ||
    displayUnits(global) !== "1000000D" ||
    precision(global) !== "1L"
  ) {
    issue(
      "trend-labels",
      `${visual.name} does not expose compact, one-decimal trend labels.`,
      relative(file),
    );
    return;
  }

  const ySeries = new Set(
    (visual.visual.query?.queryState?.Y?.projections ?? []).map(
      (projection) => projection.queryRef,
    ),
  );
  if (
    ySeries.size !== expected.size ||
    [...expected.keys()].some((series) => !ySeries.has(series))
  ) {
    issue(
      "trend-series",
      `${visual.name} no longer has the expected static-readability series.`,
      relative(file),
    );
    return;
  }

  if (expected.size > 1) {
    const selectors = new Map(
      labels
        .filter((item) => item.selector?.metadata)
        .map((item) => [item.selector.metadata, item.properties]),
    );
    for (const [series, shouldShow] of expected) {
      if (
        isTrue(selectors.get(series)?.showSeries) !== shouldShow
      ) {
        issue(
          "trend-series-labels",
          `${visual.name} has the wrong label visibility for ${series}.`,
          relative(file),
        );
      }
    }
  }
  evidence.labelledTrends += 1;
}

function checkStackedColumn(visual, file) {
  if (!stackedColumns.has(visual.name)) {
    issue(
      "unapproved-stacked-column",
      `Public stacked column ${visual.name} is outside the totals contract.`,
      relative(file),
    );
    return;
  }
  const totals = visual.visual.objects?.totals?.[0]?.properties;
  const labels = visual.visual.objects?.labels?.[0]?.properties;
  if (
    !isTrue(totals?.show) ||
    displayUnits(totals) !== "1000000D" ||
    precision(totals) !== "1L" ||
    isTrue(labels?.show)
  ) {
    issue(
      "stacked-total-labels",
      `${visual.name} must show compact totals without cluttering every segment.`,
      relative(file),
    );
    return;
  }
  evidence.stackedTotals += 1;
}

function checkDonut(visual, file) {
  const labels = visual.visual.objects?.labels?.[0]?.properties;
  const legend = visual.visual.objects?.legend?.[0]?.properties;
  if (
    !isTrue(labels?.show) ||
    unquote(literalValue(labels?.labelStyle)) !== "Percent of total" ||
    unquote(literalValue(labels?.position)) !== "outside" ||
    !isTrue(legend?.show) ||
    unquote(literalValue(legend?.position)) !== "RightCenter" ||
    visual.position?.width < 370
  ) {
    issue(
      "donut-direct-labels",
      `${visual.name} must identify order-status slices directly.`,
      relative(file),
    );
    return;
  }
  evidence.directCategoryLabels += 1;
}

function checkScatter(visual, file) {
  const labels = visual.visual.objects?.categoryLabels?.[0]?.properties;
  const legend = visual.visual.objects?.legend?.[0]?.properties;
  const topN =
    visual.filterConfig?.filters?.[0]?.filter?.Where?.[0]?.Condition
      ?.VisualTopN?.ItemCount;
  if (
    isTrue(labels?.show) ||
    !isTrue(legend?.show) ||
    unquote(literalValue(legend?.position)) !== "RightCenter" ||
    topN !== 6
  ) {
    issue(
      "scatter-static-context",
      `${visual.name} must retain its visible legend and suppress overlapping direct labels.`,
      relative(file),
    );
    return;
  }
  evidence.legendBackedMatrices += 1;
}

for (const pageId of publicPageIds) {
  evidence.publicPages += 1;
  const visuals = await readVisuals(pageId);
  for (const { file, visual } of visuals) {
    if (
      visual.visual?.visualType === "textbox" &&
      /\bhover\b/i.test(text(visual))
    ) {
      evidence.hoverDependentFooters += 1;
      issue(
        "hover-dependent-copy",
        "Public report copy must not instruct static readers to hover for a primary insight.",
        relative(file),
      );
    }

    const type = visual.visual?.visualType;
    if (
      ![
        "cardVisual",
        "lineChart",
        "columnChart",
        "clusteredBarChart",
        "donutChart",
        "scatterChart",
        "tableEx",
      ].includes(type)
    ) {
      continue;
    }
    evidence.dataVisuals += 1;

    if (type === "lineChart") checkLineChart(visual, file);
    if (type === "columnChart") checkStackedColumn(visual, file);
    if (type === "donutChart") checkDonut(visual, file);
    if (type === "scatterChart") checkScatter(visual, file);
    if (type === "clusteredBarChart") {
      const labels = visual.visual.objects?.labels?.[0]?.properties;
      const axis = visual.visual.objects?.categoryAxis?.[0]?.properties;
      if (!isTrue(labels?.show)) {
        issue(
          "ranking-labels",
          `${visual.name} must expose its primary value without hover.`,
          relative(file),
        );
      } else {
        evidence.labelledRankings += 1;
      }
      if (
        compactTopTenRankings.has(visual.name) &&
        (Number.parseFloat(literalValue(axis?.preferredCategoryWidth)) > 6 ||
          Number.parseInt(literalValue(axis?.innerPadding), 10) > 2 ||
          Number.parseFloat(literalValue(axis?.fontSize)) > 7 ||
          Number.parseFloat(literalValue(labels?.fontSize)) > 7)
      ) {
        issue(
          "top-ten-static-density",
          `${visual.name} must use the compact density contract for ten visible rows.`,
          relative(file),
        );
      }
    }
    if (type === "tableEx") evidence.visibleTables += 1;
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
