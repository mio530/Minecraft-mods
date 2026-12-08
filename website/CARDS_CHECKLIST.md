# Card integration checklist (website)

Source of truth: `eu/ryzesmp/lore/RyzeCardLore.class` read directly from **Cards.jar v1.6.11-merge**
(built 2026-12-06, SHA-256 `a9d7a17b…f43d3`, running on the "Ryze testing" server; **not live**).
EN = the exact lore strings from the jar (checked automatically: all 14 cards are identical).
DE = faithful translation (numbers, durations and conditions kept).

| Card | Website status | Changes vs. the old site text (v1.4.1) |
|---|---|---|
| Zeus | ✅ | Passive, God Storm (10s, 0.25 heart, max 1 bolt / 0.5s), Zeus's Fireball (flat 1.5 hearts) |
| Poseidon | ✅ | Trident Rush, Tidal Wave, passive text |
| Hades | ✅ | Fully reworked: Lord of the Dead, Dread Presence, Soul Chains, Reap |
| Ares | ✅ | unchanged |
| Gojo | ✅ | unchanged |
| Warden | ✅ | Sonic Boom "(3 hearts)" |
| Wither | ✅ | Passive "Permanent +5 hearts." |
| Chronos | ✅ | Temporal Rewind, Time Lock |
| Hermes | ✅ | Passive (no fall damage), Swift Dash, Godspeed 5s |
| Health | ✅ | unchanged |
| Gravity | ✅ | unchanged |
| Time | ✅ | Time Slow (6s, 5-block sphere), Time Stop (2s, players only) |
| Glitch | ✅ | Fully reworked; Glitch Dash "up to 12 blocks (stops in front of walls)" |
| Haste | ✅ | unchanged |

Flags:
- ⚠️ **Slot-3 card** (item name still "Placeholder", title "Arcane Amplifier", passive "Empowered Gear") is **not on the site**: it has no final name, no artwork and no recipe on the site.
- ⚠️ Ares (lore: resistance, code: Speed) and Gravity (lore: slows, code: pulls down) are open audit items. The site shows the lore exactly as it is in the jar.
- Cooldowns, rarities and categories are not shown: the plugin has no rarities or categories, and cooldowns come from the server config.
- The site describes v1.6.11. Live still runs an older version until you deploy it.
