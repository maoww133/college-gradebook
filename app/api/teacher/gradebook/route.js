// app/api/teacher/gradebook/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subjectId');
    const groupId = searchParams.get('groupId');

    if (!subjectId || !groupId) {
      return new Response(JSON.stringify({ error: 'Параметры subjectId и groupId обязательны' }), { status: 400 });
    }

    // 1. Fetch all students in the selected group
    const studentsRes = await executeQuery(`
      SELECT Id, Username, FullName, IsExpelled, IsNew
      FROM Users
      WHERE GroupId = @groupId AND Role = 'STUDENT'
      ORDER BY IsExpelled ASC, FullName ASC
    `, { groupId });

    // 2. Fetch all lessons for this subject and group
    const lessonsRes = await executeQuery(`
      SELECT Id, Date, StartTime, EndTime
      FROM Lessons
      WHERE SubjectId = @subjectId AND GroupId = @groupId
      ORDER BY Date ASC, StartTime ASC
    `, { subjectId, groupId });

    // 3. Fetch all grades/absences for these lessons
    const gradesRes = await executeQuery(`
      SELECT G.Id, G.LessonId, G.StudentId, G.Grade, G.AbsenceType, G.LatenessMinutes, G.InputTime
      FROM Grades G
      JOIN Lessons L ON G.LessonId = L.Id
      WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId
    `, { subjectId, groupId });

    return new Response(JSON.stringify({
      students: studentsRes.recordset,
      lessons: lessonsRes.recordset,
      grades: gradesRes.recordset
    }), { status: 200 });
  } catch (err) {
    console.error('Failed to load gradebook grid:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
