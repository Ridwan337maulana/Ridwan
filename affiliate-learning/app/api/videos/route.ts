import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import db from '@/lib/db';
import { randomBytes } from 'crypto';

function generateId() {
  return randomBytes(16).toString('hex');
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');

    let query = `
      SELECT v.*, c.name as category_name 
      FROM videos v 
      LEFT JOIN categories c ON v.category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (categoryId) {
      query += ' AND v.category_id = ?';
      params.push(categoryId);
    }

    if (search) {
      query += ' AND (v.title LIKE ? OR v.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY v.created_at DESC';

    const videos = db.prepare(query).all(...params);

    return NextResponse.json(videos);
  } catch (error) {
    console.error('Error fetching videos:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data video' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { title, description, videoUrl, thumbnailUrl, categoryId } = await request.json();

    if (!title || !description || !videoUrl || !categoryId) {
      return NextResponse.json(
        { error: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    const videoId = generateId();
    db.prepare(`
      INSERT INTO videos (id, title, description, video_url, thumbnail_url, category_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(videoId, title, description, videoUrl, thumbnailUrl || null, categoryId);

    return NextResponse.json(
      { message: 'Video berhasil ditambahkan', id: videoId },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating video:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan video' },
      { status: 500 }
    );
  }
}
