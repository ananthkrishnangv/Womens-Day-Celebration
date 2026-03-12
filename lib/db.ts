import Database from 'better-sqlite3';
import path from 'path';
import crypto from 'crypto';

// Connect to SQLite database
const db = new Database(path.join(process.cwd(), 'womens_day.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    year INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS winners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    game_name TEXT NOT NULL,
    winner_name TEXT NOT NULL,
    position TEXT NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events (id)
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (admin_id) REFERENCES admins (id)
  );

  CREATE TABLE IF NOT EXISTS gallery_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    title TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_content (
    section_key TEXT PRIMARY KEY,
    content_text TEXT NOT NULL
  );
`);

// Seed initial data if empty
const eventCount = db.prepare('SELECT COUNT(*) as count FROM events').get() as { count: number };

if (eventCount.count === 0) {
  const insertEvent = db.prepare('INSERT INTO events (name, year) VALUES (?, ?)');
  const event1 = insertEvent.run("Women's Day Celebration 2025", 2025);
} else {
  // Clear old data as requested
  const oldEvents = db.prepare('SELECT COUNT(*) as count FROM events WHERE year < 2025').get() as { count: number };
  if (oldEvents.count > 0) {
    db.exec('DELETE FROM winners;');
    db.exec('DELETE FROM events;');
    db.exec('DELETE FROM gallery_images;');
    const insertEvent = db.prepare('INSERT INTO events (name, year) VALUES (?, ?)');
    insertEvent.run("Women's Day Celebration 2025", 2025);
  }
}

// Seed admin
const adminCount = db.prepare('SELECT COUNT(*) as count FROM admins').get() as { count: number };
if (adminCount.count === 0) {
  const hash = crypto.createHash('sha256').update('admin123').digest('hex');
  db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run('admin', hash);
}

// Seed content
const contentCount = db.prepare('SELECT COUNT(*) as count FROM site_content').get() as { count: number };
if (contentCount.count === 0) {
  const insertContent = db.prepare('INSERT INTO site_content (section_key, content_text) VALUES (?, ?)');
  insertContent.run('hero_title', "Women's Day Celebration");
  insertContent.run('hero_subtitle', "Honoring the strength, resilience, and achievements of women at the Structural Engineering Research Centre.");
  insertContent.run('about_text', "CSIR-SERC celebrates the indomitable spirit of Nari Shakti. Join us as we honor the incredible women who contribute to science, engineering, and our community.");
}

// Seed gallery
const galleryCount = db.prepare('SELECT COUNT(*) as count FROM gallery_images').get() as { count: number };
if (galleryCount.count === 0) {
  const insertGallery = db.prepare('INSERT INTO gallery_images (url, title) VALUES (?, ?)');
  insertGallery.run('https://picsum.photos/seed/women,celebration,india/800/600', 'Cultural Performances');
  insertGallery.run('https://picsum.photos/seed/women,award,india/800/600', 'Award Ceremony');
  insertGallery.run('https://picsum.photos/seed/women,sports,india/800/600', 'Sports Competitions');
  insertGallery.run('https://picsum.photos/seed/women,group,india/800/600', 'Group Photo 2024');
  insertGallery.run('https://picsum.photos/seed/women,speech,india/800/600', 'Keynote Address');
  insertGallery.run('https://picsum.photos/seed/women,art,india/800/600', 'Rangoli Competition');
}

export default db;
