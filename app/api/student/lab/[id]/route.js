// app/api/student/lab/[id]/route.js
import { getCurrentUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return new Response(JSON.stringify({ error: 'Не авторизован' }), { status: 401 });
    }

    const { id: syllabusId } = params;

    // 1. Fetch lab details
    const syllabusRes = await executeQuery(`
      SELECT S.Id, S.SubjectId, S.Type, S.Title, S.Description, S.Deadline, S.FileUrl, S.IsTeamWork, Subj.Name AS SubjectName
      FROM Syllabus S
      JOIN Subjects Subj ON S.SubjectId = Subj.Id
      WHERE S.Id = @syllabusId
    `, { syllabusId });
    
    const lab = syllabusRes.recordset[0];
    if (!lab) {
      return new Response(JSON.stringify({ error: 'Лабораторная работа не найдена' }), { status: 404 });
    }

    // 2. Fetch teammates list (other students in the same group, excluding current student)
    const classmatesRes = await executeQuery(`
      SELECT Id, FullName FROM Users
      WHERE GroupId = @groupId AND Role = 'STUDENT' AND Id <> @studentId AND IsExpelled = 0
      ORDER BY FullName ASC
    `, { groupId: user.groupId, studentId: user.id });

    // 3. Fetch submission details (individual or team submission)
    const searchPattern = `%"${user.id}"%`; // JSON-formatted search
    const searchPatternAlt = `%[${user.id}]%`; // fallback search
    const searchPatternRaw = `%${user.id}%`;

    const submissionRes = await executeQuery(`
      SELECT Id, SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates
      FROM LabSubmissions
      WHERE SyllabusId = @syllabusId AND (
        StudentId = @studentId 
        OR Teammates LIKE @pattern 
        OR Teammates LIKE @patternAlt 
        OR Teammates LIKE @patternRaw
      )
    `, { 
      syllabusId, 
      studentId: user.id, 
      pattern: searchPattern, 
      patternAlt: searchPatternAlt,
      patternRaw: searchPatternRaw
    });

    const submission = submissionRes.recordset[0] || null;

    // 4. Fetch comments if a submission exists (comments are returned directly in submission.Comment)
    let comments = [];

    return new Response(JSON.stringify({
      lab,
      classmates: classmatesRes.recordset,
      submission
    }), { status: 200 });
  } catch (err) {
    console.error('Lab detail error:', err);
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка сервера' }), { status: 500 });
  }
}
