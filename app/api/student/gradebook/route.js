// app/api/student/gradebook/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    // 1. Fetch all subjects where this student's group has lessons
    const subjectsRes = await executeQuery(`
      SELECT DISTINCT S.Id, S.Name
      FROM Subjects S
      JOIN Lessons L ON L.SubjectId = S.Id
      WHERE L.GroupId = @groupId
    `, { groupId: user.groupId });

    // 2. Fetch all lessons for this student's group
    const lessonsRes = await executeQuery(`
      SELECT L.Id, L.SubjectId, L.Date, L.StartTime, L.EndTime
      FROM Lessons L
      WHERE L.GroupId = @groupId
      ORDER BY L.Date ASC, L.StartTime ASC
    `, { groupId: user.groupId });

    // 3. Fetch all grades/absences for this student
    const gradesRes = await executeQuery(`
      SELECT G.LessonId, G.Grade, G.AbsenceType, G.LatenessMinutes, G.InputTime
      FROM Grades G
      WHERE G.StudentId = @studentId
    `, { studentId: user.id });

    // 4. Fetch syllabus/labs for progress details
    const syllabusRes = await executeQuery(`
      SELECT Syl.Id, Syl.SubjectId, Syl.Type, Syl.Title, Syl.Deadline,
             Sub.Grade AS SubGrade, Sub.SubmittedAt, Sub.FileUrl
      FROM Syllabus Syl
      LEFT JOIN LabSubmissions Sub ON Sub.SyllabusId = Syl.Id AND Sub.StudentId = @studentId
      WHERE Syl.SubjectId IN (
        SELECT DISTINCT L.SubjectId FROM Lessons L WHERE L.GroupId = @groupId
      )
    `, { studentId: user.id, groupId: user.groupId });

    return new Response(JSON.stringify({
      subjects: subjectsRes.recordset,
      lessons: lessonsRes.recordset,
      grades: gradesRes.recordset,
      syllabus: syllabusRes.recordset
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Student gradebook load error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
