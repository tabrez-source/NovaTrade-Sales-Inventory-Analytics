#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const pagesRoot = path.join(
  root,
  "powerbi",
  "NovaTrade.Report",
  "definition",
  "pages",
);

const visualChanges = [
  {
    pageId: "57f63e365ec04b378b4b",
    visualId: "35295e3fe4369375",
    type: "lineChart",
    title: "Monthly Sales Revenue",
    apply(visual) {
      setPosition(visual, { x: 208, width: 374 });
      setLineLabels(visual, {
        displayUnits: 1000000,
        precision: 1,
      });
    },
  },
  {
    pageId: "97dd004d959bc353cfef",
    visualId: "3c718c6c966e04a3",
    type: "lineChart",
    title: "Monthly Revenue: Selected Year vs Prior Year",
    apply(visual) {
      setLineLabels(visual, {
        displayUnits: 1000000,
        precision: 1,
        series: [
          {
            metadata: "Measuress.Total Sales",
            show: true,
            position: "Above",
            color: "#148D87",
          },
          {
            metadata: "Measuress.Previous Year Sales",
            show: false,
          },
        ],
      });
    },
  },
  {
    pageId: "6e63e51a13c0cbcb29b1",
    visualId: "e5a764b5129e4803",
    type: "lineChart",
    title: "Monthly Inventory Flow: Inward vs Outward Units",
    apply(visual) {
      setLineLabels(visual, {
        displayUnits: 1000000,
        precision: 1,
        series: [
          {
            metadata: "Measuress.Total Inward Quantity",
            show: true,
            position: "Below",
            color: "#148D87",
          },
          {
            metadata: "Measuress.Total Outward Quantity",
            show: true,
            position: "Above",
            color: "#C97A2B",
          },
        ],
      });
    },
  },
  {
    pageId: "57f63e365ec04b378b4b",
    visualId: "91cc18e048e53159",
    type: "columnChart",
    title: "Assigned-Region vs Cross-Region Revenue",
    apply(visual) {
      setPosition(visual, { x: 594, width: 440 });
      setStackedColumnTotals(visual);
    },
  },
  {
    pageId: "97dd004d959bc353cfef",
    visualId: "5e73e0e84737fd44",
    type: "columnChart",
    title: "Assigned-Region vs Cross-Region Revenue by Month",
    apply: setStackedColumnTotals,
  },
  {
    pageId: "57f63e365ec04b378b4b",
    visualId: "9f420e5778c837f2",
    type: "donutChart",
    title: "Orders by Status",
    apply(visual) {
      setPosition(visual, { x: 1046, width: 370 });
      setDonutStaticLabels(visual);
    },
  },
  {
    pageId: "0c293fb867ead9beb4cc",
    visualId: "326bfac800472e91",
    type: "clusteredBarChart",
    title: "Top 10 Products by Revenue",
    apply: setCompactTopTen,
  },
  {
    pageId: "6e63e51a13c0cbcb29b1",
    visualId: "5eeef9541c69b971",
    type: "clusteredBarChart",
    title: "Top 10 Products by Outward Units",
    apply: setCompactTopTen,
  },
  {
    pageId: "0c293fb867ead9beb4cc",
    visualId: "7f298502e4afde13",
    type: "scatterChart",
    title: [
      "Category Price–Volume Matrix",
      "Top 6 Category Price–Volume Matrix",
    ],
    apply: setTopSixScatterStaticContext,
  },
];

const footerChanges = [
  {
    pageId: "97dd004d959bc353cfef",
    visualId: "25d7a676960bf196",
    prefix: "Guide: ",
    body:
      "Filters apply page-wide. YoY is N/A without a prior-year period. Labels show primary values; tooltips add contribution, growth and cross-region context.",
  },
  {
    pageId: "0c293fb867ead9beb4cc",
    visualId: "c7159e617b818b16",
    prefix: "Guide: ",
    body:
      "Top six revenue categories are identified in the complete legend; axes show units and average selling price, and size shows revenue. Tooltips add share and growth context.",
  },
];

function literal(value) {
  return { expr: { Literal: { Value: value } } };
}

function quoted(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

function solidColor(value) {
  return { solid: { color: literal(quoted(value)) } };
}

function setPosition(visual, values) {
  visual.position ??= {};
  Object.assign(visual.position, values);
}

function setTitle(visual, value) {
  const title = visual.visual?.visualContainerObjects?.title?.[0]?.properties;
  if (!title?.text) throw new Error(`${visual.name} is missing its title object.`);
  title.text = literal(quoted(value));
}

function literalValue(property) {
  return property?.expr?.Literal?.Value;
}

function unquote(value = "") {
  return value.replace(/^'|'$/g, "").replaceAll("''", "'");
}

function titleText(visual) {
  return unquote(
    literalValue(
      visual.visual?.visualContainerObjects?.title?.[0]?.properties?.text,
    ),
  );
}

function setLineLabels(
  visual,
  { displayUnits, precision, series = [] },
) {
  const labels = [
    {
      properties: {
        show: literal("true"),
        color: solidColor("#0D2A3C"),
        labelDisplayUnits: literal(`${displayUnits}D`),
        labelPrecision: literal(`${precision}L`),
        labelPosition: literal(quoted("Above")),
        labelOverflow: literal("true"),
        fontFamily: literal(quoted("Segoe UI")),
        fontSize: literal("8D"),
        enableBackground: literal("false"),
      },
    },
  ];

  for (const item of series) {
    const properties = {
      showSeries: literal(item.show ? "true" : "false"),
    };
    if (item.show) {
      properties.labelPosition = literal(quoted(item.position));
      properties.color = solidColor(item.color);
    }
    labels.push({
      properties,
      selector: { metadata: item.metadata },
    });
  }

  visual.visual.objects ??= {};
  visual.visual.objects.labels = labels;
}

function setStackedColumnTotals(visual) {
  visual.visual.objects ??= {};
  visual.visual.objects.labels = [
    { properties: { show: literal("false") } },
  ];
  visual.visual.objects.totals = [
    {
      properties: {
        show: literal("true"),
        color: solidColor("#0D2A3C"),
        labelDisplayUnits: literal("1000000D"),
        labelPrecision: literal("1L"),
        fontFamily: literal(quoted("Segoe UI")),
        fontSize: literal("8D"),
        enableBackground: literal("false"),
      },
    },
  ];
}

function setDonutStaticLabels(visual) {
  visual.visual.objects ??= {};
  const properties =
    visual.visual.objects.labels?.[0]?.properties ?? {};
  properties.show = literal("true");
  properties.labelStyle = literal(quoted("Percent of total"));
  properties.percentageLabelPrecision = literal("1L");
  properties.position = literal(quoted("outside"));
  properties.overflow = literal("true");
  properties.fontFamily = literal(quoted("Segoe UI Semibold"));
  properties.fontSize = literal("8D");
  properties.color = solidColor("#0D2A3C");
  properties.background = literal(quoted("off"));
  visual.visual.objects.labels = [{ properties }];

  const legend = visual.visual.objects.legend?.[0]?.properties;
  if (!legend) throw new Error("Orders by Status is missing its legend object.");
  legend.show = literal("true");
  legend.position = literal(quoted("RightCenter"));
  legend.showTitle = literal("false");
  legend.fontSize = literal("8D");
}

function setCompactTopTen(visual) {
  const axis = visual.visual?.objects?.categoryAxis?.[0]?.properties;
  const labels = visual.visual?.objects?.labels?.[0]?.properties;
  if (!axis || !labels) {
    throw new Error(`${visual.name} is missing its category-axis or label settings.`);
  }
  axis.preferredCategoryWidth = literal("6D");
  axis.innerPadding = literal("2L");
  axis.fontSize = literal("7D");
  labels.fontSize = literal("7D");
}

function setTopSixScatterStaticContext(visual) {
  visual.visual.objects ??= {};
  visual.visual.objects.categoryLabels = [
    {
      properties: {
        show: literal("false"),
        bold: literal("false"),
      },
    },
  ];

  const legend = visual.visual.objects.legend?.[0]?.properties;
  if (!legend) {
    throw new Error("Category Price–Volume Matrix is missing its legend object.");
  }
  legend.show = literal("true");
  legend.position = literal(quoted("RightCenter"));
  legend.fontSize = literal("8D");

  visual.filterConfig = {
    filters: [
      {
        name: "ProductPerformanceTop6RevenueCategories",
        field: {
          Column: {
            Expression: { SourceRef: { Entity: "dim DimProduct" } },
            Property: "CategoryName",
          },
        },
        type: "VisualTopN",
        filter: {
          Version: 2,
          From: [{ Name: "p", Entity: "dim DimProduct", Type: 0 }],
          Where: [{ Condition: { VisualTopN: { ItemCount: 6 } } }],
        },
        howCreated: "User",
        isHiddenInViewMode: true,
        isLockedInViewMode: true,
      },
    ],
  };
  setTitle(visual, "Top 6 Category Price–Volume Matrix");
}

function setRichTextbox(visual, prefix, body) {
  const paragraphs =
    visual.visual?.objects?.general?.[0]?.properties?.paragraphs;
  if (!paragraphs?.length) {
    throw new Error(`${visual.name} is missing textbox paragraphs.`);
  }
  const paragraph = structuredClone(paragraphs[0]);
  const prefixStyle = structuredClone(paragraph.textRuns?.[0]?.textStyle ?? {});
  const bodyStyle = structuredClone(
    paragraph.textRuns?.[1]?.textStyle ?? prefixStyle,
  );
  paragraph.textRuns = [
    { value: prefix, textStyle: prefixStyle },
    { value: body, textStyle: bodyStyle },
  ];
  visual.visual.objects.general[0].properties.paragraphs = [paragraph];
}

function visualPath(pageId, visualId) {
  return path.join(pagesRoot, pageId, "visuals", visualId, "visual.json");
}

async function updateVisual(change) {
  const file = visualPath(change.pageId, change.visualId);
  const visual = JSON.parse(await readFile(file, "utf8"));
  if (visual.visual?.visualType !== change.type) {
    throw new Error(
      `${change.visualId} expected ${change.type}, found ${visual.visual?.visualType}.`,
    );
  }
  const expectedTitles = Array.isArray(change.title)
    ? change.title
    : [change.title];
  if (!expectedTitles.includes(titleText(visual))) {
    throw new Error(
      `${change.visualId} expected title ${expectedTitles.join(" or ")}, found ${titleText(visual)}.`,
    );
  }
  change.apply(visual);
  await writeFile(file, `${JSON.stringify(visual, null, 2)}\n`, "utf8");
}

async function updateFooter(change) {
  const file = visualPath(change.pageId, change.visualId);
  const visual = JSON.parse(await readFile(file, "utf8"));
  if (
    visual.visual?.visualType !== "textbox" ||
    visual.position?.tabOrder !== 40
  ) {
    throw new Error(`${change.visualId} is not the expected page footer.`);
  }
  setRichTextbox(visual, change.prefix, change.body);
  await writeFile(file, `${JSON.stringify(visual, null, 2)}\n`, "utf8");
}

for (const change of visualChanges) await updateVisual(change);
for (const change of footerChanges) await updateFooter(change);

console.log(
  JSON.stringify(
    {
      status: "completed",
      visualChanges: visualChanges.length,
      footerChanges: footerChanges.length,
      semanticModelChanged: false,
    },
    null,
    2,
  ),
);
