# ∵ Mosaic

**A pure-Tess bindless Vulkan 1.3 + Wasmtime + ECS 2D/3D engine with zero C++ dependencies and 5-axis live hot reload.**

Built at Layer 3 of the [Tess](https://tess-lang.dev) ecosystem on top of the freestanding `base/` library and portable Layer 2 [`grout/`](https://tess-lang.dev/docs/grout/) App Kit.

<div class="hero-actions">
<a class="btn-primary" href="./guide/">Get Started</a>
<a class="btn-secondary" href="./architecture/">Architecture &amp; Allocator</a>
<a class="btn-secondary" href="./plugins/">Plugins &amp; Events</a>
<a class="btn-secondary" href="./api/">API Reference</a>
</div>

---

## Key Capabilities

- **Pure-Tess Vulkan 1.3 Sub-Allocator** — O(1) Two-Level Segregated Fit (`TlsfAllocator` + `VulkanAllocator`) with separate linear/optimal pools for `bufferImageGranularity`, BDA flag chaining, persistent host mapping, and dedicated large-block fallback—**zero C++ / VMA / `libstdc++`**.
- **Bindless Vulkan 1.3 Renderer** — Single global descriptor set (`UPDATE_AFTER_BIND`), 64-bit Buffer Device Address (`DevicePtr T` / `DeviceBuf T`), dynamic rendering, compile-time reflection-checked inline `shader [/attr/target .spirv64].` pipelines (`HotPipeline PC`), `/grout/gfx` backend, and single-draw-call instanced `Renderer2D`.
- **Unified Host & Guest Event System** — Identical Tess source compiles natively and to sandboxed Wasm32 across synchronous hierarchical entity cascades (`Ev/onWith`, `Ev/fireDown2`), world-level global handlers (`Ev/onGlobal`, `Ev/fireGlobal`), double-buffered cursor-tracked queued channels (`Ev/send`, `Ev/EventReader`), and automatic `EngineEvents` (`FrameBeginEvent`, `WindowResizeEvent`, `KeyEvent`, `ModReloadedEvent`, `AssetReloadedEvent`).
- **5-Axis Live Hot Reload** — Edit and save declarative `.asset.tess` / `.tesspack` bundles, sandboxed Wasm32 mods (with `'Ecs` linear memory intact), inline SPIR-V shaders, disk-watched `.spv` shaders, and native `--emit=sharedlib` `.so` render passes without restarting.

---

## Dual-Target Behavior Mod Example

The exact same Tess module compiles to both a capability-isolated Wasm32 mod and zero-overhead native host code—no manual bindings, no `shared` raw-ID hacks:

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

---

## Explore the Documentation

| Section | Focus |
|---|---|
| **[Developer Guide](./guide/)** | Prerequisites, `tess build` steps, package manifest setup, minimal host loop, and 5-axis hot-reload walkthrough. |
| **[Architecture & Allocator](./architecture/)** | `Client` two-phase startup/teardown, Vulkan 1.3 requirements, pure-Tess TLSF `VulkanAllocator`, and shared `'Ecs` memory. |
| **[Bindless Renderer & Shaders](./renderer/)** | Single descriptor set, BDA ring buffers, barrier deduplication, inline SPIR-V `HotPipeline`, `/grout/gfx`, `Renderer2D`, and `.so` passes. |
| **[Plugins & Events](./plugins/)** | `PluginHost`, policy presets, `"mosaic.render"` ABI, synchronous/global/queued `/mosaic/events`, and built-in `EngineEvents`. |
| **[API Reference](./api/)** | Generated item-by-item API documentation for all 9 public Mosaic subsystems (`tess doc`). |
