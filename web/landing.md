<div class="hero-heading">
<img class="hero-logo" src="./logo.svg" width="38" height="38" alt="Mosaic control-point logo" />
<h1>Mosaic</h1>
</div>

**A bindless Vulkan 1.3, Wasmtime, and ECS game engine written in Tess with five-axis live hot reload.**

Mosaic sits at Layer 3 of the [Tess](https://tess-lang.dev) ecosystem, building on the freestanding `base/` library and the portable Layer 2 [`grout/`](https://tess-lang.dev/docs/grout/) App Kit. Host code, inline SPIR-V shaders, declarative assets, and sandboxed Wasm32 mods are all authored in one language and share exact memory layouts.

<div class="hero-actions">
<a class="btn-primary" href="./guide/">Get Started</a>
<a class="btn-secondary" href="./architecture/">Architecture &amp; Allocator</a>
<a class="btn-secondary" href="./plugins/">Plugins &amp; Events</a>
<a class="btn-secondary" href="./api/">API Reference</a>
</div>

## Key Capabilities

- **TLSF Vulkan 1.3 Sub-Allocator:** An O(1) Two-Level Segregated Fit allocator (`TlsfAllocator` and `VulkanAllocator`) with separate linear and optimal pools for `bufferImageGranularity`, Buffer Device Address chaining, persistent host mapping, and dedicated large-block fallback.
- **Bindless Vulkan 1.3 Renderer:** A single global descriptor set (`UPDATE_AFTER_BIND`), 64-bit Buffer Device Address pointers (`DevicePtr T` and `DeviceBuf T`), dynamic rendering, compile-time reflection-checked inline `shader [/attr/target .spirv64].` pipelines (`HotPipeline PC`), a `/grout/gfx` backend, and single-draw-call instanced `Renderer2D`.
- **Unified Host and Guest Events:** Identical Tess source compiles natively and to sandboxed Wasm32 across synchronous hierarchical entity cascades (`Ev/onWith`, `Ev/fireDown2`), world-level global handlers (`Ev/onGlobal`, `Ev/fireGlobal`), double-buffered cursor-tracked queued channels (`Ev/send`, `Ev/EventReader`), and automatic `EngineEvents` (`FrameBeginEvent`, `WindowResizeEvent`, `KeyEvent`, `ModReloadedEvent`, `AssetReloadedEvent`).
- **Five-Axis Live Hot Reload:** Edit and save declarative `.asset.tess` / `.tesspack` bundles, sandboxed Wasm32 mods (keeping `'Ecs` linear memory intact), inline SPIR-V shaders, disk-watched `.spv` shaders, and native `--emit=sharedlib` `.so` render passes without restarting the engine.

## Dual-Target Behavior Mod Example

The exact same Tess module compiles to both a capability-isolated Wasm32 mod and direct native host code. State handles are bound explicitly through `Ev/onWith` and passed into each typed event handler:

```tess noplay
Ecs = /grout/ecs
Ev = /mosaic/events

private g_handles : SandboxHandles = shared undefined

public armorDamage : Ev/StatefulHandlerFn Armor BeforeApplyDamage SandboxHandles = fun _ent, armor, ev, h.
    ev.amount <- if ev.amount > armor.defense. ev.amount - armor.defense else 0
    when armor.thorns > 0, ev.attacker_raw != 0.
        attacker = Ecs/EntityId ev.attacker_raw
        when Ecs/sdkRead attacker h.hp_c is val ahp.
            _ = Ecs/sdkWrite attacker h.hp_c Health{ .hp = ahp.hp - armor.thorns, .max_hp = ahp.max_hp }
    .continue

public mod_wire = fun () -> () with [Ecs/GroutEcs, Ecs/GroutEvents, /mem/ReadWrite 'Shared, /ctrl/Err].
    Ev/resetHandlers ()
    g_handles <- registerHandles ()
    Ev/onWith g_handles.armor_c g_handles.dmg_ev Ev/priority_early @g_handles armorDamage

public grout_dispatch_event = Ev/dispatch
```

## Explore the Documentation

| Section | Focus |
|---|---|
| **[Developer Guide](./guide/)** | Prerequisites, `tess build` steps, package manifest setup, minimal host loop, and five-axis hot-reload walkthrough. |
| **[Architecture & Allocator](./architecture/)** | `Client` two-phase startup and teardown, Vulkan 1.3 requirements, TLSF `VulkanAllocator`, and shared `'Ecs` memory. |
| **[Bindless Renderer & Shaders](./renderer/)** | Single descriptor set, BDA ring buffers, barrier deduplication, inline SPIR-V `HotPipeline`, `/grout/gfx`, `Renderer2D`, and `.so` passes. |
| **[Plugins & Events](./plugins/)** | `PluginHost`, policy presets, `"mosaic.render"` ABI, synchronous/global/queued `/mosaic/events`, and built-in `EngineEvents`. |
| **[API Reference](./api/)** | Generated item-by-item API documentation for all 9 public Mosaic subsystems (`tess doc`). |
