// app/api/student/subject/[id]/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { id: subjectId } = params;

    // 1. Fetch subject details
    const subjectRes = await executeQuery('SELECT Id, Name FROM Subjects WHERE Id = @subjectId', { subjectId });
    const subject = subjectRes.recordset[0];
    if (!subject) {
      return new Response(JSON.stringify({ error: 'Предмет не найден' }), { status: 404 });
    }

    // 2. Fetch all lessons for this subject and student's group
    const lessonsRes = await executeQuery(`
      SELECT L.Id, L.Date, L.StartTime, L.EndTime
      FROM Lessons L
      WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId
      ORDER BY L.Date ASC, L.StartTime ASC
    `, { subjectId, groupId: user.groupId });

    // 3. Fetch grades for these lessons
    const gradesRes = await executeQuery(`
      SELECT G.LessonId, G.Grade, G.AbsenceType, G.LatenessMinutes, G.InputTime
      FROM Grades G
      JOIN Lessons L ON G.LessonId = L.Id
      WHERE L.SubjectId = @subjectId AND G.StudentId = @studentId
    `, { subjectId, studentId: user.id });

    // 4. Fetch syllabus items for this subject along with submissions
    const syllabusRes = await executeQuery(`
      SELECT Syl.Id, Syl.Type, Syl.Title, Syl.Description, Syl.Deadline, Syl.FileUrl, Syl.IsTeamWork,
             Sub.Id AS SubmissionId, Sub.Grade AS SubGrade, Sub.SubmittedAt, Sub.FileUrl AS SubFileUrl, Sub.FileName AS SubFileName
      FROM Syllabus Syl
      LEFT JOIN LabSubmissions Sub ON Sub.SyllabusId = Syl.Id AND Sub.StudentId = @studentId
      WHERE Syl.SubjectId = @subjectId
      ORDER BY Syl.Id ASC
    `, { subjectId, studentId: user.id });

    return new Response(JSON.stringify({
      subject,
      lessons: lessonsRes.recordset,
      grades: gradesRes.recordset,
      syllabus: syllabusRes.recordset
    }), { status: 200 });
  } catch (err) {
    console.error('Subject detail load error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
