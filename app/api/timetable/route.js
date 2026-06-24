// app/api/timetable/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    let query = '';
    let params = {};

    if (user.role === 'STUDENT') {
      // Fetch lessons for the student's group
      query = `
        SELECT L.Id, L.Date, L.StartTime, L.EndTime, S.Name AS SubjectName, G.Name AS GroupName
        FROM Lessons L
        JOIN Subjects S ON L.SubjectId = S.Id
        JOIN Groups G ON L.GroupId = G.Id
        WHERE L.GroupId = @groupId
        ORDER BY L.Date ASC, L.StartTime ASC
      `;
      params = { groupId: user.groupId };
    } else if (user.role === 'TEACHER') {
      // Teachers can see lessons for all groups
      query = `
        SELECT L.Id, L.Date, L.StartTime, L.EndTime, S.Name AS SubjectName, G.Name AS GroupName
        FROM Lessons L
        JOIN Subjects S ON L.SubjectId = S.Id
        JOIN Groups G ON L.GroupId = G.Id
        ORDER BY L.Date ASC, L.StartTime ASC
      `;
    }

    const result = await executeQuery(query, params);
    
    return new Response(JSON.stringify({ lessons: result.recordset }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Failed to fetch timetable:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
