import { NextResponse } from 'next/server';
import db from '@/lib/db';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { action, username, password } = await req.json();

    if (action === 'login') {
      const hash = crypto.createHash('sha256').update(password).digest('hex');
      const admin = db.prepare('SELECT * FROM admins WHERE username = ? AND password_hash = ?').get(username, hash) as any;

      if (admin) {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        db.prepare('INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)').run(token, admin.id, expiresAt);

        const cookieStore = await cookies();
        cookieStore.set('admin_session', token, { 
          httpOnly: true, 
          secure: true, 
          sameSite: 'none', 
          maxAge: 60 * 60 * 24 
        });

        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (action === 'logout') {
      const cookieStore = await cookies();
      const token = cookieStore.get('admin_session')?.value;
      if (token) {
        db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
        cookieStore.set('admin_session', '', { 
          httpOnly: true, 
          secure: true, 
          sameSite: 'none', 
          maxAge: 0 
        });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'check') {
      const cookieStore = await cookies();
      const token = cookieStore.get('admin_session')?.value;
      if (!token) return NextResponse.json({ authenticated: false });

      const session = db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?').get(token, Date.now());
      return NextResponse.json({ authenticated: !!session });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Auth operation failed' }, { status: 500 });
  }
}
