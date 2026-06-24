// app/api/teacher/gradebook/lesson/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { subjectId, groupId, date, startTime, endTime } = await request.json();

    if (!subjectId || !groupId || !date || !startTime || !endTime) {
      return new Response(JSON.stringify({ error: 'Заполните все обязательные поля' }), { status: 400 });
    }

    // Insert new lesson
    const result = await executeQuery(`
      INSERT INTO Lessons (SubjectId, GroupId, Date, StartTime, EndTime)
      OUTPUT INSERTED.Id
      VALUES (@subjectId, @groupId, @date, @startTime, @endTime)
    `, { subjectId, groupId, date, startTime, endTime });

    const newLessonId = result.recordset[0].Id;

    return new Response(JSON.stringify({ success: true, lessonId: newLessonId }), { status: 200 });
  } catch (err) {
    console.error('Failed to create lesson:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
