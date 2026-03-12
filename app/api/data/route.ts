import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const events = db.prepare('SELECT * FROM events ORDER BY year DESC').all();
    const winners = db.prepare('SELECT * FROM winners').all();
    const gallery = db.prepare('SELECT * FROM gallery_images ORDER BY id DESC').all();
    const contentRows = db.prepare('SELECT * FROM site_content').all() as {section_key: string, content_text: string}[];
    
    const content = contentRows.reduce((acc, row) => ({ ...acc, [row.section_key]: row.content_text }), {});
    
    return NextResponse.json({ events, winners, gallery, content });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
