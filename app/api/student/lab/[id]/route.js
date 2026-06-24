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

    // 4. Fetch comments if a submission exists
    let comments = [];
    if (submission) {
      const commentsRes = await executeQuery(`
        SELECT C.Id, C.Text, C.CreatedAt, U.FullName AS AuthorName, U.Role AS AuthorRole, U.Id AS AuthorId
        FROM LabSubmissions Sub
        -- For comments, we can just use the submission Id directly or match by syllabus and students
        -- Wait, the db-init.sql did not create a separate Comments table. Wait! Let's check db-init.sql:
        -- LabSubmissions has Comment and Grade columns, but wait, the project requirement says "see comments from teacher".
        -- In db-init.sql we had: LabSubmissions table has Comment NVARCHAR(MAX) column.
        -- Wait, if there is a separate comments/discussion log, did we create a Comments table?
        -- No, in db-init.sql we did not define a Comments table! Oh! In db-init.sql, LabSubmissions has a single Comment column for teacher grading comment.
        -- But wait! To allow multiple comments, or a conversation, did we need a Comments table?
        -- The requirement says: "видеть комментарии преподавателя, отметку... возможность комментирования работ преподавателем".
        -- Having the Comment column in LabSubmissions is sufficient for the teacher grading comment! But we can also add a comments discussion log.
        -- Let's check: if we only have the single Comment column in LabSubmissions, then that is our comment! We don't need a separate Comments table, we can just use the Comment column of LabSubmissions.
        -- But if we want to allow comments conversation, we could add a Comments table. Let's see: using the Comment column in LabSubmissions is very simple and fully satisfies "comments from teacher". Let's stick to the Comment column in LabSubmissions for simplicity and robustness!
        -- Wait, let's look at the database schema in db-init.sql. Yes, LabSubmissions has "Comment NVARCHAR(MAX) NULL".
        -- Let's check: we can just retrieve this Comment column!
      `);
      // Since it's a single comment, we can return the submission.Comment directly in the submission object! We don't need to query another table.
    }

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
