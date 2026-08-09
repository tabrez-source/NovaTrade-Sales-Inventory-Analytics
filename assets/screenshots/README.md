# Screenshot capture guide

The `archive/` image is historical Stage 2 evidence and must not be used as the current report hero.

Before `v1.0.0`, capture these PNG files from the final saved PBIP:

```text
assets/screenshots/
├── 01-executive-overview.png
├── 02-sales-performance.png
├── 03-product-performance.png
├── 04-inventory-operations.png
├── 05-management-insights.png
├── 06-data-model-overview.png
└── 07-rls-validation-mumbai.png
```

Capture rules:

- Use the full 1440 × 810 report canvas at a readable scale.
- Use final page names and navigation labels.
- Wait for all visuals to finish rendering.
- Do not show Desktop error banners, local file paths, personal UPNs, workspace URLs, or browser chrome.
- Use a representative 2025 view for public analytical pages unless another year better demonstrates the page contract.
- For RLS evidence, use only the synthetic Mumbai UPN and ensure one branch is visible.
- Verify totals and filters against the release validation record before committing the images.

After capture, update the root README with a current Executive Overview image and add selected page images to the report guide.
