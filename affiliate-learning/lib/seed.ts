import db from './db';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

function generateId() {
  return randomBytes(16).toString('hex');
}

export async function seedDatabase() {
  try {
    // Check if admin already exists
    const existingAdmin = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@affiliate.com');
    
    if (!existingAdmin) {
      // Create admin user
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminId = generateId();
      
      db.prepare(`
        INSERT INTO users (id, name, email, password, role)
        VALUES (?, ?, ?, ?, ?)
      `).run(adminId, 'Admin', 'admin@affiliate.com', hashedPassword, 'admin');

      console.log('✅ Admin user created: admin@affiliate.com / admin123');
    }

    // Check if categories exist
    const existingCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
    
    if (existingCategories.count === 0) {
      // Create default categories
      const categories = [
        { id: generateId(), name: 'Dasar Affiliate', type: 'video' },
        { id: generateId(), name: 'Cara Promosi', type: 'video' },
        { id: generateId(), name: 'Cara Membuat Konten', type: 'video' },
        { id: generateId(), name: 'Tools Affiliate', type: 'video' },
        { id: generateId(), name: 'Strategi Penjualan', type: 'video' },
        { id: generateId(), name: 'Tips & Trik', type: 'article' },
        { id: generateId(), name: 'Panduan Pemula', type: 'article' },
      ];

      const insertCategory = db.prepare('INSERT INTO categories (id, name, type) VALUES (?, ?, ?)');
      
      for (const cat of categories) {
        insertCategory.run(cat.id, cat.name, cat.type);
      }

      console.log('✅ Default categories created');

      // Create sample videos
      const videoCategory = categories[0].id; // Dasar Affiliate
      const sampleVideos = [
        {
          id: generateId(),
          title: 'Apa Itu Affiliate Marketing?',
          description: 'Pengenalan dasar tentang affiliate marketing dan bagaimana cara kerjanya. Video ini cocok untuk pemula yang baru memulai.',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop',
          categoryId: videoCategory,
        },
        {
          id: generateId(),
          title: 'Cara Memilih Produk Affiliate',
          description: 'Panduan lengkap memilih produk affiliate yang tepat untuk dipromosikan dan menghasilkan komisi maksimal.',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          thumbnailUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=450&fit=crop',
          categoryId: categories[1].id,
        },
        {
          id: generateId(),
          title: 'Strategi Konten untuk Affiliate',
          description: 'Belajar membuat konten yang menarik dan efektif untuk meningkatkan konversi affiliate marketing Anda.',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          thumbnailUrl: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&h=450&fit=crop',
          categoryId: categories[2].id,
        },
      ];

      const insertVideo = db.prepare(`
        INSERT INTO videos (id, title, description, video_url, thumbnail_url, category_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const video of sampleVideos) {
        insertVideo.run(
          video.id,
          video.title,
          video.description,
          video.videoUrl,
          video.thumbnailUrl,
          video.categoryId
        );
      }

      console.log('✅ Sample videos created');

      // Create sample articles
      const articleCategory = categories[5].id; // Tips & Trik
      const sampleArticles = [
        {
          id: generateId(),
          title: '5 Tips Sukses Affiliate Marketing untuk Pemula',
          content: `
# 5 Tips Sukses Affiliate Marketing untuk Pemula

Affiliate marketing adalah salah satu cara terbaik untuk menghasilkan passive income. Berikut adalah 5 tips yang akan membantu Anda sukses:

## 1. Pilih Niche yang Tepat
Fokus pada niche yang Anda pahami dan minati. Ini akan membuat konten Anda lebih autentik dan menarik.

## 2. Bangun Kepercayaan dengan Audience
Jangan hanya fokus pada penjualan. Berikan value dan bangun hubungan dengan audience Anda.

## 3. Gunakan Multiple Platform
Jangan hanya bergantung pada satu platform. Manfaatkan blog, social media, dan email marketing.

## 4. Analisis dan Optimasi
Selalu track performa Anda dan lakukan optimasi berdasarkan data.

## 5. Konsisten dan Sabar
Sukses tidak datang dalam semalam. Tetap konsisten dan terus belajar.
          `,
          categoryId: articleCategory,
        },
        {
          id: generateId(),
          title: 'Kesalahan Umum dalam Affiliate Marketing',
          content: `
# Kesalahan Umum dalam Affiliate Marketing

Hindari kesalahan-kesalahan ini agar affiliate marketing Anda lebih efektif:

## 1. Terlalu Banyak Promosi
Jangan spam link affiliate di setiap postingan. Fokus pada memberikan value.

## 2. Tidak Memahami Produk
Selalu gunakan atau pahami produk sebelum merekomendasikannya.

## 3. Mengabaikan SEO
SEO sangat penting untuk mendatangkan traffic organik jangka panjang.

## 4. Tidak Diversifikasi
Jangan bergantung pada satu produk atau program affiliate saja.
          `,
          categoryId: articleCategory,
        },
      ];

      const insertArticle = db.prepare(`
        INSERT INTO articles (id, title, content, category_id)
        VALUES (?, ?, ?, ?)
      `);

      for (const article of sampleArticles) {
        insertArticle.run(article.id, article.title, article.content, article.categoryId);
      }

      console.log('✅ Sample articles created');
    }

    console.log('✅ Database seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
}
