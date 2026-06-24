// lib/mockDb.js
// In-memory mock database to fallback to if MS SQL Server is unavailable (e.g. on deployed serverless platforms)

let groups = [
  { Id: 1, Name: 'Т-391' },
  { Id: 2, Name: 'Т-392' },
  { Id: 3, Name: 'Т-393' }
];

let users = [
  { Id: 1, Username: 'teacher1', PasswordHash: 'password123', Role: 'TEACHER', FullName: 'Реут Евгений Сергеевич', GroupId: null, IsExpelled: false, IsNew: false },
  { Id: 2, Username: 'eva', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Яковлева Ева Руслановна', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 3, Username: 'ulyana', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Ивченко Ульяна Андреевна', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 4, Username: 'petr', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Иванов Иван Иванович', GroupId: 1, IsExpelled: false, IsNew: false },
  { Id: 5, Username: 'sidor', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Петров Петр Петрович', GroupId: 1, IsExpelled: true, IsNew: false },
  { Id: 6, Username: 'alexey', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Сидоров Сидор Сидорович', GroupId: 1, IsExpelled: false, IsNew: true },
  { Id: 7, Username: 'maria', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Кузнецова Мария Ивановна', GroupId: 2, IsExpelled: false, IsNew: false },
  { Id: 8, Username: 'kuznetsov', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Кузнецов Алексей Сергеевич', GroupId: 2, IsExpelled: false, IsNew: false },
  { Id: 9, Username: 'smirnov', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Смирнов Дмитрий Александрович', GroupId: 2, IsExpelled: false, IsNew: false },
  { Id: 10, Username: 'kovalev', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Ковалев Николай Васильевич', GroupId: 3, IsExpelled: false, IsNew: false },
  { Id: 11, Username: 'popova', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Попова Елена Игоревна', GroupId: 3, IsExpelled: false, IsNew: false },
  { Id: 12, Username: 'morozov', PasswordHash: 'password123', Role: 'STUDENT', FullName: 'Морозов Сергей Петрович', GroupId: 3, IsExpelled: false, IsNew: false }
];

let subjects = [
  { Id: 1, Name: 'Веб-разработка' },
  { Id: 2, Name: 'Базы данных' }
];

let syllabus = [
  { Id: 1, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 1: Основы HTML/CSS', Description: 'Создать адаптивный одностраничный сайт-визитку с использованием семантической разметки и Flexbox.', Deadline: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 2, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 2: JavaScript DOM и события', Description: 'Разработать интерактивную галерею изображений с поиском и фильтрацией на клиенте.', Deadline: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 3, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 3: Разработка веб-приложения на Next.js', Description: 'Создать полноценное веб-приложение электронного журнала.', Deadline: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: true },
  { Id: 4, SubjectId: 1, Type: 'THEORY', Title: 'Лекция 1: Введение в веб-технологии', Description: 'Основные понятия: клиенты, серверы, протоколы, DNS, HTTP/HTTPS.', Deadline: null, FileUrl: null, IsTeamWork: false },
  { Id: 5, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 1: Проектирование БД (ER-диаграммы)', Description: 'Спроектировать ER-диаграмму ER-модели предметной области "Библиотека".', Deadline: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 6, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 2: SQL запросы и DML', Description: 'Написать выборки, объединения, группировки и подзапросы на языке SQL.', Deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 7, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 4: Асинхронные запросы и REST API', Description: 'Разработать приложение для работы с публичным API с использованием async/await.', Deadline: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 8, SubjectId: 1, Type: 'LAB', Title: 'Лабораторная работа 5: Управление состоянием (Zustand)', Description: 'Реализовать глобальное хранилище состояния для корзины интернет-магазина.', Deadline: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 9, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 3: Индексы и оптимизация запросов', Description: 'Создать индексы для ускорения поиска и проанализировать план выполнения запроса.', Deadline: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false },
  { Id: 10, SubjectId: 2, Type: 'LAB', Title: 'Лабораторная работа 4: Хранимые процедуры и триггеры', Description: 'Разработать триггер для аудита изменений и хранимую процедуру для расчета статистики.', Deadline: new Date(Date.now() + 12 * 24 * 3600 * 1000).toISOString().split('T')[0], FileUrl: null, IsTeamWork: false }
];

let lessons = [
  // Group 1: Веб-разработка (SubjectId 1)
  { Id: 1, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 2, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 21 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 3, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 4, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 5, SubjectId: 1, GroupId: 1, Date: new Date().toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 6, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 7, SubjectId: 1, GroupId: 1, Date: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  
  // Group 1: Базы данных (SubjectId 2)
  { Id: 8, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 9, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 10, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 11, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 12, SubjectId: 2, GroupId: 1, Date: new Date().toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 13, SubjectId: 2, GroupId: 1, Date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },

  // Group 2: Веб-разработка (SubjectId 1)
  { Id: 14, SubjectId: 1, GroupId: 2, Date: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 15, SubjectId: 1, GroupId: 2, Date: new Date(Date.now() - 21 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 16, SubjectId: 1, GroupId: 2, Date: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 17, SubjectId: 1, GroupId: 2, Date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 18, SubjectId: 1, GroupId: 2, Date: new Date().toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 19, SubjectId: 1, GroupId: 2, Date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },

  // Group 2: Базы данных (SubjectId 2)
  { Id: 20, SubjectId: 2, GroupId: 2, Date: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 21, SubjectId: 2, GroupId: 2, Date: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 22, SubjectId: 2, GroupId: 2, Date: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 23, SubjectId: 2, GroupId: 2, Date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 24, SubjectId: 2, GroupId: 2, Date: new Date().toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 25, SubjectId: 2, GroupId: 2, Date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },

  // Group 3: Веб-разработка (SubjectId 1)
  { Id: 26, SubjectId: 1, GroupId: 3, Date: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 27, SubjectId: 1, GroupId: 3, Date: new Date(Date.now() - 21 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 28, SubjectId: 1, GroupId: 3, Date: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 29, SubjectId: 1, GroupId: 3, Date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 30, SubjectId: 1, GroupId: 3, Date: new Date().toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },
  { Id: 31, SubjectId: 1, GroupId: 3, Date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '08:30:00', EndTime: '10:00:00' },

  // Group 3: Базы данных (SubjectId 2)
  { Id: 32, SubjectId: 2, GroupId: 3, Date: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 33, SubjectId: 2, GroupId: 3, Date: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 34, SubjectId: 2, GroupId: 3, Date: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 35, SubjectId: 2, GroupId: 3, Date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 36, SubjectId: 2, GroupId: 3, Date: new Date().toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' },
  { Id: 37, SubjectId: 2, GroupId: 3, Date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0], StartTime: '10:15:00', EndTime: '11:45:00' }
];

let grades = [
  // --- Group 1 (Students 2, 3, 4, 5, 6) ---
  // Lesson 1 (Web-dev, Date -28d)
  { Id: 1, LessonId: 1, StudentId: 2, Grade: 9, AbsenceType: null },
  { Id: 2, LessonId: 1, StudentId: 3, Grade: 8, AbsenceType: null },
  { Id: 3, LessonId: 1, StudentId: 4, Grade: 5, AbsenceType: null },
  { Id: 4, LessonId: 1, StudentId: 5, Grade: null, AbsenceType: 'ABSENT' },
  // Lesson 2 (Web-dev, Date -21d)
  { Id: 5, LessonId: 2, StudentId: 2, Grade: 8, AbsenceType: null },
  { Id: 6, LessonId: 2, StudentId: 3, Grade: 7, AbsenceType: null },
  { Id: 7, LessonId: 2, StudentId: 4, Grade: 6, AbsenceType: null },
  { Id: 8, LessonId: 2, StudentId: 5, Grade: null, AbsenceType: 'LATE', LatenessMinutes: 15 },
  // Lesson 3 (Web-dev, Date -14d)
  { Id: 9, LessonId: 3, StudentId: 2, Grade: 10, AbsenceType: null },
  { Id: 10, LessonId: 3, StudentId: 3, Grade: 9, AbsenceType: null },
  { Id: 11, LessonId: 3, StudentId: 4, Grade: 5, AbsenceType: null },
  { Id: 12, LessonId: 3, StudentId: 6, Grade: 6, AbsenceType: null },
  // Lesson 4 (Web-dev, Date -7d)
  { Id: 13, LessonId: 4, StudentId: 2, Grade: 9, AbsenceType: null },
  { Id: 14, LessonId: 4, StudentId: 3, Grade: 10, AbsenceType: null },
  { Id: 15, LessonId: 4, StudentId: 4, Grade: null, AbsenceType: 'ABSENT' },
  { Id: 16, LessonId: 4, StudentId: 6, Grade: 7, AbsenceType: null },
  // Lesson 5 (Web-dev, Date Today)
  { Id: 17, LessonId: 5, StudentId: 2, Grade: 10, AbsenceType: null },
  { Id: 18, LessonId: 5, StudentId: 3, Grade: 8, AbsenceType: null },
  { Id: 19, LessonId: 5, StudentId: 4, Grade: 7, AbsenceType: null },
  { Id: 20, LessonId: 5, StudentId: 6, Grade: 8, AbsenceType: null },

  // Lesson 8 (DB, Date -25d)
  { Id: 21, LessonId: 8, StudentId: 2, Grade: 8, AbsenceType: null },
  { Id: 22, LessonId: 8, StudentId: 3, Grade: 9, AbsenceType: null },
  { Id: 23, LessonId: 8, StudentId: 4, Grade: 6, AbsenceType: null },
  { Id: 24, LessonId: 8, StudentId: 5, Grade: null, AbsenceType: 'LATE', LatenessMinutes: 10 },
  // Lesson 9 (DB, Date -18d)
  { Id: 25, LessonId: 9, StudentId: 2, Grade: 7, AbsenceType: null },
  { Id: 26, LessonId: 9, StudentId: 3, Grade: 10, AbsenceType: null },
  { Id: 27, LessonId: 9, StudentId: 4, Grade: 5, AbsenceType: null },
  { Id: 28, LessonId: 9, StudentId: 5, Grade: null, AbsenceType: 'ABSENT' },
  // Lesson 10 (DB, Date -11d)
  { Id: 29, LessonId: 10, StudentId: 2, Grade: 9, AbsenceType: null },
  { Id: 30, LessonId: 10, StudentId: 3, Grade: 8, AbsenceType: null },
  { Id: 31, LessonId: 10, StudentId: 4, Grade: 4, AbsenceType: null },
  { Id: 32, LessonId: 10, StudentId: 6, Grade: 7, AbsenceType: null },
  // Lesson 11 (DB, Date -5d)
  { Id: 33, LessonId: 11, StudentId: 2, Grade: 8, AbsenceType: null },
  { Id: 34, LessonId: 11, StudentId: 3, Grade: 9, AbsenceType: null },
  { Id: 35, LessonId: 11, StudentId: 4, Grade: 3, AbsenceType: null },
  { Id: 36, LessonId: 11, StudentId: 6, Grade: 6, AbsenceType: null },
  // Lesson 12 (DB, Date Today)
  { Id: 37, LessonId: 12, StudentId: 2, Grade: 10, AbsenceType: null },
  { Id: 38, LessonId: 12, StudentId: 3, Grade: 10, AbsenceType: null },
  { Id: 39, LessonId: 12, StudentId: 4, Grade: 5, AbsenceType: null },
  { Id: 40, LessonId: 12, StudentId: 6, Grade: 8, AbsenceType: null },

  // --- Group 2 (Students 7, 8, 9) ---
  // Lesson 14 (Web-dev, Date -28d)
  { Id: 41, LessonId: 14, StudentId: 7, Grade: 7, AbsenceType: null },
  { Id: 42, LessonId: 14, StudentId: 8, Grade: 4, AbsenceType: null },
  { Id: 43, LessonId: 14, StudentId: 9, Grade: 9, AbsenceType: null },
  // Lesson 15 (Web-dev, Date -21d)
  { Id: 44, LessonId: 15, StudentId: 7, Grade: 8, AbsenceType: null },
  { Id: 45, LessonId: 15, StudentId: 8, Grade: 5, AbsenceType: null },
  { Id: 46, LessonId: 15, StudentId: 9, Grade: 8, AbsenceType: null },
  // Lesson 16 (Web-dev, Date -14d)
  { Id: 47, LessonId: 16, StudentId: 7, Grade: 8, AbsenceType: null },
  { Id: 48, LessonId: 16, StudentId: 8, Grade: 6, AbsenceType: null },
  { Id: 49, LessonId: 16, StudentId: 9, Grade: 10, AbsenceType: null },
  // Lesson 17 (Web-dev, Date -7d)
  { Id: 50, LessonId: 17, StudentId: 7, Grade: 9, AbsenceType: null },
  { Id: 51, LessonId: 17, StudentId: 8, Grade: null, AbsenceType: 'ABSENT' },
  { Id: 52, LessonId: 17, StudentId: 9, Grade: 9, AbsenceType: null },
  // Lesson 18 (Web-dev, Date Today)
  { Id: 53, LessonId: 18, StudentId: 7, Grade: 10, AbsenceType: null },
  { Id: 54, LessonId: 18, StudentId: 8, Grade: 7, AbsenceType: null },
  { Id: 55, LessonId: 18, StudentId: 9, Grade: 10, AbsenceType: null },

  // Lesson 20 (DB, Date -25d)
  { Id: 56, LessonId: 20, StudentId: 7, Grade: 8, AbsenceType: null },
  { Id: 57, LessonId: 20, StudentId: 8, Grade: 5, AbsenceType: null },
  { Id: 58, LessonId: 20, StudentId: 9, Grade: 9, AbsenceType: null },
  // Lesson 21 (DB, Date -18d)
  { Id: 59, LessonId: 21, StudentId: 7, Grade: 7, AbsenceType: null },
  { Id: 60, LessonId: 21, StudentId: 8, Grade: 3, AbsenceType: null },
  { Id: 61, LessonId: 21, StudentId: 9, Grade: 10, AbsenceType: null },
  // Lesson 22 (DB, Date -11d)
  { Id: 62, LessonId: 22, StudentId: 7, Grade: 9, AbsenceType: null },
  { Id: 63, LessonId: 22, StudentId: 8, Grade: 6, AbsenceType: null },
  { Id: 64, LessonId: 22, StudentId: 9, Grade: 8, AbsenceType: null },
  // Lesson 23 (DB, Date -5d)
  { Id: 65, LessonId: 23, StudentId: 7, Grade: 8, AbsenceType: null },
  { Id: 66, LessonId: 23, StudentId: 8, Grade: 4, AbsenceType: null },
  { Id: 67, LessonId: 23, StudentId: 9, Grade: 9, AbsenceType: null },
  // Lesson 24 (DB, Date Today)
  { Id: 68, LessonId: 24, StudentId: 7, Grade: 10, AbsenceType: null },
  { Id: 69, LessonId: 24, StudentId: 8, Grade: 5, AbsenceType: null },
  { Id: 70, LessonId: 24, StudentId: 9, Grade: 10, AbsenceType: null },

  // --- Group 3 (Students 10, 11, 12) ---
  // Lesson 26 (Web-dev, Date -28d)
  { Id: 71, LessonId: 26, StudentId: 10, Grade: 4, AbsenceType: null },
  { Id: 72, LessonId: 26, StudentId: 11, Grade: 8, AbsenceType: null },
  { Id: 73, LessonId: 26, StudentId: 12, Grade: 2, AbsenceType: null },
  // Lesson 27 (Web-dev, Date -21d)
  { Id: 74, LessonId: 27, StudentId: 10, Grade: 5, AbsenceType: null },
  { Id: 75, LessonId: 27, StudentId: 11, Grade: 7, AbsenceType: null },
  { Id: 76, LessonId: 27, StudentId: 12, Grade: null, AbsenceType: 'ABSENT' },
  // Lesson 28 (Web-dev, Date -14d)
  { Id: 77, LessonId: 28, StudentId: 10, Grade: 8, AbsenceType: null },
  { Id: 78, LessonId: 28, StudentId: 11, Grade: 9, AbsenceType: null },
  { Id: 79, LessonId: 28, StudentId: 12, Grade: 3, AbsenceType: null },
  // Lesson 29 (Web-dev, Date -7d)
  { Id: 80, LessonId: 29, StudentId: 10, Grade: null, AbsenceType: 'LATE' },
  { Id: 81, LessonId: 29, StudentId: 11, Grade: 8, AbsenceType: null },
  { Id: 82, LessonId: 29, StudentId: 12, Grade: 1, AbsenceType: null },
  // Lesson 30 (Web-dev, Date Today)
  { Id: 83, LessonId: 30, StudentId: 10, Grade: 9, AbsenceType: null },
  { Id: 84, LessonId: 30, StudentId: 11, Grade: 9, AbsenceType: null },
  { Id: 85, LessonId: 30, StudentId: 12, Grade: 4, AbsenceType: null },

  // Lesson 32 (DB, Date -25d)
  { Id: 86, LessonId: 32, StudentId: 10, Grade: 5, AbsenceType: null },
  { Id: 87, LessonId: 32, StudentId: 11, Grade: 8, AbsenceType: null },
  { Id: 88, LessonId: 32, StudentId: 12, Grade: 3, AbsenceType: null },
  // Lesson 33 (DB, Date -18d)
  { Id: 89, LessonId: 33, StudentId: 10, Grade: 6, AbsenceType: null },
  { Id: 90, LessonId: 33, StudentId: 11, Grade: 7, AbsenceType: null },
  { Id: 91, LessonId: 33, StudentId: 12, Grade: 2, AbsenceType: null },
  // Lesson 34 (DB, Date -11d)
  { Id: 92, LessonId: 34, StudentId: 10, Grade: 8, AbsenceType: null },
  { Id: 93, LessonId: 34, StudentId: 11, Grade: 9, AbsenceType: null },
  { Id: 94, LessonId: 34, StudentId: 12, Grade: null, AbsenceType: 'ABSENT' },
  // Lesson 35 (DB, Date -5d)
  { Id: 95, LessonId: 35, StudentId: 10, Grade: 4, AbsenceType: null },
  { Id: 96, LessonId: 35, StudentId: 11, Grade: 8, AbsenceType: null },
  { Id: 97, LessonId: 35, StudentId: 12, Grade: 4, AbsenceType: null },
  // Lesson 36 (DB, Date Today)
  { Id: 98, LessonId: 36, StudentId: 10, Grade: 10, AbsenceType: null },
  { Id: 99, LessonId: 36, StudentId: 11, Grade: 10, AbsenceType: null },
  { Id: 100, LessonId: 36, StudentId: 12, Grade: 5, AbsenceType: null }
];

let submissions = [
  // Syllabus 1 (Lab 1: HTML/CSS)
  { Id: 1, SyllabusId: 1, StudentId: 2, FileUrl: '/uploads/labs/lab1_eva.zip', FileName: 'lab1_eva.zip', SubmittedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000), Grade: 10, Comment: 'Отличная верстка, адаптив работает корректно.', Teammates: null },
  { Id: 2, SyllabusId: 1, StudentId: 3, FileUrl: '/uploads/labs/lab1_ulyana.zip', FileName: 'lab1_ulyana.zip', SubmittedAt: new Date(Date.now() - 24 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошая работа, но сетка съезжает на экранах менее 360px.', Teammates: null },
  { Id: 3, SyllabusId: 1, StudentId: 4, FileUrl: '/uploads/labs/lab1_ivanov.zip', FileName: 'lab1_ivanov.zip', SubmittedAt: new Date(Date.now() - 23 * 24 * 3600 * 1000), Grade: 5, Comment: 'Много ошибок в разметке.', Teammates: null },
  { Id: 4, SyllabusId: 1, StudentId: 6, FileUrl: '/uploads/labs/lab1_sidorov.zip', FileName: 'lab1_sidorov.zip', SubmittedAt: new Date(Date.now() - 22 * 24 * 3600 * 1000), Grade: 7, Comment: 'Хорошо, принято.', Teammates: null },
  { Id: 5, SyllabusId: 1, StudentId: 7, FileUrl: '/uploads/labs/lab1_kuznetsova.zip', FileName: 'lab1_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 24 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошая работа, но код CSS можно структурировать лучше.', Teammates: null },
  { Id: 6, SyllabusId: 1, StudentId: 8, FileUrl: '/uploads/labs/lab1_kuznetsov.zip', FileName: 'lab1_kuznetsov.zip', SubmittedAt: new Date(Date.now() - 23 * 24 * 3600 * 1000), Grade: 6, Comment: 'Верстка не совсем адаптивная, но основы освоены.', Teammates: null },
  { Id: 7, SyllabusId: 1, StudentId: 9, FileUrl: '/uploads/labs/lab1_smirnov.zip', FileName: 'lab1_smirnov.zip', SubmittedAt: new Date(Date.now() - 22 * 24 * 3600 * 1000), Grade: 9, Comment: 'Прекрасный код и оформление!', Teammates: null },
  { Id: 8, SyllabusId: 1, StudentId: 10, FileUrl: '/uploads/labs/lab1_kovalev.zip', FileName: 'lab1_kovalev.zip', SubmittedAt: new Date(Date.now() - 24 * 24 * 3600 * 1000), Grade: 5, Comment: 'Есть критические ошибки в семантике HTML.', Teammates: null },
  { Id: 9, SyllabusId: 1, StudentId: 11, FileUrl: '/uploads/labs/lab1_popova.zip', FileName: 'lab1_popova.zip', SubmittedAt: new Date(Date.now() - 23 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошая работа, цвета подобраны отлично.', Teammates: null },
  { Id: 10, SyllabusId: 1, StudentId: 12, FileUrl: '/uploads/labs/lab1_morozov.zip', FileName: 'lab1_morozov.zip', SubmittedAt: new Date(Date.now() - 22 * 24 * 3600 * 1000), Grade: 2, Comment: 'Сайт не открывается, файлы повреждены. Пересдать!', Teammates: null },

  // Syllabus 2 (Lab 2: JS DOM)
  { Id: 11, SyllabusId: 2, StudentId: 2, FileUrl: '/uploads/labs/lab2_eva.zip', FileName: 'lab2_eva.zip', SubmittedAt: new Date(Date.now() - 15 * 24 * 3600 * 1000), Grade: 9, Comment: 'Хорошая интерактивность, правильное использование DOM API.', Teammates: null },
  { Id: 12, SyllabusId: 2, StudentId: 3, FileUrl: '/uploads/labs/lab2_ulyana.zip', FileName: 'lab2_ulyana.zip', SubmittedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000), Grade: 10, Comment: 'Идеально! Чистый код, отличная обработка событий.', Teammates: null },
  { Id: 13, SyllabusId: 2, StudentId: 4, FileUrl: '/uploads/labs/lab2_ivanov.zip', FileName: 'lab2_ivanov.zip', SubmittedAt: new Date(Date.now() - 13 * 24 * 3600 * 1000), Grade: 2, Comment: 'Работа не сдана вовремя, галерея не работает.', Teammates: null },
  { Id: 14, SyllabusId: 2, StudentId: 6, FileUrl: '/uploads/labs/lab2_sidorov.zip', FileName: 'lab2_sidorov.zip', SubmittedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошо сделано, события обрабатываются правильно.', Teammates: null },
  { Id: 15, SyllabusId: 2, StudentId: 7, FileUrl: '/uploads/labs/lab2_kuznetsova.zip', FileName: 'lab2_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000), Grade: 7, Comment: 'Интерактивность есть, но допущены ошибки в логике.', Teammates: null },
  { Id: 16, SyllabusId: 2, StudentId: 8, FileUrl: '/uploads/labs/lab2_kuznetsov.zip', FileName: 'lab2_kuznetsov.zip', SubmittedAt: new Date(Date.now() - 13 * 24 * 3600 * 1000), Grade: 5, Comment: 'С трудом работает фильтрация.', Teammates: null },
  { Id: 17, SyllabusId: 2, StudentId: 9, FileUrl: '/uploads/labs/lab2_smirnov.zip', FileName: 'lab2_smirnov.zip', SubmittedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000), Grade: 9, Comment: 'Отличный интерфейс и плавная анимация.', Teammates: null },
  { Id: 18, SyllabusId: 2, StudentId: 10, FileUrl: '/uploads/labs/lab2_kovalev.zip', FileName: 'lab2_kovalev.zip', SubmittedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000), Grade: 7, Comment: 'Базовый функционал выполнен.', Teammates: null },
  { Id: 19, SyllabusId: 2, StudentId: 11, FileUrl: '/uploads/labs/lab2_popova.zip', FileName: 'lab2_popova.zip', SubmittedAt: new Date(Date.now() - 13 * 24 * 3600 * 1000), Grade: 9, Comment: 'Качественная реализация.', Teammates: null },
  { Id: 20, SyllabusId: 2, StudentId: 12, FileUrl: '/uploads/labs/lab2_morozov.zip', FileName: 'lab2_morozov.zip', SubmittedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000), Grade: 3, Comment: 'Много багов, галерея ломается при поиске.', Teammates: null },

  // Syllabus 5 (Lab 1: DB ER-diagram)
  { Id: 21, SyllabusId: 5, StudentId: 2, FileUrl: '/uploads/labs/lab1_db_eva.zip', FileName: 'lab1_db_eva.zip', SubmittedAt: new Date(Date.now() - 20 * 24 * 3600 * 1000), Grade: 8, Comment: 'Схема спроектирована правильно.', Teammates: null },
  { Id: 22, SyllabusId: 5, StudentId: 3, FileUrl: '/uploads/labs/lab1_db_ulyana.zip', FileName: 'lab1_db_ulyana.zip', SubmittedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000), Grade: 9, Comment: 'Отличная ER-диаграмма.', Teammates: null },
  { Id: 23, SyllabusId: 5, StudentId: 4, FileUrl: '/uploads/labs/lab1_db_ivanov.zip', FileName: 'lab1_db_ivanov.zip', SubmittedAt: new Date(Date.now() - 18 * 24 * 3600 * 1000), Grade: 5, Comment: 'Слабая детализация связей.', Teammates: null },
  { Id: 24, SyllabusId: 5, StudentId: 6, FileUrl: '/uploads/labs/lab1_db_sidorov.zip', FileName: 'lab1_db_sidorov.zip', SubmittedAt: new Date(Date.now() - 17 * 24 * 3600 * 1000), Grade: 7, Comment: 'Спроектировано правильно.', Teammates: null },
  { Id: 25, SyllabusId: 5, StudentId: 7, FileUrl: '/uploads/labs/lab1_db_kuznetsova.zip', FileName: 'lab1_db_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000), Grade: 8, Comment: 'Схема в целом верна.', Teammates: null },
  { Id: 26, SyllabusId: 5, StudentId: 8, FileUrl: '/uploads/labs/lab1_db_kuznetsov.zip', FileName: 'lab1_db_kuznetsov.zip', SubmittedAt: new Date(Date.now() - 18 * 24 * 3600 * 1000), Grade: 4, Comment: 'Не выделены первичные ключи.', Teammates: null },
  { Id: 27, SyllabusId: 5, StudentId: 9, FileUrl: '/uploads/labs/lab1_db_smirnov.zip', FileName: 'lab1_db_smirnov.zip', SubmittedAt: new Date(Date.now() - 17 * 24 * 3600 * 1000), Grade: 9, Comment: 'Отличный анализ предметной области.', Teammates: null },
  { Id: 28, SyllabusId: 5, StudentId: 10, FileUrl: '/uploads/labs/lab1_db_kovalev.zip', FileName: 'lab1_db_kovalev.zip', SubmittedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000), Grade: 6, Comment: 'Связи один-ко-многим указаны неверно.', Teammates: null },
  { Id: 29, SyllabusId: 5, StudentId: 11, FileUrl: '/uploads/labs/lab1_db_popova.zip', FileName: 'lab1_db_popova.zip', SubmittedAt: new Date(Date.now() - 18 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошее проектирование.', Teammates: null },
  { Id: 30, SyllabusId: 5, StudentId: 12, FileUrl: '/uploads/labs/lab1_db_morozov.zip', FileName: 'lab1_db_morozov.zip', SubmittedAt: new Date(Date.now() - 17 * 24 * 3600 * 1000), Grade: 2, Comment: 'Диаграмма не соответствует заданию.', Teammates: null },

  // Syllabus 6 (Lab 2: DB SQL DML)
  { Id: 31, SyllabusId: 6, StudentId: 2, FileUrl: '/uploads/labs/lab2_db_eva.zip', FileName: 'lab2_db_eva.zip', SubmittedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000), Grade: 10, Comment: 'Запросы написаны оптимально.', Teammates: null },
  { Id: 32, SyllabusId: 6, StudentId: 3, FileUrl: '/uploads/labs/lab2_db_ulyana.zip', FileName: 'lab2_db_ulyana.zip', SubmittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошие запросы, но не все условия соблюдены.', Teammates: null },
  { Id: 33, SyllabusId: 6, StudentId: 7, FileUrl: '/uploads/labs/lab2_db_kuznetsova.zip', FileName: 'lab2_db_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000), Grade: 9, Comment: 'Все выборки работают корректно.', Teammates: null },
  { Id: 34, SyllabusId: 6, StudentId: 8, FileUrl: '/uploads/labs/lab2_db_kuznetsov.zip', FileName: 'lab2_db_kuznetsov.zip', SubmittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000), Grade: 5, Comment: 'Не работают подзапросы.', Teammates: null },
  { Id: 35, SyllabusId: 6, StudentId: 9, FileUrl: '/uploads/labs/lab2_db_smirnov.zip', FileName: 'lab2_db_smirnov.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 10, Comment: 'Прекрасные SQL запросы, использованы индексы.', Teammates: null },
  { Id: 36, SyllabusId: 6, StudentId: 10, FileUrl: '/uploads/labs/lab2_db_kovalev.zip', FileName: 'lab2_db_kovalev.zip', SubmittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошие результаты тестирования.', Teammates: null },
  { Id: 37, SyllabusId: 6, StudentId: 11, FileUrl: '/uploads/labs/lab2_db_popova.zip', FileName: 'lab2_db_popova.zip', SubmittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000), Grade: 9, Comment: 'Очень чистый SQL-код.', Teammates: null },
  { Id: 38, SyllabusId: 6, StudentId: 12, FileUrl: '/uploads/labs/lab2_db_morozov.zip', FileName: 'lab2_db_morozov.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 4, Comment: 'Запросы возвращают пустые наборы данных.', Teammates: null },

  // Syllabus 7 (Lab 4: Web API & Async)
  { Id: 39, SyllabusId: 7, StudentId: 2, FileUrl: '/uploads/labs/lab4_eva.zip', FileName: 'lab4_eva.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 9, Comment: 'Асинхронные запросы обработаны правильно.', Teammates: null },
  { Id: 40, SyllabusId: 7, StudentId: 3, FileUrl: '/uploads/labs/lab4_ulyana.zip', FileName: 'lab4_ulyana.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 9, Comment: 'Отличная обработка ошибок fetch.', Teammates: null },
  { Id: 41, SyllabusId: 7, StudentId: 7, FileUrl: '/uploads/labs/lab4_kuznetsova.zip', FileName: 'lab4_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 8, Comment: 'Хорошо работает загрузка данных.', Teammates: null },
  { Id: 42, SyllabusId: 7, StudentId: 9, FileUrl: '/uploads/labs/lab4_smirnov.zip', FileName: 'lab4_smirnov.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 9, Comment: 'Отличная интеграция с внешним API.', Teammates: null },
  { Id: 43, SyllabusId: 7, StudentId: 11, FileUrl: '/uploads/labs/lab4_popova.zip', FileName: 'lab4_popova.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 8, Comment: 'Корректная обработка промисов.', Teammates: null },

  // Syllabus 9 (Lab 3: DB Indexes)
  { Id: 44, SyllabusId: 9, StudentId: 2, FileUrl: '/uploads/labs/lab3_db_eva.zip', FileName: 'lab3_db_eva.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 8, Comment: 'Индексы созданы правильно.', Teammates: null },
  { Id: 45, SyllabusId: 9, StudentId: 3, FileUrl: '/uploads/labs/lab3_db_ulyana.zip', FileName: 'lab3_db_ulyana.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 10, Comment: 'Идеальный анализ планов запросов!', Teammates: null },
  { Id: 46, SyllabusId: 9, StudentId: 7, FileUrl: '/uploads/labs/lab3_db_kuznetsova.zip', FileName: 'lab3_db_kuznetsova.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 9, Comment: 'Производительность запросов выросла.', Teammates: null },
  { Id: 47, SyllabusId: 9, StudentId: 9, FileUrl: '/uploads/labs/lab3_db_smirnov.zip', FileName: 'lab3_db_smirnov.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 10, Comment: 'Потрясающий аналитический отчет.', Teammates: null },
  { Id: 48, SyllabusId: 9, StudentId: 11, FileUrl: '/uploads/labs/lab3_db_popova.zip', FileName: 'lab3_db_popova.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: 9, Comment: 'Правильно выбраны столбцы для индексов.', Teammates: null },

  // Ungraded / Awaiting check
  { Id: 49, SyllabusId: 3, StudentId: 2, FileUrl: '/uploads/labs/lab3_eva.zip', FileName: 'lab3_eva.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: null, Comment: null, Teammates: '3' },
  { Id: 50, SyllabusId: 3, StudentId: 3, FileUrl: '/uploads/labs/lab3_ulyana.zip', FileName: 'lab3_ulyana.zip', SubmittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000), Grade: null, Comment: null, Teammates: '2' },
  { Id: 51, SyllabusId: 10, StudentId: 7, FileUrl: '/uploads/labs/lab4_db_maria.zip', FileName: 'lab4_db_maria.zip', SubmittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000), Grade: null, Comment: null, Teammates: null },
  { Id: 52, SyllabusId: 10, StudentId: 9, FileUrl: '/uploads/labs/lab4_db_smirnov.zip', FileName: 'lab4_db_smirnov.zip', SubmittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000), Grade: null, Comment: null, Teammates: null }
];

let notifications = [
  { Id: 1, UserId: 2, Message: 'Вы получили оценку 10 за Лабораторную работу 1 по предмету Веб-разработка', IsRead: true, CreatedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000) },
  { Id: 2, UserId: 3, Message: 'Вы получили оценку 8 за Лабораторную работу 1 по предмету Веб-разработка', IsRead: false, CreatedAt: new Date(Date.now() - 24 * 24 * 3600 * 1000) }
];

export async function executeMockQuery(queryText, params = {}) {
  const sql = queryText.replace(/\s+/g, ' ').trim();

  // --- USERS QUERIES ---
  if (sql.includes('FROM Users WHERE Username = @username')) {
    const user = users.find(u => u.Username.toLowerCase() === params.username.toLowerCase());
    return { recordset: user ? [user] : [] };
  }
  if (sql.includes('FROM Users WHERE GroupId = @groupId AND Role = \'STUDENT\'')) {
    let list = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT');
    if (params.studentId) {
      list = list.filter(u => u.Id != params.studentId);
    }
    return { recordset: list };
  }
  if (sql.includes('SELECT Id, Username, FullName, IsExpelled, IsNew FROM Users WHERE GroupId = @groupId')) {
    const list = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT');
    return { recordset: list };
  }
  if (sql.includes('SELECT Id FROM Users WHERE Role = \'TEACHER\'')) {
    const list = users.filter(u => u.Role === 'TEACHER');
    return { recordset: list };
  }

  // --- GROUPS & METADATA ---
  if (sql === 'SELECT Id, Name FROM Groups ORDER BY Name ASC') {
    return { recordset: groups };
  }
  if (sql === 'SELECT Id, Name FROM Subjects ORDER BY Name ASC') {
    return { recordset: subjects };
  }

  // --- TIMETABLE ---
  if (sql.includes('FROM Lessons L') && params.groupId) {
    const list = lessons.filter(l => l.GroupId == params.groupId).map(l => {
      const subject = subjects.find(s => s.Id === l.SubjectId);
      const group = groups.find(g => g.Id === l.GroupId);
      return {
        ...l,
        SubjectName: subject?.Name || '',
        GroupName: group?.Name || ''
      };
    });
    return { recordset: list };
  }
  if (sql.includes('FROM Lessons L') && !params.groupId) {
    const list = lessons.map(l => {
      const subject = subjects.find(s => s.Id === l.SubjectId);
      const group = groups.find(g => g.Id === l.GroupId);
      return {
        ...l,
        SubjectName: subject?.Name || '',
        GroupName: group?.Name || ''
      };
    });
    return { recordset: list };
  }

  // --- LESSONS ---
  if (sql.includes('INSERT INTO Lessons')) {
    const id = lessons.length + 1;
    const newLesson = {
      Id: id,
      SubjectId: Number(params.subjectId),
      GroupId: Number(params.groupId),
      Date: params.date,
      StartTime: params.startTime,
      EndTime: params.endTime
    };
    lessons.push(newLesson);
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('SELECT Date, StartTime, EndTime, SubjectId FROM Lessons WHERE Id = @lessonId')) {
    const lesson = lessons.find(l => l.Id == params.lessonId);
    return { recordset: lesson ? [lesson] : [] };
  }

  // --- SUBJECT DETAILS ---
  if (sql.includes('FROM Subjects WHERE Id = @subjectId')) {
    const subj = subjects.find(s => s.Id == params.subjectId);
    return { recordset: subj ? [subj] : [] };
  }
  if (sql.includes('FROM Lessons L WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId')) {
    const list = lessons.filter(l => l.SubjectId == params.subjectId && l.GroupId == params.groupId);
    return { recordset: list };
  }
  if (sql.includes('SELECT DISTINCT S.Id, S.Name FROM Subjects S JOIN Lessons L ON L.SubjectId = S.Id WHERE L.GroupId = @groupId')) {
    const lessonSubjectIds = lessons.filter(l => l.GroupId == params.groupId).map(l => l.SubjectId);
    const list = subjects.filter(s => lessonSubjectIds.includes(s.Id));
    return { recordset: list };
  }

  // --- GRADES ---
  if (sql.includes('FROM Grades G JOIN Lessons L ON G.LessonId = L.Id WHERE L.SubjectId = @subjectId AND G.StudentId = @studentId')) {
    const list = grades.filter(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return lesson?.SubjectId == params.subjectId && g.StudentId == params.studentId;
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT G.Id, G.LessonId, G.StudentId, G.Grade, G.AbsenceType, G.InputTime FROM Grades G JOIN Lessons L ON G.LessonId = L.Id WHERE L.SubjectId = @subjectId AND L.GroupId = @groupId')) {
    const list = grades.filter(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return lesson?.SubjectId == params.subjectId && lesson?.GroupId == params.groupId;
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT G.LessonId, G.Grade, G.AbsenceType, G.InputTime FROM Grades G WHERE G.StudentId = @studentId')) {
    const list = grades.filter(g => g.StudentId == params.studentId);
    return { recordset: list };
  }
  if (sql.includes('SELECT Id FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId')) {
    const grade = grades.find(g => g.LessonId == params.lessonId && g.StudentId == params.studentId);
    return { recordset: grade ? [grade] : [] };
  }
  if (sql.includes('DELETE FROM Grades WHERE LessonId = @lessonId AND StudentId = @studentId')) {
    grades = grades.filter(g => !(g.LessonId == params.lessonId && g.StudentId == params.studentId));
    return { recordset: [] };
  }
  if (sql.includes('UPDATE Grades') && sql.includes('SET Grade = @grade')) {
    const grade = grades.find(g => g.LessonId == params.lessonId && g.StudentId == params.studentId);
    if (grade) {
      grade.Grade = params.grade !== null && params.grade !== undefined ? Number(params.grade) : null;
      grade.AbsenceType = params.absenceType;
      if (sql.includes('LatenessMinutes = NULL')) {
        grade.LatenessMinutes = null;
      } else {
        grade.LatenessMinutes = params.absenceType === 'LATE' && params.latenessMinutes !== undefined && params.latenessMinutes !== null ? Number(params.latenessMinutes) : null;
      }
    }
    return { recordset: [] };
  }
  if (sql.includes('INSERT INTO Grades')) {
    const id = grades.length + 1;
    grades.push({
      Id: id,
      LessonId: Number(params.lessonId),
      StudentId: Number(params.studentId),
      Grade: params.grade !== null && params.grade !== undefined ? Number(params.grade) : null,
      AbsenceType: params.absenceType,
      LatenessMinutes: params.absenceType === 'LATE' && params.latenessMinutes !== undefined && params.latenessMinutes !== null ? Number(params.latenessMinutes) : null
    });
    return { recordset: [] };
  }

  // --- SYLLABUS ---
  if (sql.includes('SELECT Id, SubjectId, Type, Title, Description, Deadline, FileUrl, IsTeamWork FROM Syllabus WHERE SubjectId = @subjectId')) {
    const list = syllabus.filter(s => s.SubjectId == params.subjectId);
    return { recordset: list };
  }
  if (sql.includes('SELECT S.Id, S.SubjectId, S.Type, S.Title, S.Description, S.Deadline, S.FileUrl, S.IsTeamWork, Subj.Name AS SubjectName FROM Syllabus S')) {
    const list = syllabus.filter(s => s.Id == params.syllabusId).map(s => {
      const subject = subjects.find(sub => sub.Id === s.SubjectId);
      return { ...s, SubjectName: subject?.Name || '' };
    });
    return { recordset: list };
  }
  if (sql.includes('FROM Syllabus Syl LEFT JOIN LabSubmissions Sub ON Sub.SyllabusId = Syl.Id AND Sub.StudentId = @studentId')) {
    const list = syllabus.map(s => {
      const sub = submissions.find(sub => sub.SyllabusId === s.Id && sub.StudentId == params.studentId);
      return {
        Id: s.Id,
        SubjectId: s.SubjectId,
        Type: s.Type,
        Title: s.Title,
        Deadline: s.Deadline,
        SubGrade: sub ? sub.Grade : null,
        SubmittedAt: sub ? sub.SubmittedAt : null,
        FileUrl: sub ? sub.FileUrl : null
      };
    });
    return { recordset: list };
  }
  if (sql.includes('INSERT INTO Syllabus')) {
    const id = syllabus.length + 1;
    syllabus.push({
      Id: id,
      SubjectId: Number(params.subjectId),
      Type: params.type,
      Title: params.title,
      Description: params.description,
      Deadline: params.dbDeadline,
      FileUrl: params.dbFileUrl,
      IsTeamWork: params.dbIsTeamWork == 1
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('DELETE FROM Syllabus WHERE Id = @id')) {
    syllabus = syllabus.filter(s => s.Id != params.id);
    return { recordset: [] };
  }

  // --- SUBMISSIONS ---
  if (sql.includes('SELECT Id, SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates FROM LabSubmissions WHERE SyllabusId = @syllabusId')) {
    const searchId = String(params.studentId);
    const sub = submissions.find(s => 
      s.SyllabusId == params.syllabusId && 
      (s.StudentId == params.studentId || (s.Teammates && s.Teammates.includes(searchId)))
    );
    return { recordset: sub ? [sub] : [] };
  }
  if (sql.includes('SELECT Id FROM LabSubmissions WHERE SyllabusId = @syllabusId')) {
    const searchId = String(params.studentId);
    const sub = submissions.find(s => 
      s.SyllabusId == params.syllabusId && 
      (s.StudentId == params.studentId || (s.Teammates && s.Teammates.includes(searchId)))
    );
    return { recordset: sub ? [sub] : [] };
  }
  if (sql.includes('INSERT INTO LabSubmissions')) {
    const id = submissions.length + 1;
    submissions.push({
      Id: id,
      SyllabusId: Number(params.syllabusId),
      StudentId: Number(params.studentId),
      FileUrl: params.fileUrl,
      FileName: params.fileName,
      SubmittedAt: new Date(),
      Grade: null,
      Comment: null,
      Teammates: params.teammates
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('UPDATE LabSubmissions SET FileUrl = @fileUrl')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      sub.FileUrl = params.fileUrl;
      sub.FileName = params.fileName;
      sub.Teammates = params.teammates;
      sub.Grade = null;
      sub.Comment = null;
      sub.SubmittedAt = new Date();
    }
    return { recordset: [] };
  }
  if (sql.includes('FROM LabSubmissions Sub JOIN Users U ON Sub.StudentId = U.Id')) {
    const list = submissions.map(sub => {
      const student = users.find(u => u.Id === sub.StudentId);
      const group = groups.find(g => g.Id === student?.GroupId);
      const syl = syllabus.find(s => s.Id === sub.SyllabusId);
      const subject = subjects.find(s => s.Id === syl?.SubjectId);
      return {
        ...sub,
        StudentName: student?.FullName || '',
        GroupName: group?.Name || '',
        LabTitle: syl?.Title || '',
        SubjectName: subject?.Name || ''
      };
    });
    return { recordset: list };
  }
  if (sql.includes('SELECT Sub.StudentId, Sub.Teammates, Syl.Title, Subj.Name AS SubjectName FROM LabSubmissions Sub')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      const syl = syllabus.find(s => s.Id === sub.SyllabusId);
      const subject = subjects.find(s => s.Id === syl?.SubjectId);
      return {
        recordset: [{
          StudentId: sub.StudentId,
          Teammates: sub.Teammates,
          Title: syl?.Title || '',
          SubjectName: subject?.Name || ''
        }]
      };
    }
    return { recordset: [] };
  }
  if (sql.includes('UPDATE LabSubmissions SET Grade = @grade, Comment = @comment')) {
    const sub = submissions.find(s => s.Id == params.submissionId);
    if (sub) {
      sub.Grade = params.grade !== null ? Number(params.grade) : null;
      sub.Comment = params.comment;
    }
    return { recordset: [] };
  }

  // --- NOTIFICATIONS ---
  if (sql.includes('INSERT INTO Notifications (UserId, Message, IsRead, CreatedAt) OUTPUT INSERTED.Id')) {
    const id = notifications.length + 1;
    notifications.push({
      Id: id,
      UserId: Number(params.userId),
      Message: params.message,
      IsRead: false,
      CreatedAt: new Date()
    });
    return { recordset: [{ Id: id }] };
  }
  if (sql.includes('SELECT Id, Message, IsRead, CreatedAt FROM Notifications WHERE UserId = @userId')) {
    const list = notifications.filter(n => n.UserId == params.userId).sort((a,b) => b.CreatedAt - a.CreatedAt);
    return { recordset: list };
  }
  if (sql.includes('UPDATE Notifications SET IsRead = 1 WHERE Id = @id')) {
    const n = notifications.find(item => item.Id == params.id && item.UserId == params.userId);
    if (n) n.IsRead = true;
    return { recordset: [] };
  }
  if (sql.includes('UPDATE Notifications SET IsRead = 1 WHERE UserId = @userId')) {
    notifications.forEach(n => {
      if (n.UserId == params.userId) n.IsRead = true;
    });
    return { recordset: [] };
  }

  // --- ANALYTICS ---
  if (sql.includes('AVG(CAST(G.Grade AS FLOAT)) as AvgGrade FROM Users U LEFT JOIN Grades G ON G.StudentId = U.Id WHERE U.GroupId = @groupId')) {
    const groupStudents = users.filter(u => u.GroupId == params.groupId && u.Role === 'STUDENT' && !u.IsExpelled);
    const list = groupStudents.map(student => {
      const studentGrades = grades.filter(g => g.StudentId === student.Id && g.Grade !== null).map(g => g.Grade);
      const avg = studentGrades.length > 0
        ? studentGrades.reduce((sum, g) => sum + g, 0) / studentGrades.length
        : null;
      return {
        Id: student.Id,
        FullName: student.FullName,
        AvgGrade: avg
      };
    }).sort((a,b) => (b.AvgGrade || 0) - (a.AvgGrade || 0));
    return { recordset: list };
  }
  if (sql.includes('SELECT G.Grade, COUNT(*) as Count FROM Grades G JOIN Users U ON G.StudentId = U.Id WHERE U.GroupId = @groupId')) {
    const counts = {};
    for(let i=0; i<=10; i++) counts[i] = 0;
    
    grades.forEach(g => {
      const student = users.find(u => u.Id === g.StudentId);
      if (student?.GroupId == params.groupId && g.Grade !== null && g.Grade !== undefined) {
        counts[g.Grade]++;
      }
    });
    const list = Object.entries(counts).map(([grade, count]) => ({ Grade: Number(grade), Count: count }));
    return { recordset: list };
  }
  if (sql.includes('SUM(CASE WHEN G.AbsenceType IS NULL AND G.Grade IS NOT NULL THEN 1 ELSE 0 END) as Present')) {
    let present = 0, absent = 0, late = 0;
    grades.forEach(g => {
      const student = users.find(u => u.Id === g.StudentId);
      if (student?.GroupId == params.groupId) {
        if (g.AbsenceType === 'ABSENT') absent++;
        else if (g.AbsenceType === 'LATE') late++;
        else if (g.Grade !== null) present++;
      }
    });
    return { recordset: [{ Present: present, Absent: absent, Late: late }] };
  }
  if (sql.includes('SELECT L.Date, AVG(CAST(G.Grade AS FLOAT)) as AvgGrade FROM Grades G JOIN Lessons L')) {
    const dates = Array.from(new Set(lessons.filter(l => l.GroupId == params.groupId).map(l => l.Date))).sort();
    const list = dates.map(date => {
      const dateLessonIds = lessons.filter(l => l.Date === date && l.GroupId == params.groupId).map(l => l.Id);
      const dateGrades = grades.filter(g => dateLessonIds.includes(g.LessonId) && g.Grade !== null).map(g => g.Grade);
      const avg = dateGrades.length > 0
        ? dateGrades.reduce((sum, g) => sum + g, 0) / dateGrades.length
        : null;
      return { Date: date, AvgGrade: avg };
    }).filter(item => item.AvgGrade !== null);
    return { recordset: list };
  }
  if (sql.includes('SELECT G.StudentId, L.Date, G.Grade FROM Grades G JOIN Lessons L')) {
    const list = grades.filter(g => {
      const student = users.find(u => u.Id === g.StudentId);
      return student?.GroupId == params.groupId && g.Grade !== null;
    }).map(g => {
      const lesson = lessons.find(l => l.Id === g.LessonId);
      return {
        StudentId: g.StudentId,
        Date: lesson?.Date || '',
        Grade: g.Grade
      };
    });
    return { recordset: list };
  }

  // Default fallback
  console.log('UNHANDLED MOCK QUERY:', sql, params);
  return { recordset: [] };
}
