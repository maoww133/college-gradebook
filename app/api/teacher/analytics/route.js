// app/api/teacher/analytics/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'TEACHER') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get('groupId');

    if (!groupId) {
      // Just return groups list if no group selected
      const groupsRes = await executeQuery('SELECT Id, Name FROM Groups ORDER BY Name ASC');
      return new Response(JSON.stringify({ groups: groupsRes.recordset }), { status: 200 });
    }

    // 1. Fetch group student list and average grade of each
    const studentsRes = await executeQuery(`
      SELECT U.Id, U.FullName, 
             AVG(CAST(G.Grade AS FLOAT)) as AvgGrade
      FROM Users U
      LEFT JOIN Grades G ON G.StudentId = U.Id
      WHERE U.GroupId = @groupId AND U.Role = 'STUDENT' AND U.IsExpelled = 0
      GROUP BY U.Id, U.FullName
      ORDER BY AvgGrade DESC, U.FullName ASC
    `, { groupId });

    // 2. Fetch grade distribution counts (e.g. how many 5s, 4s, 3s, 2s in this group)
    const distributionRes = await executeQuery(`
      SELECT G.Grade, COUNT(*) as Count
      FROM Grades G
      JOIN Users U ON G.StudentId = U.Id
      WHERE U.GroupId = @groupId AND G.Grade IS NOT NULL AND U.IsExpelled = 0
      GROUP BY G.Grade
      ORDER BY G.Grade DESC
    `, { groupId });

    // 3. Fetch attendance stats (total classes, absences, lates)
    const attendanceRes = await executeQuery(`
      SELECT 
        SUM(CASE WHEN G.AbsenceType IS NULL AND G.Grade IS NOT NULL THEN 1 ELSE 0 END) as Present,
        SUM(CASE WHEN G.AbsenceType = 'ABSENT' THEN 1 ELSE 0 END) as Absent,
        SUM(CASE WHEN G.AbsenceType = 'LATE' THEN 1 ELSE 0 END) as Late
      FROM Grades G
      JOIN Users U ON G.StudentId = U.Id
      WHERE U.GroupId = @groupId AND U.IsExpelled = 0
    `, { groupId });

    // 4. Fetch grade trends over time (lessons dates and average group grade for that day)
    const trendRes = await executeQuery(`
      SELECT L.Date, AVG(CAST(G.Grade AS FLOAT)) as AvgGrade
      FROM Grades G
      JOIN Lessons L ON G.LessonId = L.Id
      JOIN Users U ON G.StudentId = U.Id
      WHERE U.GroupId = @groupId AND G.Grade IS NOT NULL AND U.IsExpelled = 0
      GROUP BY L.Date
      ORDER BY L.Date ASC
    `, { groupId });

    // 5. Fetch student detail profiles (for dropdown selection comparison)
    const studentGradesRes = await executeQuery(`
      SELECT G.StudentId, L.Date, G.Grade
      FROM Grades G
      JOIN Lessons L ON G.LessonId = L.Id
      JOIN Users U ON G.StudentId = U.Id
      WHERE U.GroupId = @groupId AND G.Grade IS NOT NULL AND U.IsExpelled = 0
    `, { groupId });

    return new Response(JSON.stringify({
      students: studentsRes.recordset,
      distribution: distributionRes.recordset,
      attendance: attendanceRes.recordset[0] || { Present: 0, Absent: 0, Late: 0 },
      trends: trendRes.recordset,
      studentGrades: studentGradesRes.recordset
    }), { status: 200 });
  } catch (err) {
    console.error('Analytics load error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
