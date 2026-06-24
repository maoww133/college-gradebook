// app/api/teacher/gradebook/metadata/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const groupsRes = await executeQuery('SELECT Id, Name FROM Groups ORDER BY Name ASC');
    const subjectsRes = await executeQuery('SELECT Id, Name FROM Subjects ORDER BY Name ASC');

    return new Response(JSON.stringify({
      groups: groupsRes.recordset,
      subjects: subjectsRes.recordset
    }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
