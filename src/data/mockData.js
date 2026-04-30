// ─────────────────────────────────────────────────────────────────────────────
// ICAD Prototype — All mock data (no backend required)
// Heat load calculations use Indian tropical climate constants
// ─────────────────────────────────────────────────────────────────────────────

export const CALC_CONSTANTS = {
  U_WALL: 2.5,            // W/(m²·K) — composite brick wall
  U_GLASS: 6.5,           // W/(m²·K) — single-glazed aluminium frame
  H: 3.5,                 // m — ceiling height
  DT: 14,                 // °C — outdoor 40°C, indoor 26°C
  Q_SOLAR_ROOF: 50,       // W/m² — roof solar gain (tropical flat roof)
  Q_PERSON: 120,          // W — sensible + latent heat per person
  TR_FACTOR: 3517,        // W per Ton of Refrigeration
  CFM_PER_TR: 400,        // CFM per TR (standard supply air)
};

// ─── Mock User ────────────────────────────────────────────────────────────────
export const DEMO_USER = {
  id: "demo-user-001",
  name: "Arjun Mehta",
  email: "arjun.mehta@icad.in",
  role: "Senior HVAC Engineer",
  company: "IcebergTech Solutions",
};

export const DEMO_CREDENTIALS = {
  email: "demo@icad.in",
  password: "demo123",
};

// ─── DXF Layers ───────────────────────────────────────────────────────────────
export const MOCK_LAYERS = {
  total_layers: 8,
  suggestion_method: "AI keyword analysis",
  suggested_wall_layers: ["A-WALL", "A-COLS"],
  suggested_glass_layers: ["A-GLAZ"],
  suggested_furn_layers: ["A-DOOR", "A-FURN"],
  entity_counts: {
    "A-WALL":  284,
    "A-GLAZ":   48,
    "A-DOOR":   32,
    "A-FURN":  156,
    "A-COLS":   18,
    "A-ANNO":   64,
    "A-DIMS":   22,
    "A-GRID":   16,
  },
  layer_descriptions: {
    "A-WALL":  "Structural & partition walls",
    "A-GLAZ":  "Glazing — windows & curtain walls",
    "A-DOOR":  "Doors & door swings",
    "A-FURN":  "Furniture & fixtures",
    "A-COLS":  "Structural columns",
    "A-ANNO":  "Annotations & room labels",
    "A-DIMS":  "Dimension strings",
    "A-GRID":  "Structural grid lines",
  },
};

// ─── Floor Plan Room Layout (SVG pixel coordinates, 750×430 viewport) ─────────
// Scale ≈ 28 px/m  |  Floor plate: 26.8m × 15.4m
export const FLOOR_PLAN_ROOMS = [
  { id: "room-1",  x: 0,   y: 0,   w: 180, h: 148 },
  { id: "room-2",  x: 180, y: 0,   w: 240, h: 148 },
  { id: "room-3",  x: 420, y: 0,   w: 165, h: 148 },
  { id: "room-4",  x: 585, y: 0,   w: 165, h: 148 },
  { id: "room-5",  x: 0,   y: 148, w: 95,  h: 115 },
  { id: "room-6",  x: 95,  y: 148, w: 140, h: 115 },
  { id: "room-7",  x: 235, y: 148, w: 255, h: 195 },
  { id: "room-8",  x: 490, y: 148, w: 260, h: 195 },
  { id: "room-9",  x: 0,   y: 263, w: 235, h: 80  },
  { id: "room-10", x: 0,   y: 343, w: 750, h: 87  },
];

// ─── Room Data (all 10 rooms, fully calculated) ────────────────────────────────
// Heat load formula (Indian tropical conditions):
//   Q_wall   = U_WALL × (1-glass_frac) × perim × H × DT
//   Q_glass  = U_GLASS × glass_frac × perim × H × DT
//   Q_roof   = Q_SOLAR_ROOF × area_m2
//   Q_equip  = equip_wm2 × area_m2
//   Q_light  = 12 W/m² × area_m2
//   Q_people = occupancy × Q_PERSON
//   TR = Q_total / TR_FACTOR  |  CFM = TR × CFM_PER_TR
export const MOCK_ROOMS = [
  {
    id: "room-1",
    name: "Reception Hall",
    room_type: "wall",
    area_sqft: 285,
    area_m2: 26.5,
    perimeter_m: 20.8,
    glass_frac: 0.18,
    occupancy: 12,
    equip_wm2: 20,
    q_wall_w: 2089,
    q_glass_w: 1192,
    q_roof_w: 1325,
    q_equipment_w: 530,
    q_lighting_w: 318,
    q_people_w: 1440,
    q_total_w: 6894,
    tr: 1.960,
    cfm: 784,
    is_included: true,
    is_room: true,
    note: "",
  },
  {
    id: "room-2",
    name: "Board Room",
    room_type: "wall",
    area_sqft: 425,
    area_m2: 39.5,
    perimeter_m: 26.0,
    glass_frac: 0.25,
    occupancy: 20,
    equip_wm2: 25,
    q_wall_w: 2389,
    q_glass_w: 2073,
    q_roof_w: 1975,
    q_equipment_w: 988,
    q_lighting_w: 474,
    q_people_w: 2400,
    q_total_w: 10299,
    tr: 2.928,
    cfm: 1171,
    is_included: true,
    is_room: true,
    note: "",
  },
  {
    id: "room-3",
    name: "Meeting Room",
    room_type: "wall",
    area_sqft: 245,
    area_m2: 22.8,
    perimeter_m: 19.4,
    glass_frac: 0.22,
    occupancy: 12,
    equip_wm2: 20,
    q_wall_w: 1851,
    q_glass_w: 1352,
    q_roof_w: 1140,
    q_equipment_w: 456,
    q_lighting_w: 274,
    q_people_w: 1440,
    q_total_w: 6513,
    tr: 1.851,
    cfm: 740,
    is_included: true,
    is_room: true,
    note: "",
  },
  {
    id: "room-4",
    name: "Director's Cabin",
    room_type: "glass",
    area_sqft: 195,
    area_m2: 18.1,
    perimeter_m: 17.4,
    glass_frac: 0.30,
    occupancy: 3,
    equip_wm2: 25,
    q_wall_w: 1491,
    q_glass_w: 1663,
    q_roof_w: 905,
    q_equipment_w: 452,
    q_lighting_w: 217,
    q_people_w: 360,
    q_total_w: 5088,
    tr: 1.447,
    cfm: 579,
    is_included: true,
    is_room: true,
    note: "High glass fraction — executive corner office",
  },
  {
    id: "room-5",
    name: "Server Room",
    room_type: "wall",
    area_sqft: 125,
    area_m2: 11.6,
    perimeter_m: 13.6,
    glass_frac: 0.00,
    occupancy: 1,
    equip_wm2: 500,
    q_wall_w: 1666,
    q_glass_w: 0,
    q_roof_w: 580,
    q_equipment_w: 5800,
    q_lighting_w: 139,
    q_people_w: 120,
    q_total_w: 8305,
    tr: 2.362,
    cfm: 945,
    is_included: true,
    is_room: true,
    note: "Critical: server IT load dominates — thumb rule severely underestimates",
  },
  {
    id: "room-6",
    name: "Pantry",
    room_type: "wall",
    area_sqft: 165,
    area_m2: 15.3,
    perimeter_m: 16.2,
    glass_frac: 0.05,
    occupancy: 6,
    equip_wm2: 80,
    q_wall_w: 1887,
    q_glass_w: 258,
    q_roof_w: 765,
    q_equipment_w: 1224,
    q_lighting_w: 184,
    q_people_w: 720,
    q_total_w: 5038,
    tr: 1.432,
    cfm: 573,
    is_included: true,
    is_room: true,
    note: "Kitchen equipment load higher than office average",
  },
  {
    id: "room-7",
    name: "Conference Room",
    room_type: "wall",
    area_sqft: 350,
    area_m2: 32.5,
    perimeter_m: 23.4,
    glass_frac: 0.15,
    occupancy: 16,
    equip_wm2: 20,
    q_wall_w: 2441,
    q_glass_w: 1119,
    q_roof_w: 1625,
    q_equipment_w: 650,
    q_lighting_w: 390,
    q_people_w: 1920,
    q_total_w: 8145,
    tr: 2.316,
    cfm: 927,
    is_included: true,
    is_room: true,
    note: "",
  },
  {
    id: "room-8",
    name: "Open Office A",
    room_type: "wall",
    area_sqft: 820,
    area_m2: 76.2,
    perimeter_m: 38.2,
    glass_frac: 0.20,
    occupancy: 35,
    equip_wm2: 32,
    q_wall_w: 3744,
    q_glass_w: 2431,
    q_roof_w: 3810,
    q_equipment_w: 2438,
    q_lighting_w: 914,
    q_people_w: 4200,
    q_total_w: 17537,
    tr: 4.988,
    cfm: 1995,
    is_included: true,
    is_room: true,
    note: "Dense workstation layout — high occupancy load",
  },
  {
    id: "room-9",
    name: "Corridor",
    room_type: "wall",
    area_sqft: 210,
    area_m2: 19.5,
    perimeter_m: 19.8,
    glass_frac: 0.08,
    occupancy: 5,
    equip_wm2: 5,
    q_wall_w: 2237,
    q_glass_w: 504,
    q_roof_w: 975,
    q_equipment_w: 97,
    q_lighting_w: 234,
    q_people_w: 600,
    q_total_w: 4647,
    tr: 1.321,
    cfm: 528,
    is_included: true,
    is_room: true,
    note: "Low equipment density — mostly transit space",
  },
  {
    id: "room-10",
    name: "Open Office B",
    room_type: "wall",
    area_sqft: 680,
    area_m2: 63.2,
    perimeter_m: 32.8,
    glass_frac: 0.20,
    occupancy: 28,
    equip_wm2: 32,
    q_wall_w: 3214,
    q_glass_w: 2088,
    q_roof_w: 3160,
    q_equipment_w: 2022,
    q_lighting_w: 758,
    q_people_w: 3360,
    q_total_w: 14602,
    tr: 4.152,
    cfm: 1661,
    is_included: true,
    is_room: true,
    note: "",
  },
];

// ─── Project Totals ────────────────────────────────────────────────────────────
export const PROJECT_TOTALS = {
  total_sqft: 3500,
  total_m2: 325.2,
  total_rooms: 10,
  included_rooms: 10,
  calc_total_tr: 24.757,
  calc_total_cfm: 9903,
};

// ─── Duct Schedule ─────────────────────────────────────────────────────────────
// Duct sizing @ 600 FPM supply velocity (standard commercial)
export const DUCT_SCHEDULE = [
  { roomId: "room-1",  cfm: 784,  ductSize: "12\"×8\"",  diffusers: 2 },
  { roomId: "room-2",  cfm: 1171, ductSize: "16\"×10\"", diffusers: 3 },
  { roomId: "room-3",  cfm: 740,  ductSize: "12\"×8\"",  diffusers: 2 },
  { roomId: "room-4",  cfm: 579,  ductSize: "10\"×8\"",  diffusers: 1 },
  { roomId: "room-5",  cfm: 945,  ductSize: "12\"×10\"", diffusers: 2 },
  { roomId: "room-6",  cfm: 573,  ductSize: "10\"×8\"",  diffusers: 2 },
  { roomId: "room-7",  cfm: 927,  ductSize: "14\"×10\"", diffusers: 3 },
  { roomId: "room-8",  cfm: 1995, ductSize: "24\"×14\"", diffusers: 5 },
  { roomId: "room-9",  cfm: 528,  ductSize: "12\"×8\"",  diffusers: 1 },
  { roomId: "room-10", cfm: 1661, ductSize: "20\"×12\"", diffusers: 4 },
];

// ─── Helper: build a room object from components ──────────────────────────────
function mkRoom(id, name, type, sqft, occ, gf, qw, qg, qr, qe, ql, qp, note = "") {
  const q_total_w = qw + qg + qr + qe + ql + qp;
  const tr = Math.round(q_total_w / 3517 * 1000) / 1000;
  return {
    id, name, room_type: type,
    area_sqft: sqft, area_m2: Math.round(sqft / 10.764 * 10) / 10,
    occupancy: occ, glass_frac: gf,
    q_wall_w: qw, q_glass_w: qg, q_roof_w: qr,
    q_equipment_w: qe, q_lighting_w: ql, q_people_w: qp,
    q_total_w, tr, cfm: Math.round(tr * 400),
    is_included: true, is_room: true, note,
  };
}
function sumRooms(rooms) {
  const inc = rooms.filter(r => r.is_included);
  const tr = inc.reduce((s, r) => s + r.tr, 0);
  const cfm = inc.reduce((s, r) => s + r.cfm, 0);
  const sqft = inc.reduce((s, r) => s + r.area_sqft, 0);
  return {
    total_sqft: sqft, total_m2: Math.round(sqft / 10.764 * 10) / 10,
    total_rooms: inc.length, included_rooms: inc.length,
    calc_total_tr: Math.round(tr * 1000) / 1000,
    calc_total_cfm: cfm,
  };
}

// ─── P2: Hyderabad Tech Park ──────────────────────────────────────────────────
const ROOMS_P2 = [
  mkRoom("p2-r1","Manager Cabin","glass",210,3,0.30,1491,1663,975,630,240,360,"Corner cabin — east-facing glass"),
  mkRoom("p2-r2","Dev Bay A","wall",680,24,0.15,3686,1689,3160,2380,816,2880,"Dense workstation cluster, dual monitors"),
  mkRoom("p2-r3","Dev Bay B","wall",620,22,0.15,3415,1565,2880,2170,744,2640,""),
  mkRoom("p2-r4","QA Testing Lab","wall",305,10,0.08,2730,599,1418,1372,366,1200,"Test rigs and rack-mounted instruments"),
  mkRoom("p2-r5","Meeting Room","wall",235,10,0.22,1650,1092,1092,470,282,1200,""),
  mkRoom("p2-r6","Server Room","wall",150,1,0.00,1836,0,697,8400,180,120,"High-density server racks — IT load dominates"),
  mkRoom("p2-r7","Reception Lobby","wall",115,5,0.18,1072,539,534,173,138,600,""),
  mkRoom("p2-r8","Pantry / Breakout","wall",120,6,0.05,1398,195,558,960,144,720,"Kitchen appliances boost load"),
];

// ─── P3: Chennai Mall Food Court ─────────────────────────────────────────────
const ROOMS_P3 = [
  mkRoom("p3-r1","Main Dining Zone","wall",1380,90,0.25,4752,5940,6429,4140,1656,10800,"High occupancy — peak lunch crowd"),
  mkRoom("p3-r2","Fast Food Stall A","wall",355,15,0.10,2068,595,1651,3195,426,1800,"Commercial griddle and fryer"),
  mkRoom("p3-r3","Fast Food Stall B","wall",355,15,0.10,2068,595,1651,3195,426,1800,""),
  mkRoom("p3-r4","Fast Food Stall C","wall",320,12,0.10,1869,537,1488,2880,384,1440,""),
  mkRoom("p3-r5","Commercial Kitchen A","wall",460,8,0.05,2886,378,2140,5520,552,960,"3-phase cooking equipment, exhaust hoods"),
  mkRoom("p3-r6","Commercial Kitchen B","wall",415,7,0.05,2603,341,1930,4980,498,840,"Tandoor section — very high latent load"),
  mkRoom("p3-r7","Food Prep / Cold Storage","wall",265,5,0.00,2240,0,1233,1590,318,600,"Refrigeration compressors add load"),
  mkRoom("p3-r8","Admin Office","wall",195,8,0.20,1491,994,907,487,234,960,""),
  mkRoom("p3-r9","Entry Atrium","glass",505,30,0.38,2190,4385,2349,1515,606,3600,"Curtain wall facade — high solar gain"),
  mkRoom("p3-r10","Restrooms Block","wall",330,25,0.03,2469,198,1535,594,396,3000,""),
  mkRoom("p3-r11","Seating Terrace","wall",350,20,0.18,1756,1100,1628,1050,420,2400,"Semi-outdoor, screened"),
];

// ─── P4: Delhi Hospital OPD ──────────────────────────────────────────────────
const ROOMS_P4 = [
  mkRoom("p4-r1","Patient Waiting Hall","wall",820,80,0.20,4146,2694,3813,2460,984,9600,"High body heat load — peak 80 patients"),
  mkRoom("p4-r2","Consultation Room 1","wall",160,4,0.15,1313,598,744,480,192,480,""),
  mkRoom("p4-r3","Consultation Room 2","wall",160,4,0.15,1313,598,744,480,192,480,""),
  mkRoom("p4-r4","Consultation Room 3","wall",160,4,0.10,1407,480,744,480,192,480,""),
  mkRoom("p4-r5","Minor OT / Procedure Room","wall",245,6,0.00,2315,0,1140,2940,294,720,"Surgical lights and sterile air requirement"),
  mkRoom("p4-r6","X-Ray Room","wall",190,3,0.00,2009,0,884,1900,228,360,"X-ray equipment and shielded walls"),
  mkRoom("p4-r7","Pathology Lab","wall",280,6,0.08,2597,528,1302,2240,336,720,"Centrifuges, incubators, PCR machines"),
  mkRoom("p4-r8","Pharmacy","wall",210,5,0.10,1852,535,977,840,252,600,"Refrigerated medicine storage"),
  mkRoom("p4-r9","Nurses Station","wall",175,8,0.12,1491,502,814,525,210,960,"24/7 operations"),
  mkRoom("p4-r10","Admin Corridor","wall",440,15,0.05,3285,410,2046,528,528,1800,""),
];

// ─── P5: Pune IT Campus ──────────────────────────────────────────────────────
const ROOMS_P5 = [
  mkRoom("p5-r1","Open Workspace A","wall",780,32,0.18,3947,2080,3627,2496,936,3840,"Large open floor — agile teams"),
  mkRoom("p5-r2","Open Workspace B","wall",650,28,0.18,3415,1803,3022,2080,780,3360,""),
  mkRoom("p5-r3","Collaboration Pod","wall",295,14,0.25,1786,1489,1372,885,354,1680,"Glass-walled breakout space"),
  mkRoom("p5-r4","Server Closet","wall",110,1,0.00,1407,0,511,6600,132,120,"2-rack server closet per floor"),
  mkRoom("p5-r5","Manager Bay","glass",185,3,0.30,1136,1294,860,555,222,360,"Full-height glazed cabin"),
  mkRoom("p5-r6","Cafeteria","wall",480,35,0.12,2886,901,2233,1920,576,4200,"Commercial kitchen and dining"),
  mkRoom("p5-r7","Meeting Room A","wall",220,10,0.22,1583,1049,1023,440,264,1200,""),
  mkRoom("p5-r8","Meeting Room B","wall",185,8,0.20,1491,993,860,370,222,960,""),
  mkRoom("p5-r9","Reception / Lobby","wall",140,6,0.20,1136,756,651,420,168,720,""),
];

// ─── P6: Bangalore Club House ────────────────────────────────────────────────
const ROOMS_P6 = [
  mkRoom("p6-r1","Gym / Fitness Center","wall",425,20,0.22,2190,1551,1977,1700,510,2400,"Treadmills, free weights — high body heat"),
  mkRoom("p6-r2","Swimming Pool Lounge","wall",380,30,0.30,1852,2405,1767,760,456,3600,"High humidity management required"),
  mkRoom("p6-r3","Banquet Hall","wall",520,80,0.18,2645,1752,2419,1040,624,9600,"Events — max 80 pax"),
  mkRoom("p6-r4","Reception / Lobby","glass",185,8,0.32,874,1741,860,555,222,960,"Atrium entrance"),
  mkRoom("p6-r5","Bar / Lounge","wall",210,15,0.15,1491,798,977,840,252,1800,""),
  mkRoom("p6-r6","Spa / Changing Room","wall",195,10,0.05,1875,228,907,390,234,1200,""),
  mkRoom("p6-r7","Management Office","wall",155,4,0.18,1230,646,721,465,186,480,""),
];

// ─── P7: Ahmedabad Bank Branch ───────────────────────────────────────────────
const ROOMS_P7 = [
  mkRoom("p7-r1","Banking Hall","wall",520,30,0.20,2645,1752,2419,1560,624,3600,"Teller counters, customer area"),
  mkRoom("p7-r2","Loan Advisory Rooms","wall",215,6,0.15,1583,722,1000,645,258,720,"3 enclosed cubicles"),
  mkRoom("p7-r3","Branch Manager Cabin","glass",185,3,0.32,874,1741,860,555,222,360,"Glass-front corner cabin"),
  mkRoom("p7-r4","Strong Room / Vault","wall",128,2,0.00,1680,0,595,384,154,240,"Reinforced walls, secure AC"),
  mkRoom("p7-r5","Back Office / IT Room","wall",230,8,0.08,2068,432,1070,1380,276,960,"Core banking servers and UPS"),
];

// ─── P8: Noida Data Centre ───────────────────────────────────────────────────
const ROOMS_P8 = [
  mkRoom("p8-r1","Server Hall A","wall",1800,4,0.00,4500,0,8370,72000,2160,480,"Tier-III, 400 racks — IT load dominates"),
  mkRoom("p8-r2","Server Hall B","wall",1650,4,0.00,4130,0,7673,66000,1980,480,"Colocation zone — mixed tenants"),
  mkRoom("p8-r3","NOC (Network Operations)","wall",620,14,0.15,3415,1565,2883,3100,744,1680,"24×7 monitoring consoles"),
  mkRoom("p8-r4","UPS / Battery Room","wall",540,2,0.00,3285,0,2511,6480,648,240,"Large UPS banks — heat rejection"),
  mkRoom("p8-r5","Admin / Control Room","wall",295,6,0.12,2068,655,1372,885,354,720,""),
];

// ─── P9: Jaipur School Admin ─────────────────────────────────────────────────
const ROOMS_P9 = [
  mkRoom("p9-r1","Principal Office","glass",195,3,0.30,1136,1294,907,585,234,360,""),
  mkRoom("p9-r2","Staff Room","wall",385,22,0.15,2374,1087,1791,1155,462,2640,""),
  mkRoom("p9-r3","Library / Reading Hall","wall",510,40,0.12,2886,856,2373,1530,612,4800,""),
  mkRoom("p9-r4","Reception / Waiting","wall",195,12,0.20,1491,993,907,390,234,1440,""),
  mkRoom("p9-r5","Administrative Office","wall",240,8,0.12,1852,693,1116,720,288,960,""),
];

// ─── P10: Coimbatore R&D Centre ──────────────────────────────────────────────
const ROOMS_P10 = [
  mkRoom("p10-r1","Design Studio","wall",420,16,0.20,2190,1460,1953,1680,504,1920,"CAD workstations — high GPU heat"),
  mkRoom("p10-r2","Test Lab A — Mechanical","wall",355,8,0.08,2730,599,1651,3195,426,960,"Dynamometers and test rigs"),
  mkRoom("p10-r3","Test Lab B — Electronics","wall",295,8,0.05,2374,335,1372,2655,354,960,"EMI-shielded room, precision equipment"),
  mkRoom("p10-r4","Prototype Workshop","wall",480,10,0.05,2886,378,2233,3840,576,1200,"CNC machines, 3D printers, welding bay"),
  mkRoom("p10-r5","Technical Manager Cabin","glass",175,3,0.28,945,1150,814,525,210,360,""),
  mkRoom("p10-r6","Documentation Room","wall",185,6,0.12,1491,502,860,555,222,720,""),
  mkRoom("p10-r7","Conference / Review Room","wall",225,10,0.20,1583,1049,1047,450,270,1200,"Weekly design reviews"),
];

// ─── Mock Project Template ─────────────────────────────────────────────────────
export function createMockProject(overrides = {}) {
  const rooms = overrides.rooms || MOCK_ROOMS.map(r => ({ ...r }));
  return {
    id: overrides.id || `proj-${Date.now()}`,
    project_name: overrides.project_name || "Iceberg Office Tower – Block A",
    project_description: overrides.project_description ||
      "Mixed-use commercial office space with open workstations, private cabins, conference facilities, and support spaces.",
    location: overrides.location || "Bandra Kurla Complex, Mumbai, Maharashtra 400051",
    created_at: overrides.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    status: "completed",
    step: overrides.step || "done",
    climate_info: overrides.climate_info || {
      summer_temp: 34.2, winter_temp: 24.8, monsoon_temp: 29.5,
      zone: "1A", coords: { lat: 19.0650, lng: 72.8695 },
    },
    layer_config: MOCK_LAYERS,
    rooms,
    summary: sumRooms(rooms),
  };
}

// ─── localStorage helpers ──────────────────────────────────────────────────────
const PROJECTS_KEY = "icad_projects_v3";
const USER_KEY = "icad_user";

export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
}

export function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
}

export function getStoredProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch { return []; }
}

export function saveProject(project) {
  const projects = getStoredProjects();
  const idx = projects.findIndex(p => p.id === project.id);
  if (idx >= 0) projects[idx] = project;
  else projects.unshift(project);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return project;
}

export function deleteStoredProject(id) {
  const projects = getStoredProjects().filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function getProjectById(id) {
  return getStoredProjects().find(p => p.id === id) || null;
}

// ─── 10 Demo Projects ─────────────────────────────────────────────────────────
const DEMO_PROJECTS = [
  {
    id: "demo-project-001",
    project_name: "Iceberg Office Tower – Block A",
    location: "Bandra Kurla Complex, Mumbai, Maharashtra",
    description: "Mixed-use commercial office space with open workstations, private cabins, conference facilities.",
    zone: "1A", summer: 34.2, winter: 24.8, monsoon: 29.5,
    tr: 24.757, cfm: 9903, sqft: 3500, rooms: 10,
    created_at: "2025-11-14T09:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-002",
    project_name: "Raheja Tech Park – Tower B",
    location: "HITEC City, Hyderabad, Telangana",
    description: "Multi-tenant IT office with open floor workstations, server rooms and meeting suites.",
    zone: "2A", summer: 36.0, winter: 22.5, monsoon: 28.0,
    tr: 18.42, cfm: 7368, sqft: 2575, rooms: 8,
    created_at: "2025-10-02T11:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-003",
    project_name: "Phoenix Mall – Food Court Level 2",
    location: "Velachery, Chennai, Tamil Nadu",
    description: "High-occupancy retail food court with kitchen exhaust zones and dining area conditioning.",
    zone: "1A", summer: 38.5, winter: 27.0, monsoon: 30.0,
    tr: 35.80, cfm: 14320, sqft: 5010, rooms: 12,
    created_at: "2025-09-18T08:30:00Z",
    step: "done",
  },
  {
    id: "demo-project-004",
    project_name: "AIIMS OPD Block – Phase III",
    location: "Dwarka, New Delhi",
    description: "Hospital OPD block with patient waiting areas, consultation rooms, and sterile zones.",
    zone: "2B", summer: 42.0, winter: 8.5, monsoon: 31.0,
    tr: 28.15, cfm: 11260, sqft: 3940, rooms: 14,
    created_at: "2025-08-05T14:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-005",
    project_name: "Infosys Campus – Block C Expansion",
    location: "Hinjewadi Phase II, Pune, Maharashtra",
    description: "Large open-plan IT workspace expansion with collaboration pods and cafeteria block.",
    zone: "2A", summer: 35.5, winter: 15.0, monsoon: 26.5,
    tr: 22.30, cfm: 8920, sqft: 3120, rooms: 9,
    created_at: "2025-07-22T10:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-006",
    project_name: "Prestige Lakeside – Club House",
    location: "Whitefield, Bengaluru, Karnataka",
    description: "Luxury residential club house with gym, pool lounge, banquet hall, and reception.",
    zone: "1B", summer: 32.0, winter: 18.0, monsoon: 25.5,
    tr: 11.85, cfm: 4740, sqft: 1658, rooms: 7,
    created_at: "2025-06-10T09:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-007",
    project_name: "HDFC Bank Branch – Ground Floor",
    location: "CG Road, Ahmedabad, Gujarat",
    description: "Retail bank branch with customer banking hall, loan consultation rooms, and safe vault area.",
    zone: "2B", summer: 42.5, winter: 14.0, monsoon: 30.0,
    tr: 8.20, cfm: 3280, sqft: 1148, rooms: 5,
    created_at: "2025-05-30T11:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-008",
    project_name: "Tata Data Centre – Server Hall F2",
    location: "Sector 62, Noida, Uttar Pradesh",
    description: "High-density data centre server floor with precision AC requirements, raised floor, and redundant systems.",
    zone: "2B", summer: 40.0, winter: 6.0, monsoon: 29.5,
    tr: 44.60, cfm: 17840, sqft: 6245, rooms: 6,
    created_at: "2025-05-01T08:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-009",
    project_name: "Jaipur International School – Admin Block",
    location: "Malviya Nagar, Jaipur, Rajasthan",
    description: "School administration wing with principal cabin, staff rooms, library reading hall, and reception.",
    zone: "2B", summer: 43.0, winter: 10.0, monsoon: 30.5,
    tr: 10.40, cfm: 4160, sqft: 1456, rooms: 6,
    created_at: "2025-04-14T10:00:00Z",
    step: "done",
  },
  {
    id: "demo-project-010",
    project_name: "TVS Industrial R&D Centre",
    location: "SIPCOT Industrial Park, Coimbatore, Tamil Nadu",
    description: "Automotive R&D facility with design studios, testing labs, prototype workshop, and executive offices.",
    zone: "1A", summer: 36.0, winter: 25.0, monsoon: 29.0,
    tr: 15.68, cfm: 6272, sqft: 2195, rooms: 8,
    created_at: "2025-03-20T09:00:00Z",
    step: "done",
  },
];

// Map each demo project ID to its unique room array
const DEMO_ROOMS_MAP = {
  "demo-project-001": MOCK_ROOMS,
  "demo-project-002": ROOMS_P2,
  "demo-project-003": ROOMS_P3,
  "demo-project-004": ROOMS_P4,
  "demo-project-005": ROOMS_P5,
  "demo-project-006": ROOMS_P6,
  "demo-project-007": ROOMS_P7,
  "demo-project-008": ROOMS_P8,
  "demo-project-009": ROOMS_P9,
  "demo-project-010": ROOMS_P10,
};

// Seed 10 demo projects on first load
export function seedDemoData() {
  const existing = getStoredProjects();
  if (existing.length === 0) {
    DEMO_PROJECTS.forEach(p => {
      const rooms = (DEMO_ROOMS_MAP[p.id] || MOCK_ROOMS).map(r => ({ ...r }));
      const project = createMockProject({
        id: p.id,
        project_name: p.project_name,
        project_description: p.description,
        location: p.location,
        created_at: p.created_at,
        step: p.step,
        climate_info: {
          summer_temp: p.summer,
          winter_temp: p.winter,
          monsoon_temp: p.monsoon,
          zone: p.zone,
          coords: { lat: 19.0, lng: 72.8 },
        },
        rooms,
      });
      saveProject(project);
    });
  }
}
