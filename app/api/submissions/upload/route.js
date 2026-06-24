// app/api/submissions/upload/route.js
import { getCurrentUser } from '@/lib/auth';
import { writeFile } from 'fs/promises';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return new Response(JSON.stringify({ error: 'Файл не найден в запросе' }), { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save directory: public/uploads/labs/
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'labs');
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    // Unique filename to prevent overwrites
    const uniqueFilename = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
    const filePath = path.join(uploadDir, uniqueFilename);
    
    await writeFile(filePath, buffer);
    console.log(`Saved file to ${filePath}`);

    const fileUrl = `/uploads/labs/${uniqueFilename}`;

    return new Response(JSON.stringify({ 
      success: true, 
      fileUrl, 
      fileName: file.name 
    }), { status: 200 });
  } catch (err) {
    console.error('File upload failed:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера при загрузке' }), { status: 500 });
  }
}
