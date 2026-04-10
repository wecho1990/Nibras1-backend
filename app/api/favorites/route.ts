import { requireAuth } from '@/lib/auth-utils';
import { createAdminClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/favorites — list current user's favorite tutors
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: 401 });
  const userId = auth.user.id;

  const sb = createAdminClient();

  const { data, error } = await sb
    .from('Favorite')
    .select(`
      id,
      tutorId,
      createdAt,
      tutor:Tutor (
        id,
        photoUrl,
        hourlyRate,
        rating,
        reviewCount,
        isApproved,
        isOnline,
        user:User ( id, name, nameAr )
      )
    `)
    .eq('userId', userId)
    .order('createdAt', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ favorites: data ?? [] });
}

// POST /api/favorites — add tutor to favorites
export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: 401 });
  const userId = auth.user.id;

  const body = await req.json();
  const tutorId = Number(body?.tutorId);
  if (!tutorId) return NextResponse.json({ error: 'tutorId required' }, { status: 400 });

  // Ensure tutor exists
  const sb = createAdminClient();
  const { data: tutor } = await sb.from('Tutor').select('id').eq('id', tutorId).single();
  if (!tutor) return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });

  const { error } = await sb
    .from('Favorite')
    .upsert({ userId, tutorId }, { onConflict: 'userId,tutorId' });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ saved: true });
}

// DELETE /api/favorites — remove tutor from favorites
export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: 401 });
  const userId = auth.user.id;

  const body = await req.json();
  const tutorId = Number(body?.tutorId);
  if (!tutorId) return NextResponse.json({ error: 'tutorId required' }, { status: 400 });

  const sb = createAdminClient();
  const { error } = await sb.from('Favorite').delete().eq('userId', userId).eq('tutorId', tutorId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ removed: true });
}
