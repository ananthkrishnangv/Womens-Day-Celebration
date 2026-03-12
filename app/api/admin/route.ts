import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session')?.value;
    const session = token ? db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?').get(token, Date.now()) : null;
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, payload } = await req.json();

    if (action === 'addEvent') {
      const stmt = db.prepare('INSERT INTO events (name, year) VALUES (?, ?)');
      const info = stmt.run(payload.name, payload.year);
      return NextResponse.json({ success: true, id: info.lastInsertRowid });
    }

    if (action === 'updateEvent') {
      const stmt = db.prepare('UPDATE events SET name = ?, year = ? WHERE id = ?');
      stmt.run(payload.name, payload.year, payload.id);
      return NextResponse.json({ success: true });
    }

    if (action === 'deleteEvent') {
      db.prepare('DELETE FROM winners WHERE event_id = ?').run(payload.id);
      db.prepare('DELETE FROM events WHERE id = ?').run(payload.id);
      return NextResponse.json({ success: true });
    }

    if (action === 'addWinner') {
      const stmt = db.prepare('INSERT INTO winners (event_id, game_name, winner_name, position) VALUES (?, ?, ?, ?)');
      const info = stmt.run(payload.event_id, payload.game_name, payload.winner_name, payload.position);
      return NextResponse.json({ success: true, id: info.lastInsertRowid });
    }

    if (action === 'deleteWinner') {
      db.prepare('DELETE FROM winners WHERE id = ?').run(payload.id);
      return NextResponse.json({ success: true });
    }

    if (action === 'addGalleryImage') {
      const stmt = db.prepare('INSERT INTO gallery_images (url, title) VALUES (?, ?)');
      const info = stmt.run(payload.url, payload.title);
      return NextResponse.json({ success: true, id: info.lastInsertRowid });
    }

    if (action === 'deleteGalleryImage') {
      db.prepare('DELETE FROM gallery_images WHERE id = ?').run(payload.id);
      return NextResponse.json({ success: true });
    }

    if (action === 'updateContent') {
      const stmt = db.prepare('INSERT INTO site_content (section_key, content_text) VALUES (?, ?) ON CONFLICT(section_key) DO UPDATE SET content_text = excluded.content_text');
      stmt.run(payload.section_key, payload.content_text);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Database operation failed' }, { status: 500 });
  }
}
