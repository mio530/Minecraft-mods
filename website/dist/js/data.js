/* ===== RyzeSMP site data (language-neutral). Texts live in src/i18n/<lang>.json ===== */
const DISCORD_INVITE = "XtWcbjguGM";   // only the code after discord.gg/
const SERVER_IP = "ryzesmp.org";

/* n = card id (also key in i18n js.cards), h = colour, rit = ritual seconds, rec = 3x3 recipe (row by row) */
const CARDS = [
  {n:"Zeus", h:"#F2C94C", rit:300, rec:"bolt_armor_trim_smithing_template,lightning_rod,bolt_armor_trim_smithing_template,creeper_head,end_crystal,creeper_head,bolt_armor_trim_smithing_template,lightning_rod,bolt_armor_trim_smithing_template"},
  {n:"Poseidon", h:"#3FC1E0", rit:300, rec:"nautilus_shell,tide_armor_trim_smithing_template,nautilus_shell,trident,conduit,trident,nautilus_shell,tide_armor_trim_smithing_template,nautilus_shell"},
  {n:"Hades", h:"#9B6CFF", rit:500, rec:"wither_skeleton_skull,wither_rose,wither_skeleton_skull,rib_armor_trim_smithing_template,skeleton_skull,rib_armor_trim_smithing_template,wither_skeleton_skull,wither_rose,wither_skeleton_skull"},
  {n:"Ares", h:"#E5484D", rit:500, rec:"heavy_core,enchanted_golden_apple,heavy_core,music_disc_creator_music_box,nether_star,music_disc_creator_music_box,heavy_core,enchanted_golden_apple,heavy_core"},
  {n:"Gojo", h:"#7DD3FC", rit:600, rec:"dragon_breath,nether_star,dragon_breath,dragon_head,dragon_egg,dragon_head,dragon_breath,nether_star,dragon_breath"},
  {n:"Warden", h:"#14B8A6", rit:400, rec:"sculk_shrieker,echo_shard,sculk_shrieker,silence_armor_trim_smithing_template,beacon,silence_armor_trim_smithing_template,sculk_shrieker,echo_shard,sculk_shrieker"},
  {n:"Wither", h:"#A1A1B5", rit:400, rec:"wither_skeleton_skull,skull_pottery_sherd,wither_skeleton_skull,wither_rose,skull_banner_pattern,wither_rose,wither_skeleton_skull,skull_pottery_sherd,wither_skeleton_skull"},
  {n:"Chronos", h:"#D4A373", rit:300, rec:"cobweb,totem_of_undying,cobweb,clock,heavy_core,clock,blue_ice,totem_of_undying,blue_ice"},
  {n:"Hermes", h:"#A3E635", rit:300, rec:"wind_charge,rabbit_foot,wind_charge,flow_armor_trim_smithing_template,diamond_boots,flow_armor_trim_smithing_template,wind_charge,rabbit_foot,wind_charge"},
  {n:"Health", h:"#FB7185", rit:200, rec:"magma_cream,totem_of_undying,magma_cream,enchanted_golden_apple,cake,enchanted_golden_apple,magma_cream,totem_of_undying,magma_cream"},
  {n:"Gravity", h:"#6366F1", rit:300, rec:"pearlescent_froglight,crying_obsidian,pearlescent_froglight,ender_eye,end_crystal,ender_eye,pearlescent_froglight,crying_obsidian,pearlescent_froglight"},
  {n:"Time", h:"#F59E0B", rit:300, rec:"clock,amethyst_shard,clock,ender_eye,nether_star,ender_eye,clock,amethyst_shard,clock"},
  {n:"Glitch", h:"#E879F9", rit:400, rec:"lodestone,ender_eye,lodestone,eye_armor_trim_smithing_template,recovery_compass,eye_armor_trim_smithing_template,lodestone,ender_eye,lodestone"},
  {n:"Haste", h:"#22D3EE", rit:300, rec:"diamond_block,deepslate_emerald_ore,diamond_block,gold_block,beacon,gold_block,diamond_block,diamond_pickaxe,diamond_block"}
];

/* t = key in i18n js.ranks, c = name tag colour */
const RANKS = [
  {t:"Owner", c:"#FFAA00"}, {t:"Admin", c:"#FF5555"}, {t:"Mod", c:"#5555FF"}, {t:"Helper", c:"#55FF55"},
  {t:"Jr. Helper", c:"#55FFFF"}, {t:"MVP", c:"#FFD966"}, {t:"Media", c:"#FF77C8"}, {t:"Player", c:"#AAAAAA"}
];

/* Staff: synced from Discord via staff.json (after consent). This list is shown until then. */
const ROLE_ORDER = ["Owner","Co-Owner","Admin","Moderator","Developer","Helper","Jr. Helper","Team"];
const ROLE_COLOR = {"Owner":"#FF3030","Co-Owner":"#3D63DD","Admin":"#FF5555","Moderator":"#5BB8FF","Developer":"#55FFFF","Helper":"#55FF55","Team":"#C9A2FF","Jr. Helper":"#8FD8FF"};
// Discord name -> Minecraft name (for the skin). Add new staff here.
const MC_NAMES = {"exomightdie":"exo6us","exo6uss":"exo6us","mio":"MeaningOro","mio04382":"MeaningOro","meow":"meow_x2","cooper3979":"COOPER3979","999":"ItzRealSchere","chiamomox":"ItzRealSchere","fakebooster007":"FakeBooster007","fakebooster007.":"FakeBooster007","ratonthehighways":"meow_x2","ratonthehighway":"meow_x2","meow037755":"meow_x2","_xxlmeister":"XXLmeister"};
const STAFF_FALLBACK = [
  {name:"Mio", username:"mio04382", roles:["Owner"]},
  {name:"Cooper3979", username:"cooper3979", roles:["Co-Owner"]},
  {name:"999", username:"chiamomox", roles:["Moderator"]},
  {name:"FakeBooster007", username:"fakebooster007.", roles:["Moderator"]},
  {name:"meow", username:"meow037755", roles:["Helper"]},
  {name:"XXLmeister", username:"_xxlmeister", roles:["Jr. Helper"]},
  {name:"Akari Watanbe and yuri good boy",username:"mommyonsteroids", roles:["Jr. Helper"]}
];
