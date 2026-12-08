# Card integration checklist (website)

Source of truth: `RyzeCardLore.java` in Cards **v1.6.4-merge** (built 2026-12-01, SHA `76f1b3ff…`, **not live**; live is v1.4.1).
Text = exact English `c(...)` lore strings (no rewording). German = faithful translation.

| Card | Status | Source |
|---|---|---|
| Zeus | ✅ updated (passive, God Storm, Zeus's Fireball) | Lore read v1.6.0 + God Storm edit v1.6.2/1.6.3 |
| Poseidon | ✅ updated (Trident Rush, Tidal Wave; passive "Permanent Dolphin's Grace.") | Lore edit v1.6.0 |
| Glitch | ✅ updated (Unstable Reality, Glitch Dash, System Crash) | Lore edit v1.5.x |
| Chronos | ✅ updated (Temporal Rewind, Time Lock) | Lore edit v1.6.1 |
| Warden | ✅ updated (Sonic Boom "armour (3 hearts)") | Lore edit v1.6.4 |
| Hades | ✅ unchanged, matches lore read (v1.6.0) | RyzeCardLore line 266 |
| Ares, Gojo, Hermes, Health, Gravity, Time, Haste | ✅ unchanged (no lore edits found after v1.4.1) | live-site text = v1.4.1 lore |
| Wither | ⚠️ FLAG: code changed 16→10 health points (5 hearts) in v1.4.6, but no lore edit found. Site still shows exact lore "Permanent +13 hearts." | needs the current `c("wither", …)` line |
| Ares | ⚠️ FLAG (audit): lore says "extra damage and resistance", code gives Speed | open audit item |
| Gravity | ⚠️ FLAG (audit): lore says "Slows enemies", code pulls down | open audit item |
| Slot-3 "Placeholder" | ⚠️ not added: inert, no name/recipe yet | — |

Other flags:
- Work by the other Claude account after 2026-12-01 evening is not visible here.
- HUD short names (RyzeHud.NAMES) differ slightly from lore names (e.g. "Fireball", "Rewind", "Crash"); the site uses the lore names.
- Cooldowns are not shown: they come from the server `config.yml` and are not confirmed for live.
