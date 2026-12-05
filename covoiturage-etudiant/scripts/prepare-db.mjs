// Prépare db.json avant de lancer json-server.
//  - sans option : décale dans le futur les trajets dont la date est passée
//    (pour que la démo n affiche jamais « Déjà parti »), sans toucher au reste.
//  - avec --reset : repart de db.seed.json (efface les réservations/trajets ajoutés).
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = join(root, 'db.json');

if (process.argv.includes('--reset')) {
  copyFileSync(join(root, 'db.seed.json'), dbPath);
  console.log('db.json réinitialisé depuis db.seed.json');
}

const pad = (n) => String(n).padStart(2, '0');
const toLocal = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const db = JSON.parse(readFileSync(dbPath, 'utf8'));
const now = Date.now();
const newDates = new Map();
let shifted = 0;

db.rides.forEach((ride, index) => {
  if (new Date(ride.date).getTime() > now + 3_600_000) return;
  const [, time] = ride.date.split('T');
  const [h, m] = time.split(':').map(Number);
  const target = new Date();
  target.setDate(target.getDate() + 1 + index);
  target.setHours(h, m, 0, 0);
  ride.date = toLocal(target);
  newDates.set(ride.id, ride.date);
  shifted++;
});

for (const booking of db.bookings ?? []) {
  if (newDates.has(booking.rideId)) booking.date = newDates.get(booking.rideId);
}

if (shifted > 0) {
  writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n');
  console.log(`${shifted} trajet(s) décalé(s) dans le futur.`);
}
