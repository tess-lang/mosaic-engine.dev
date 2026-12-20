# mosaic-engine.dev

Static documentation website for the **Mosaic** Vulkan 1.3 + Wasmtime + ECS engine, built with Tess's native DAG build system (`tess build`) and deployed to **Cloudflare Pages** (`mosaic-engine-dev`).

## Local Development

From `mosaic-engine.dev/` (with sibling `../docs/mosaic/` and `../base/`):

```sh
# Build static site into tess-out/site/
tess build --stdlib-root ../base

# Build static site and run HTML/link smoke tests
tess build test --stdlib-root ../base

# Preview locally
python3 -m http.server -d tess-out/site 8080
```

## Deployment

Pushes to `main` automatically build, smoke-test, and deploy `tess-out/site/` to Cloudflare Pages via `.github/workflows/ci-deploy.yml` and `wrangler.toml`.
