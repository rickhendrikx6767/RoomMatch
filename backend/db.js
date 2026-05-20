const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is not set!');
  process.exit(1);
}

// Fix common issue: encode special characters in password
function fixDatabaseUrl(url) {
  try {
    // Test if URL is already valid
    new URL(url);
    return url;
  } catch {
    // Try to fix by encoding the password portion
    const match = url.match(/^(postgresql:\/\/[^:]+:)(.+)(@.+)$/);
    if (match) {
      const encoded = encodeURIComponent(match[2]);
      return match[1] + encoded + match[3];
    }
    return url;
  }
}

const dbUrl = fixDatabaseUrl(process.env.DATABASE_URL);
console.log('Connecting to DB host:', dbUrl.replace(/:[^@]+@/, ':***@'));

const pool = new Pool({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false },
});

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT DEFAULT '',
  age INTEGER,
  bio TEXT DEFAULT '',
  role TEXT CHECK(role IN ('seeker','provider')),
  gender TEXT DEFAULT '',
  photos TEXT DEFAULT '[]',
  preferences TEXT DEFAULT '{}',
  priority_order TEXT DEFAULT '["cleanliness","sleep","social","guests","study"]',
  budget_min INTEGER DEFAULT 300,
  budget_max INTEGER DEFAULT 700,
  move_in_date TEXT DEFAULT '',
  neighbourhoods TEXT DEFAULT '[]',
  gender_pref TEXT DEFAULT 'no_preference',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  provider_id INTEGER REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  address TEXT DEFAULT '',
  neighbourhood TEXT DEFAULT '',
  price INTEGER DEFAULT 0,
  size TEXT DEFAULT '',
  housemates INTEGER DEFAULT 0,
  available_from TEXT DEFAULT '',
  photos TEXT DEFAULT '[]',
  amenities TEXT DEFAULT '[]',
  ideal_tenant_prefs TEXT DEFAULT '{}',
  source TEXT DEFAULT 'manual',
  verified INTEGER DEFAULT 1,
  fb_post_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS swipes (
  id SERIAL PRIMARY KEY,
  swiper_id INTEGER REFERENCES users(id),
  target_id INTEGER,
  target_type TEXT CHECK(target_type IN ('room','seeker')),
  action TEXT CHECK(action IN ('like','dislike','superlike')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(swiper_id, target_id, target_type)
);

CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  seeker_id INTEGER REFERENCES users(id),
  provider_id INTEGER REFERENCES users(id),
  room_id INTEGER REFERENCES rooms(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id),
  sender_id INTEGER REFERENCES users(id),
  text TEXT NOT NULL,
  read INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_usage (
  id SERIAL PRIMARY KEY,
  input_tokens INTEGER DEFAULT 0,
  output_tokens INTEGER DEFAULT 0,
  cost_usd NUMERIC(10,6) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
`;

const SEED_ROOMS = [
  { title: 'De Kanaalloft', description: 'Ruime kamer in modern appartement langs het Wilhelminakanaal. Volledig gemeubileerd, grote ramen met uitzicht op het water. Gedeelde woonkamer met bank en flatscreen. Rustige straat, 5 minuten fietsen van Tilburg University.', address: 'Kanaalstraat 12, Tilburg', neighbourhood: 'Centrum', price: 580, size: '18', housemates: 3, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800','https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800','https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:80,sleep:60,social:70,guests:50,study:65}), source: 'manual' },
  { title: 'Huize Broekhoven', description: 'Gezellige studentenkamer in rustige woonwijk Broekhoven. Groot huis met 4 studenten, gemeenschappelijke tuin en ruime keuken. Op 10 minuten fietsafstand van het centrum.', address: 'Broekhovenseweg 88, Tilburg', neighbourhood: 'Broekhoven', price: 420, size: '14', housemates: 4, available_from: '2025-08-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800','https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800','https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Tuin','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:60,sleep:50,social:85,guests:75,study:40}), source: 'manual' },
  { title: 'Studentenhuis Noord', description: 'Betaalbare kamer in levendig studentenhuis in Noord. Groot terras, actieve huisgenoten, wekelijkse huisdiner. Perfect voor sociale studenten.', address: 'Koningsplein 7, Tilburg', neighbourhood: 'Noord', price: 380, size: '12', housemates: 5, available_from: '2025-06-15', photos: JSON.stringify(['https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800','https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800','https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800']), amenities: JSON.stringify(['WiFi','Wasmachine','Fietsenstalling','Huisdieren welkom']), ideal_tenant_prefs: JSON.stringify({cleanliness:50,sleep:40,social:90,guests:85,study:35}), source: 'facebook' },
  { title: 'De Stille Studio West', description: 'Prachtige zelfstandige studio in het rustige West. Eigen badkamer en kitchenette. Ideaal voor studenten die rust en privacy zoeken. Nabij park en supermarkt.', address: 'Westlaan 34, Tilburg', neighbourhood: 'West', price: 650, size: '28', housemates: 0, available_from: '2025-07-15', photos: JSON.stringify(['https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800','https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800','https://images.unsplash.com/photo-1565183997392-2f6f122e5912?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:85,sleep:75,social:30,guests:25,study:90}), source: 'manual' },
  { title: 'Quirijn Loft', description: 'Moderne kamer op zolderverdieping in Quirijnstok. Hoog plafond, veel daglicht, eigen wastafel. Huisgenoten zijn allemaal TiU studenten, rustige maar gezellige sfeer.', address: 'Quirijnstokplein 15, Tilburg', neighbourhood: 'Quirijnstok', price: 495, size: '16', housemates: 3, available_from: '2025-09-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1618220179428-22790b461013?w=800','https://images.unsplash.com/photo-1560448075-bb485b067938?w=800','https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Wasmachine','Tuin']), ideal_tenant_prefs: JSON.stringify({cleanliness:70,sleep:65,social:65,guests:55,study:75}), source: 'manual' },
  { title: 'Reeshof Ruimte', description: 'Grote kamer (22m²) in rustig gezinsachtig huis in Reeshof. Drie andere bewoners, allen professional/afstuderend. Ruime tuin, garage voor fietsen en auto.', address: 'Reeshofweg 102, Tilburg', neighbourhood: 'Reeshof', price: 450, size: '22', housemates: 3, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800','https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800','https://images.unsplash.com/photo-1486304873000-235643847519?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Tuin','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:80,sleep:80,social:45,guests:40,study:80}), source: 'manual' },
  { title: 'Centrum Kamer Plus', description: 'Hart van Tilburg! Op loopafstand van alles: winkels, horeca, universiteit. Kamer in modern appartement, 4e verdieping met lift. Gemeenschappelijke dakkamer.', address: 'Heuvelstraat 56, Tilburg', neighbourhood: 'Centrum', price: 620, size: '15', housemates: 2, available_from: '2025-06-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800','https://images.unsplash.com/photo-1571624436279-b272aff752b5?w=800','https://images.unsplash.com/photo-1505873242700-f289a29e1724?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:75,sleep:55,social:70,guests:65,study:60}), source: 'facebook' },
  { title: 'Het Groene Huis', description: 'Duurzame woongroep in Tilburg West zoekt bewust levende medestudent. Moestuin, compostering, vegetarische maaltijden. Wekelijkse huisvergadering.', address: 'Groenstraat 23, Tilburg', neighbourhood: 'West', price: 395, size: '13', housemates: 6, available_from: '2025-08-15', photos: JSON.stringify(['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800','https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800']), amenities: JSON.stringify(['WiFi','Tuin','Wasmachine','Fietsenstalling','Huisdieren welkom']), ideal_tenant_prefs: JSON.stringify({cleanliness:65,sleep:55,social:80,guests:60,study:55}), source: 'manual' },
  { title: 'Atelierkamer Tilburg', description: 'Unieke kamer met hoog plafond in voormalige atelierruimte. Perfect voor creatieve studenten. Grote ramen, originele houten vloer. Mede-bewoners zijn Design en Kunststudenten.', address: 'Spoorlaan 14, Tilburg', neighbourhood: 'Centrum', price: 530, size: '20', housemates: 4, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1560185008-a33f5d3f8f34?w=800','https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800','https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800']), amenities: JSON.stringify(['WiFi','Fietsenstalling','Gemeubileerd']), ideal_tenant_prefs: JSON.stringify({cleanliness:55,sleep:45,social:75,guests:70,study:50}), source: 'manual' },
  { title: 'Berkel-Enschot Oase', description: 'Rustige kamer buiten de stad maar goed bereikbaar. Groot perceel met tuin en garage. Ideaal voor student met auto of die rust zoekt na drukke studiedagen.', address: 'Dorpsstraat 8, Berkel-Enschot', neighbourhood: 'Berkel-Enschot', price: 370, size: '17', housemates: 2, available_from: '2025-09-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800','https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800','https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Tuin','Wasmachine']), ideal_tenant_prefs: JSON.stringify({cleanliness:75,sleep:80,social:35,guests:30,study:85}), source: 'manual' },
  { title: 'De Korvelseweg Studio', description: 'Compacte maar slimme studio in populaire Tilburgse straat. Ingebouwde kasten, open keuken, eigen badkamer. Populair bij internationale studenten.', address: 'Korvelseweg 45, Tilburg', neighbourhood: 'Noord', price: 590, size: '24', housemates: 0, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1630699144867-37acec97df5a?w=800','https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800','https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:80,sleep:70,social:50,guests:45,study:75}), source: 'facebook' },
  { title: 'Universiteitsbuurt Kamer', description: 'Op 3 minuten lopen van Tilburg University. Rustig huis met 2 andere studenten, schone gedeelde ruimtes. Parkeerplaats beschikbaar.', address: 'Warandelaan 5, Tilburg', neighbourhood: 'Centrum', price: 560, size: '16', housemates: 2, available_from: '2025-08-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800','https://images.unsplash.com/photo-1595526051245-4506e0005bd0?w=800','https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Wasmachine']), ideal_tenant_prefs: JSON.stringify({cleanliness:85,sleep:75,social:50,guests:45,study:90}), source: 'manual' },
  { title: 'Vintage Huis Tilburg', description: 'Charmant jaren-30 huis met veel originele details. Grote woonkamer, open haard, houten vloeren. 4 studenten wonen hier samen. Gezellige sfeer met vaste filmavonden.', address: 'Ringbaan-West 77, Tilburg', neighbourhood: 'West', price: 440, size: '15', housemates: 3, available_from: '2025-06-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?w=800','https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800','https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800']), amenities: JSON.stringify(['WiFi','Wasmachine','Fietsenstalling','Tuin']), ideal_tenant_prefs: JSON.stringify({cleanliness:60,sleep:50,social:85,guests:80,study:45}), source: 'manual' },
  { title: 'Modern Appartement Reeshof', description: 'Nieuwbouw appartement in Reeshof. Luxe afwerking, vloerverwarming, energielabel A. Gedeeld met 1 andere student. Eigen parkeerplaats inbegrepen.', address: 'Reeshofplein 3, Tilburg', neighbourhood: 'Reeshof', price: 625, size: '19', housemates: 1, available_from: '2025-09-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800','https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800','https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:90,sleep:80,social:40,guests:35,study:85}), source: 'manual' },
  { title: 'Koepelkwartier Studio', description: 'Trendy studio in het hippe Koepelkwartier. Omgeven door cafés, restaurants en kunstgalerijen. Hoge plafonds, industrieel interieur.', address: 'Koepelstraat 19, Tilburg', neighbourhood: 'Centrum', price: 670, size: '26', housemates: 0, available_from: '2025-07-15', photos: JSON.stringify(['https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800','https://images.unsplash.com/photo-1553444836-bc6c8d340d56?w=800','https://images.unsplash.com/photo-1618219944342-824e40a13285?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:70,sleep:40,social:80,guests:75,study:50}), source: 'facebook' },
  { title: 'Schijven Studentenhuis', description: 'Actief studentenhuis in Noord met 6 bewoners. Elke vrijdag borrel, regelmatige uitjes. Ruime gedeelde keuken en woonkamer. Alle rekeningen inclusief.', address: 'Schijvenstraat 31, Tilburg', neighbourhood: 'Noord', price: 360, size: '11', housemates: 5, available_from: '2025-08-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800','https://images.unsplash.com/photo-1595526051245-4506e0005bd0?w=800','https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800']), amenities: JSON.stringify(['WiFi','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:45,sleep:35,social:95,guests:90,study:30}), source: 'manual' },
  { title: 'Rustige Zolderkamer', description: 'Prachtige zolderkamer met dakraam in rustig familiehuis. Eigen ingang, veel privacy. Gedeelde badkamer met 1 andere bewoner.', address: 'Oosterheide 12, Tilburg', neighbourhood: 'Noord', price: 415, size: '18', housemates: 1, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800','https://images.unsplash.com/photo-1618220048045-10a6dbdf83e0?w=800','https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:80,sleep:85,social:30,guests:25,study:88}), source: 'manual' },
  { title: 'Bruisend Buurthuiskamer', description: 'Kamer in voormalig buurthuis, omgebouwd tot studentenwoning. Grote gemeenschappelijke ruimtes. 8 huisgenoten van verschillende nationaliteiten. Internationaal en divers!', address: 'Buurthuis 2, Tilburg', neighbourhood: 'West', price: 340, size: '12', housemates: 7, available_from: '2025-06-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800','https://images.unsplash.com/photo-1616137422495-1e9e46e2aa1e?w=800','https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800']), amenities: JSON.stringify(['WiFi','Wasmachine','Tuin','Huisdieren welkom']), ideal_tenant_prefs: JSON.stringify({cleanliness:40,sleep:30,social:98,guests:95,study:25}), source: 'facebook' },
  { title: 'Groen Wonen Tilburg', description: 'Energie-neutrale woning in nieuwbouwwijk. Zonnepanelen, warmtepomp, triple glas. Lage energierekening. 2 andere studenten (Milieuwetenschappen en Duurzaamheid).', address: 'Groeneweg 55, Tilburg', neighbourhood: 'Reeshof', price: 520, size: '17', housemates: 2, available_from: '2025-09-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800','https://images.unsplash.com/photo-1600573472556-e636c2acda88?w=800','https://images.unsplash.com/photo-1600047509782-20d39509f26d?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Parkeren','Tuin','Wasmachine','Fietsenstalling']), ideal_tenant_prefs: JSON.stringify({cleanliness:75,sleep:70,social:60,guests:50,study:80}), source: 'manual' },
  { title: 'Tilburg Centrum Juweel', description: 'Schitterend gerenoveerde kamer in monumentaal pand. Originele glas-in-lood ramen, parketvloer. Vlakbij Pieter Vreedeplein en alle voorzieningen.', address: 'Heuvelring 8, Tilburg', neighbourhood: 'Centrum', price: 640, size: '21', housemates: 2, available_from: '2025-07-01', photos: JSON.stringify(['https://images.unsplash.com/photo-1560448075-bb485b067938?w=800','https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800','https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800']), amenities: JSON.stringify(['Gemeubileerd','WiFi','Fietsenstalling','Wasmachine']), ideal_tenant_prefs: JSON.stringify({cleanliness:88,sleep:65,social:60,guests:55,study:70}), source: 'manual' },
];

async function init() {
  await pool.query(SCHEMA);

  const { rows } = await pool.query('SELECT COUNT(*) as c FROM rooms');
  if (parseInt(rows[0].c) > 0) return;

  for (const room of SEED_ROOMS) {
    await pool.query(
      `INSERT INTO rooms (title, description, address, neighbourhood, price, size, housemates, available_from, photos, amenities, ideal_tenant_prefs, source, verified)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,1)`,
      [room.title, room.description, room.address, room.neighbourhood, room.price, room.size, room.housemates, room.available_from, room.photos, room.amenities, room.ideal_tenant_prefs, room.source]
    );
  }
  console.log('Seeded 20 rooms');
}

module.exports = { pool, init };
