# mosaic-engine.dev

Pure-Tess static documentation website for the **Mosaic** Vulkan 1.3 + Wasmtime + ECS engine, rendered with `/markdown` and built with Tess's native DAG build system (`tess build`) with zero Node.js or npm dependencies. Deployed to **Cloudflare Pages** (`mosaic-engine-dev`).

## Local Development

From `mosaic-engine.dev/` (with sibling `../docs/mosaic/` and `../base/`):

```sh
# Build static site into tess-out/site/
tess build --base-root ../base

# Build static site and run pure-Tess HTML/link smoke tests
tess build test --base-root ../base

# Preview locally
python3 -m http.server -d tess-out/site 8080
```

## Deployment

Pushes to `main` automatically build, smoke-test, and deploy `tess-out/site/` to Cloudflare Pages via `.github/workflows/ci-deploy.yml` and `wrangler.toml`.
