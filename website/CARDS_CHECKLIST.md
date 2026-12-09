# Card integration checklist (website)

Source of truth: `eu/ryzesmp/lore/RyzeCardLore.class` read directly from **Cards.jar v1.6.11-merge**
(built 2026-12-06, SHA-256 `a9d7a17b…f43d3`, running on the "Ryze testing" server; **not live**).
EN = the exact lore strings from the jar (checked automatically: all cards are identical).
**Gojo was removed from the website on 2026-12-09 at the owner's request (13 cards). It is still in the plugin jar.**
DE = faithful translation (numbers, durations and conditions kept).

| Card | Website status | Changes vs. the old site text (v1.4.1) |
|---|---|---|
| Zeus | ✅ | Passive, God Storm (10s, 0.25 heart, max 1 bolt / 0.5s), Zeus's Fireball (flat 1.5 hearts) |
| Poseidon | ✅ | Trident Rush, Tidal Wave, passive text |
| Hades | ✅ | Fully reworked: Lord of the Dead, Dread Presence, Soul Chains, Reap |
| Ares | ✅ | unchanged |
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
- Slot-3 card "Placeholder" is being dropped (to be replaced later by a Dragon Egg card upgrade). It was never on the site. In the plugin it still has to be removed in the source.
- Ares and Gravity were checked against the v1.6.11 bytecode, and the lore matches. Bloodrage gives Strength II + Resistance I for 6s. The Gravity passive gives Slowness I (3s) to enemies within 6 blocks every 2s.
- Cooldowns, rarities and categories are not shown: the plugin has no rarities or categories, and cooldowns come from the server config.
- The site describes v1.6.11. Live still runs an older version until you deploy it.
