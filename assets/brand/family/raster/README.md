# Product-family icon exports

Canonical vector sources are stored in the parent directory:
`dio-odi.svg`, `apps.svg`, `mcp.svg`, and `planner.svg`.

High-resolution PNG files are generated directly from these SVG sources and retain each product family's approved colour treatment:

- `raster/512/{name}-512.png`
- `raster/1024/{name}-1024.png`

All exports are square PNGs with transparent backgrounds. The 512px and 1024px dimensions are exact; they are not enlarged from the 32px favicon files.

Regenerate them from the repository root with:

```sh
npm install --no-save sharp
node scripts/generate-family-raster-assets.mjs
```

The GitHub Actions workflow regenerates the files when a family SVG or the generator changes.
