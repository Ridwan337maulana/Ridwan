import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const video = db.prepare(`
      SELECT v.*, c.name as category_name 
      FROM videos v 
      LEFT JOIN categories c ON v.category_id = c.id
      WHERE v.id = ?
    `).get(params.id);

    if (!video) {
      return NextResponse.json(
        { error: 'Video tidak ditemukan' },
        { status: 404 }
      );
    }

    // Increment views
    db.prepare('UPDATE videos SET views = views + 1 WHERE id = ?').run(params.id);

    return NextResponse.json(video);
  } catch (error) {
    console.error('Error fetching video:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data video' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { title, description, videoUrl, thumbnailUrl, categoryId } = await request.json();

    db.prepare(`
      UPDATE videos 
      SET title = ?, description = ?, video_url = ?, thumbnail_url = ?, category_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, description, videoUrl, thumbnailUrl || null, categoryId, params.id);

    return NextResponse.json({ message: 'Video berhasil diupdate' });
  } catch (error) {
    console.error('Error updating video:', error);
    return NextResponse.json(
      { error: 'Gagal mengupdate video' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    db.prepare('DELETE FROM videos WHERE id = ?').run(params.id);

    return NextResponse.json({ message: 'Video berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting video:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus video' },
      { status: 500 }
    );
  }
}
