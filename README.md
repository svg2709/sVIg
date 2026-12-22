# sVIg

Tailored fork of **larp-more-better (`v0.8.1`)** customized for **Lenovo Legion Y540-15IRH** running **KernelOS 11 23H2** (`WIN32_NT 10.0.22631.7219`).

## Target Hardware Profile
- **Laptop:** Lenovo Legion Y540-15IRH (`81SX`)
- **CPU:** Intel Core i5-9300H (4C/8T) @ 4.10 GHz (`-144 mV` undervolt)
- **GPU:** NVIDIA GeForce GTX 1660 Ti Mobile (5.83 GiB usable / 6 GB GDDR6, Turing TU116 — no Tensor or RT Cores)
- **RAM / Swap:** 15.88 GiB DDR4 / 9.00 GiB swap (advisory: expand pagefile to System Managed or ~32 GiB on SSD)
- **Display:** R27qe Gen2 · 2560×1440 27" · 200 Hz HDR
- **Input:** Keyboard & mouse primary (all DualSense-only features disabled by default)

## What's Included in This Repo
1. **Full Native Rust Workspace** (`Cargo.toml`, `apps/`, `crates/`, `launcher/`)
   - Launcher rebranded to **`sVIg`** (`launcher/apps/larp-launcher/src/`).
   - Default `lmb.toml` (`game_dir = 'D:\Games\GTA VI'`) and `presets/legion_y540_*.toml` (`1080p Fidelity`, `1440p Crisp HDR`, `1080p Max Smooth`) using `series-s`, FSR Upscaling + FSR 2x Frame Generation + Reflex Boost, HDR10 (`renodx`), full textures, Turing VRS, 16x AF, CAS sharpening, Ultimate Edition, Vice City Pack, full shader prewarm, and RTX-only features turned off.
2. **Automated GitHub Releases** (`.github/workflows/svig-release.yml`)
   - Runs on `windows-latest` on every push to `main` (or manually via `workflow_dispatch`).
   - Compiles **strictly from this repository** (no external cloning) with Rust `1.98.1` and `RUSTFLAGS="-C target-cpu=x86-64-v3 -A dead_code"`.
   - Auto-bumps the version to `0.8.3-svig.<run_number>`, generates `bin/version.json`, `BUILD.txt`, and `SHA256SUMS.txt`, and publishes a GitHub Release with `sVIg-0.8.3-svig.<N>-win-x64-y540.zip` and `SHA256SUMS.txt`.
3. **Interactive Web Preview** (`src/`, port `3000`)
   - Live browser preview matching `sVIg`'s pink-accented Dusk dark theme with the 3-mode quick switcher, on-the-go FSR scale switcher, 4-scenario VRAM/RAM/CPU/FPS simulator, `-144 mV` undervolt reminder, KernelOS 11 23H2 / 9 GiB swap / TU116 advisories, VISE Mod Manager, 55-entry Achievements catalog, and `lmb.toml` / `env.ini` / `.cmd` exporter.

## Local Preview (Web Companion)
```bash
npm install
npm run dev      # http://0.0.0.0:3000
npm run lint     # tsc --noEmit
npm run build    # vite build
```

## Building Native Windows Binaries
Push to `main` (or trigger **Actions → sVIg Release → Run workflow**) on GitHub. Download the latest `sVIg-0.8.3-svig.<N>-win-x64-y540.zip` (and optional `SHA256SUMS.txt`) from the **Releases** tab, extract it, and run `sVIg.exe`.

## License
Licensed under **GPL-3.0-or-later** — see [LICENSE](LICENSE).
