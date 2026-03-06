require('dotenv').config();
const { db, initDB } = require('./db');

const samplePlayers = [
  { name: "Marcus Thompson", number: 7, position: "QB", classYear: 2026, height: '6\'2"', weight: 195, age: 18, hometown: "Anytown, USA", fortyYard: 4.65, shuttle: 4.21, threeConeDrill: 7.05, vertical: 32.5, broadJump: '9\'6"', benchPress: 225, squat: 385, powerClean: 265, trackSpeed100m: 11.2, trackSpeed200m: 22.8, gpa: 3.6, satScore: 1180, actScore: 25, coreGPA: 3.4, ncaaEligible: true, intendedMajor: "Business Administration", highlightLink: "https://www.hudl.com", highlightNote: "Junior Season Highlights - 2,800 passing yds, 32 TD, 6 INT", coachNotes: "Elite leader. Runs our offense with poise. Strong arm, quick release.", attributes: { speed: 78, strength: 72, agility: 80, footballIQ: 92, armStrength: 88, accuracy: 85, leadership: 95, workEthic: 90, coachability: 93, competitiveness: 88 } },
  { name: "DeAndre Washington", number: 3, position: "WR", classYear: 2026, height: '6\'0"', weight: 180, age: 17, hometown: "Anytown, USA", fortyYard: 4.42, shuttle: 4.05, threeConeDrill: 6.78, vertical: 38.0, broadJump: '10\'2"', benchPress: 185, squat: 365, powerClean: 245, trackSpeed100m: 10.6, trackSpeed200m: 21.5, gpa: 3.2, satScore: 1090, actScore: 22, coreGPA: 3.0, ncaaEligible: true, intendedMajor: "Communications", highlightLink: "https://www.hudl.com", highlightNote: "Junior Season - 68 catches, 1,150 yds, 14 TD", coachNotes: "Explosive playmaker. Elite speed from track to the field.", attributes: { speed: 95, strength: 68, agility: 92, footballIQ: 82, routeRunning: 88, hands: 90, leadership: 75, workEthic: 85, coachability: 88, competitiveness: 90 } },
  { name: "Jaylen Carter", number: 22, position: "RB", classYear: 2026, height: '5\'10"', weight: 200, age: 18, hometown: "Anytown, USA", fortyYard: 4.48, shuttle: 4.10, threeConeDrill: 6.85, vertical: 35.5, broadJump: '10\'0"', benchPress: 275, squat: 445, powerClean: 285, trackSpeed100m: 10.9, trackSpeed200m: 22.1, gpa: 2.9, satScore: 1020, actScore: 20, coreGPA: 2.8, ncaaEligible: true, intendedMajor: "Sports Management", highlightLink: "https://www.hudl.com", highlightNote: "Junior Season - 1,450 rush yds, 18 TD, 5.8 YPC", coachNotes: "Physical downhill runner with surprising breakaway speed.", attributes: { speed: 88, strength: 90, agility: 85, footballIQ: 80, vision: 92, breakaway: 86, leadership: 78, workEthic: 95, coachability: 85, competitiveness: 92 } },
  { name: "Tyler Mitchell", number: 55, position: "OL", classYear: 2026, height: '6\'4"', weight: 285, age: 18, hometown: "Anytown, USA", fortyYard: 5.15, shuttle: 4.75, threeConeDrill: 7.65, vertical: 26.0, broadJump: '8\'2"', benchPress: 315, squat: 505, powerClean: 305, trackSpeed100m: null, trackSpeed200m: null, gpa: 3.4, satScore: 1150, actScore: 24, coreGPA: 3.2, ncaaEligible: true, intendedMajor: "Engineering", highlightLink: "https://www.hudl.com", highlightNote: "All-District Selection. Started all 11 games at LT.", coachNotes: "Dominant left tackle. Excellent feet and anchor.", attributes: { speed: 55, strength: 95, agility: 65, footballIQ: 88, technique: 85, pancakeBlocks: 90, leadership: 82, workEthic: 92, coachability: 90, competitiveness: 85 } },
  { name: "Amare Brooks", number: 1, position: "CB", classYear: 2026, height: '5\'11"', weight: 175, age: 17, hometown: "Anytown, USA", fortyYard: 4.38, shuttle: 3.95, threeConeDrill: 6.65, vertical: 39.5, broadJump: '10\'4"', benchPress: 175, squat: 345, powerClean: 235, trackSpeed100m: 10.5, trackSpeed200m: 21.3, gpa: 3.3, satScore: 1100, actScore: 23, coreGPA: 3.1, ncaaEligible: true, intendedMajor: "Criminal Justice", highlightLink: "https://www.hudl.com", highlightNote: "6 INTs, 15 PBUs. Also returns punts (15.2 avg).", coachNotes: "Lockdown corner. Elite closing speed.", attributes: { speed: 96, strength: 62, agility: 95, footballIQ: 85, ballSkills: 90, coverage: 92, leadership: 80, workEthic: 88, coachability: 85, competitiveness: 94 } },
  { name: "Jordan Davis", number: 10, position: "ATH", classYear: 2027, height: '6\'1"', weight: 190, age: 17, hometown: "Anytown, USA", fortyYard: 4.45, shuttle: 4.08, threeConeDrill: 6.80, vertical: 37.0, broadJump: '10\'1"', benchPress: 205, squat: 385, powerClean: 255, trackSpeed100m: 10.7, trackSpeed200m: 21.8, gpa: 3.5, satScore: null, actScore: null, coreGPA: 3.3, ncaaEligible: true, intendedMajor: "Undecided", highlightLink: "https://www.hudl.com", highlightNote: "Plays WR & S. 45 catches, 780 yds, 8 TD + 4 INTs on defense.", coachNotes: "Two-way player with elite athleticism.", attributes: { speed: 92, strength: 75, agility: 90, footballIQ: 85, versatility: 95, playmaking: 88, leadership: 82, workEthic: 90, coachability: 88, competitiveness: 90 } },
  { name: "Elijah Brown", number: 44, position: "LB", classYear: 2027, height: '6\'2"', weight: 225, age: 16, hometown: "Anytown, USA", fortyYard: 4.58, shuttle: 4.18, threeConeDrill: 7.00, vertical: 33.5, broadJump: '9\'8"', benchPress: 275, squat: 435, powerClean: 285, trackSpeed100m: 11.0, trackSpeed200m: 22.4, gpa: 3.7, satScore: null, actScore: null, coreGPA: 3.5, ncaaEligible: true, intendedMajor: "Pre-Med", highlightLink: "https://www.hudl.com", highlightNote: "Led team with 112 tackles, 8 TFL, 3 sacks.", coachNotes: "Instinctive linebacker. Sure tackler.", attributes: { speed: 80, strength: 88, agility: 78, footballIQ: 90, tackling: 95, runFitting: 88, leadership: 85, workEthic: 92, coachability: 90, competitiveness: 88 } },
  { name: "Rashad Green", number: 2, position: "WR", classYear: 2027, height: '5\'9"', weight: 165, age: 16, hometown: "Anytown, USA", fortyYard: 4.35, shuttle: 3.92, threeConeDrill: 6.60, vertical: 36.5, broadJump: '10\'0"', benchPress: 155, squat: 315, powerClean: 215, trackSpeed100m: 10.4, trackSpeed200m: 21.0, gpa: 3.0, satScore: null, actScore: null, coreGPA: 2.8, ncaaEligible: true, intendedMajor: "Undecided", highlightLink: "https://www.hudl.com", highlightNote: "52 catches, 920 yds, 11 TD. State track qualifier.", coachNotes: "Fastest player on the roster. Dynamic with the ball.", attributes: { speed: 97, strength: 55, agility: 95, footballIQ: 78, routeRunning: 82, hands: 85, leadership: 70, workEthic: 82, coachability: 80, competitiveness: 88 } },
  { name: "Isaiah Jackson", number: 12, position: "QB", classYear: 2028, height: '6\'1"', weight: 180, age: 15, hometown: "Anytown, USA", fortyYard: 4.68, shuttle: 4.25, threeConeDrill: 7.10, vertical: 30.0, broadJump: '9\'2"', benchPress: 175, squat: 315, powerClean: 215, trackSpeed100m: 11.3, trackSpeed200m: 23.0, gpa: 3.8, satScore: null, actScore: null, coreGPA: 3.6, ncaaEligible: true, intendedMajor: "Undecided", highlightLink: "https://www.hudl.com", highlightNote: "JV starter. 1,200 passing yds, 14 TD.", coachNotes: "Future of the program at QB. High ceiling.", attributes: { speed: 75, strength: 62, agility: 78, footballIQ: 82, armStrength: 80, accuracy: 78, leadership: 80, workEthic: 88, coachability: 92, competitiveness: 85 } },
  { name: "Xavier Price", number: 24, position: "S", classYear: 2028, height: '6\'0"', weight: 185, age: 15, hometown: "Anytown, USA", fortyYard: 4.52, shuttle: 4.12, threeConeDrill: 6.90, vertical: 34.0, broadJump: '9\'8"', benchPress: 195, squat: 345, powerClean: 235, trackSpeed100m: 10.9, trackSpeed200m: 22.2, gpa: 3.4, satScore: null, actScore: null, coreGPA: 3.2, ncaaEligible: true, intendedMajor: "Undecided", highlightLink: "https://www.hudl.com", highlightNote: "Moved up to varsity mid-season. 3 INTs.", coachNotes: "Physical safety with range. Sky is the limit.", attributes: { speed: 85, strength: 72, agility: 82, footballIQ: 80, tackling: 78, coverage: 80, leadership: 72, workEthic: 85, coachability: 88, competitiveness: 82 } },
  { name: "Malik Robinson", number: 5, position: "RB", classYear: 2029, height: '5\'8"', weight: 170, age: 14, hometown: "Anytown, USA", fortyYard: 4.55, shuttle: 4.15, threeConeDrill: 6.95, vertical: 31.0, broadJump: '9\'0"', benchPress: 145, squat: 275, powerClean: 185, trackSpeed100m: 11.0, trackSpeed200m: 22.5, gpa: 3.5, satScore: null, actScore: null, coreGPA: 3.3, ncaaEligible: true, intendedMajor: "Undecided", highlightLink: "https://www.hudl.com", highlightNote: "JV standout. 650 rush yds, 8 TD.", coachNotes: "Exciting young talent. Quick, elusive back.", attributes: { speed: 82, strength: 58, agility: 85, footballIQ: 75, vision: 80, breakaway: 82, leadership: 65, workEthic: 80, coachability: 85, competitiveness: 82 } },
];

const sampleCoaches = [
  { name: "Coach John Smith", title: "Head Coach", phone: "(555) 123-4567", email: "jsmith@northsidewarriors.com", description: "15 years coaching experience. 3x District Champions. Committed to academic and athletic excellence.", sort_order: 1 },
  { name: "Coach Mike Johnson", title: "Offensive Coordinator", phone: "(555) 123-4568", email: "mjohnson@northsidewarriors.com", description: "Former D-I quarterback. Specializes in player development and offensive scheme design.", sort_order: 2 },
  { name: "Coach David Williams", title: "Defensive Coordinator", phone: "(555) 123-4569", email: "dwilliams@northsidewarriors.com", description: "10 years of coaching. Known for developing elite defensive talent.", sort_order: 3 },
  { name: "Coach Robert Davis", title: "Strength & Conditioning", phone: "(555) 123-4570", email: "rdavis@northsidewarriors.com", description: "CSCS Certified. Designs speed and strength programs that maximize athletic performance.", sort_order: 4 },
];

const sampleSchedule = [
  { week: 1, game_date: "Aug 29, 2025", opponent: "Eastside Eagles", location: "HOME", result: "W 28-14", season: 2025 },
  { week: 2, game_date: "Sep 5, 2025", opponent: "Westlake Bulldogs", location: "AWAY", result: "W 35-21", season: 2025 },
  { week: 3, game_date: "Sep 12, 2025", opponent: "Central Tigers", location: "HOME", result: "W 42-7", season: 2025 },
  { week: 4, game_date: "Sep 19, 2025", opponent: "Southside Panthers", location: "AWAY", result: "L 17-24", season: 2025 },
  { week: 5, game_date: "Sep 26, 2025", opponent: "Riverside Rams", location: "HOME", result: "W 31-10", season: 2025 },
  { week: 6, game_date: "Oct 3, 2025", opponent: "Lakeview Lions", location: "AWAY", result: "W 24-17", season: 2025 },
  { week: 7, game_date: "Oct 10, 2025", opponent: "Mountain View Bears", location: "HOME", result: "W 38-14", season: 2025 },
  { week: 8, game_date: "Oct 17, 2025", opponent: "Valley Vipers", location: "AWAY", result: "W 21-14", season: 2025 },
  { week: 9, game_date: "Oct 24, 2025", opponent: "Hilltop Hawks", location: "HOME", result: "W 45-3", season: 2025 },
  { week: 10, game_date: "Oct 31, 2025", opponent: "Oakdale Knights", location: "AWAY", result: "L 14-21", season: 2025 },
  { week: 11, game_date: "Nov 7, 2025", opponent: "Creekside Cougars", location: "HOME", result: "W 35-28", season: 2025 },
];

async function seed() {
  await initDB();

  // Check if data already exists
  const playerCount = await db.execute('SELECT COUNT(*) as count FROM players');
  if (playerCount.rows[0].count > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  console.log('Seeding players...');
  for (const p of samplePlayers) {
    await db.execute({
      sql: `INSERT INTO players (name, number, position, class_year, height, weight, age, hometown,
        forty_yard, shuttle, three_cone_drill, vertical, broad_jump, bench_press, squat, power_clean,
        track_100m, track_200m, gpa, sat_score, act_score, core_gpa, ncaa_eligible, intended_major,
        highlight_link, highlight_note, coach_notes, attributes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [p.name, p.number, p.position, p.classYear, p.height, p.weight, p.age, p.hometown,
        p.fortyYard, p.shuttle, p.threeConeDrill, p.vertical, p.broadJump, p.benchPress, p.squat, p.powerClean,
        p.trackSpeed100m, p.trackSpeed200m, p.gpa, p.satScore, p.actScore, p.coreGPA,
        p.ncaaEligible ? 1 : 0, p.intendedMajor, p.highlightLink, p.highlightNote, p.coachNotes,
        JSON.stringify(p.attributes)],
    });
  }

  console.log('Seeding coaches...');
  for (const c of sampleCoaches) {
    await db.execute({
      sql: 'INSERT INTO coaches (name, title, phone, email, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      args: [c.name, c.title, c.phone, c.email, c.description, c.sort_order],
    });
  }

  console.log('Seeding schedule...');
  for (const g of sampleSchedule) {
    await db.execute({
      sql: 'INSERT INTO schedule (week, game_date, opponent, location, result, season) VALUES (?, ?, ?, ?, ?, ?)',
      args: [g.week, g.game_date, g.opponent, g.location, g.result, g.season],
    });
  }

  console.log('Seed complete!');
}

seed().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
