-- SQL Server Database Initialization for Gradebook

USE master;
GO

-- Create database if it doesn't exist
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'Gradebook')
BEGIN
    CREATE DATABASE Gradebook;
END
GO

USE Gradebook;
GO

-- Drop tables if they exist to allow clean re-runs
IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.LabSubmissions', 'U') IS NOT NULL DROP TABLE dbo.LabSubmissions;
IF OBJECT_ID('dbo.Syllabus', 'U') IS NOT NULL DROP TABLE dbo.Syllabus;
IF OBJECT_ID('dbo.Grades', 'U') IS NOT NULL DROP TABLE dbo.Grades;
IF OBJECT_ID('dbo.Lessons', 'U') IS NOT NULL DROP TABLE dbo.Lessons;
IF OBJECT_ID('dbo.Subjects', 'U') IS NOT NULL DROP TABLE dbo.Subjects;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Groups', 'U') IS NOT NULL DROP TABLE dbo.Groups;
GO

-- Create Groups Table
CREATE TABLE Groups (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(50) NOT NULL UNIQUE
);

-- Create Users Table
CREATE TABLE Users (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    Role NVARCHAR(20) NOT NULL CHECK (Role IN ('STUDENT', 'TEACHER')),
    FullName NVARCHAR(100) NOT NULL,
    GroupId INT FOREIGN KEY REFERENCES Groups(Id) ON DELETE SET NULL,
    IsExpelled BIT NOT NULL DEFAULT 0,
    IsNew BIT NOT NULL DEFAULT 1
);

-- Create Subjects Table
CREATE TABLE Subjects (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL UNIQUE
);

-- Create Lessons Table
CREATE TABLE Lessons (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    SubjectId INT FOREIGN KEY REFERENCES Subjects(Id) ON DELETE CASCADE,
    GroupId INT FOREIGN KEY REFERENCES Groups(Id) ON DELETE CASCADE,
    Date DATE NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL
);

-- Create Grades Table
CREATE TABLE Grades (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    LessonId INT FOREIGN KEY REFERENCES Lessons(Id) ON DELETE CASCADE,
    StudentId INT FOREIGN KEY REFERENCES Users(Id) ON DELETE NO ACTION,
    Grade INT CHECK (Grade BETWEEN 0 AND 10),
    AbsenceType NVARCHAR(20) CHECK (AbsenceType IN ('ABSENT', 'LATE')),
    LatenessMinutes INT NULL,
    InputTime DATETIME NOT NULL DEFAULT GETDATE()
);

-- Create Syllabus Table
CREATE TABLE Syllabus (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    SubjectId INT FOREIGN KEY REFERENCES Subjects(Id) ON DELETE CASCADE,
    Type NVARCHAR(20) NOT NULL CHECK (Type IN ('LAB', 'THEORY', 'PRACTICE', 'TEST')),
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    Deadline DATE NULL,
    FileUrl NVARCHAR(500) NULL,
    IsTeamWork BIT NOT NULL DEFAULT 0
);

-- Create LabSubmissions Table
CREATE TABLE LabSubmissions (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    SyllabusId INT FOREIGN KEY REFERENCES Syllabus(Id) ON DELETE CASCADE,
    StudentId INT FOREIGN KEY REFERENCES Users(Id) ON DELETE NO ACTION,
    FileUrl NVARCHAR(500) NOT NULL,
    FileName NVARCHAR(255) NOT NULL,
    SubmittedAt DATETIME NOT NULL DEFAULT GETDATE(),
    Grade INT CHECK (Grade BETWEEN 0 AND 10),
    Comment NVARCHAR(MAX) NULL,
    Teammates NVARCHAR(MAX) NULL
);

-- Create Notifications Table
CREATE TABLE Notifications (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT FOREIGN KEY REFERENCES Users(Id) ON DELETE CASCADE,
    Message NVARCHAR(500) NOT NULL,
    IsRead BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- Seed Data

-- 1. Seed Groups
INSERT INTO Groups (Name) VALUES (N'Т-391');
INSERT INTO Groups (Name) VALUES (N'Т-392');
INSERT INTO Groups (Name) VALUES (N'Т-393');

-- 2. Seed Users
-- Passwords: all passwords are 'password123'
INSERT INTO Users (Username, PasswordHash, Role, FullName, GroupId, IsExpelled, IsNew) VALUES 
(N'teacher1', N'password123', N'TEACHER', N'Реут Евгений Сергеевич', NULL, 0, 0),
(N'eva', N'password123', N'STUDENT', N'Яковлева Ева Руслановна', 1, 0, 0),
(N'ulyana', N'password123', N'STUDENT', N'Ивченко Ульяна Андреевна', 1, 0, 0),
(N'petr', N'password123', N'STUDENT', N'Иванов Иван Иванович', 1, 0, 0),
(N'sidor', N'password123', N'STUDENT', N'Петров Петр Петрович', 1, 1, 0),
(N'alexey', N'password123', N'STUDENT', N'Сидоров Сидор Сидорович', 1, 0, 1),
(N'maria', N'password123', N'STUDENT', N'Кузнецова Мария Ивановна', 2, 0, 0),
(N'kuznetsov', N'password123', N'STUDENT', N'Кузнецов Алексей Сергеевич', 2, 0, 0),
(N'smirnov', N'password123', N'STUDENT', N'Смирнов Дмитрий Александрович', 2, 0, 0),
(N'kovalev', N'password123', N'STUDENT', N'Ковалев Николай Васильевич', 3, 0, 0),
(N'popova', N'password123', N'STUDENT', N'Попова Елена Игоревна', 3, 0, 0),
(N'morozov', N'password123', N'STUDENT', N'Морозов Сергей Петрович', 3, 0, 0);

-- Update Sidor to be Expelled
UPDATE Users SET IsExpelled = 1 WHERE Username = N'sidor';

-- 3. Seed Subjects
INSERT INTO Subjects (Name) VALUES (N'Веб-разработка');
INSERT INTO Subjects (Name) VALUES (N'Базы данных');

-- 4. Seed Syllabus
INSERT INTO Syllabus (SubjectId, Type, Title, Description, Deadline, FileUrl, IsTeamWork) VALUES
(1, N'LAB', N'Лабораторная работа 1: Основы HTML/CSS', N'Создать адаптивный одностраничный сайт-визитку с использованием семантической разметки и Flexbox.', CONVERT(DATE, DATEADD(day, -10, GETDATE())), NULL, 0),
(1, N'LAB', N'Лабораторная работа 2: JavaScript DOM и события', N'Разработать интерактивную галерею изображений с поиском и фильтрацией на клиенте.', CONVERT(DATE, DATEADD(day, -3, GETDATE())), NULL, 0),
(1, N'LAB', N'Лабораторная работа 3: Разработка веб-приложения на Next.js', N'Создать полноценное веб-приложение электронного журнала.', CONVERT(DATE, DATEADD(day, 7, GETDATE())), NULL, 1),
(1, N'THEORY', N'Лекция 1: Введение в веб-технологии', N'Основные понятия: клиенты, серверы, протоколы, DNS, HTTP/HTTPS.', NULL, NULL, 0),
(2, N'LAB', N'Лабораторная работа 1: Проектирование БД (ER-диаграммы)', N'Спроектировать ER-диаграмму предметной области "Библиотека".', CONVERT(DATE, DATEADD(day, -5, GETDATE())), NULL, 0),
(2, N'LAB', N'Лабораторная работа 2: SQL запросы и DML', N'Написать выборки, объединения, группировки и подзапросы на языке SQL.', CONVERT(DATE, DATEADD(day, 5, GETDATE())), NULL, 0),
(1, N'LAB', N'Лабораторная работа 4: Асинхронные запросы и REST API', N'Разработать приложение для работы с публичным API с использованием async/await.', CONVERT(DATE, DATEADD(day, -1, GETDATE())), NULL, 0),
(1, N'LAB', N'Лабораторная работа 5: Управление состоянием (Zustand)', N'Реализовать глобальное хранилище состояния для корзины интернет-магазина.', CONVERT(DATE, DATEADD(day, 10, GETDATE())), NULL, 0),
(2, N'LAB', N'Лабораторная работа 3: Индексы и оптимизация запросов', N'Создать индексы для ускорения поиска и проанализировать план выполнения запроса.', CONVERT(DATE, DATEADD(day, -2, GETDATE())), NULL, 0),
(2, N'LAB', N'Лабораторная работа 4: Хранимые процедуры и триггеры', N'Разработать триггер для аудита изменений и хранимую процедуру для расчета статистики.', CONVERT(DATE, DATEADD(day, 12, GETDATE())), NULL, 0);

-- 5. Seed Lessons
DECLARE @Today DATE = CONVERT(DATE, GETDATE());

INSERT INTO Lessons (SubjectId, GroupId, Date, StartTime, EndTime) VALUES
-- Group 1: Веб-разработка (Subject 1)
(1, 1, DATEADD(day, -28, @Today), '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, -21, @Today), '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, -14, @Today), '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, -7, @Today), '08:30:00', '10:00:00'),
(1, 1, @Today, '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, 7, @Today), '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, 14, @Today), '08:30:00', '10:00:00'),

-- Group 1: Базы данных (Subject 2)
(2, 1, DATEADD(day, -25, @Today), '10:15:00', '11:45:00'),
(2, 1, DATEADD(day, -18, @Today), '10:15:00', '11:45:00'),
(2, 1, DATEADD(day, -11, @Today), '10:15:00', '11:45:00'),
(2, 1, DATEADD(day, -5, @Today), '10:15:00', '11:45:00'),
(2, 1, @Today, '10:15:00', '11:45:00'),
(2, 1, DATEADD(day, 5, @Today), '10:15:00', '11:45:00'),

-- Group 2: Веб-разработка (Subject 1)
(1, 2, DATEADD(day, -28, @Today), '08:30:00', '10:00:00'),
(1, 2, DATEADD(day, -21, @Today), '08:30:00', '10:00:00'),
(1, 2, DATEADD(day, -14, @Today), '08:30:00', '10:00:00'),
(1, 2, DATEADD(day, -7, @Today), '08:30:00', '10:00:00'),
(1, 2, @Today, '08:30:00', '10:00:00'),
(1, 2, DATEADD(day, 7, @Today), '08:30:00', '10:00:00'),

-- Group 2: Базы данных (Subject 2)
(2, 2, DATEADD(day, -25, @Today), '10:15:00', '11:45:00'),
(2, 2, DATEADD(day, -18, @Today), '10:15:00', '11:45:00'),
(2, 2, DATEADD(day, -11, @Today), '10:15:00', '11:45:00'),
(2, 2, DATEADD(day, -5, @Today), '10:15:00', '11:45:00'),
(2, 2, @Today, '10:15:00', '11:45:00'),
(2, 2, DATEADD(day, 5, @Today), '10:15:00', '11:45:00'),

-- Group 3: Веб-разработка (Subject 1)
(1, 3, DATEADD(day, -28, @Today), '08:30:00', '10:00:00'),
(1, 3, DATEADD(day, -21, @Today), '08:30:00', '10:00:00'),
(1, 3, DATEADD(day, -14, @Today), '08:30:00', '10:00:00'),
(1, 3, DATEADD(day, -7, @Today), '08:30:00', '10:00:00'),
(1, 3, @Today, '08:30:00', '10:00:00'),
(1, 3, DATEADD(day, 7, @Today), '08:30:00', '10:00:00'),

-- Group 3: Базы данных (Subject 2)
(2, 3, DATEADD(day, -25, @Today), '10:15:00', '11:45:00'),
(2, 3, DATEADD(day, -18, @Today), '10:15:00', '11:45:00'),
(2, 3, DATEADD(day, -11, @Today), '10:15:00', '11:45:00'),
(2, 3, DATEADD(day, -5, @Today), '10:15:00', '11:45:00'),
(2, 3, @Today, '10:15:00', '11:45:00'),
(2, 3, DATEADD(day, 5, @Today), '10:15:00', '11:45:00');

-- 6. Seed Grades
INSERT INTO Grades (LessonId, StudentId, Grade, AbsenceType) VALUES
-- --- Group 1 (Students 2, 3, 4, 5, 6) ---
-- Lesson 1 (Web-dev, Date -28d)
(1, 2, 9, NULL),
(1, 3, 8, NULL),
(1, 4, 5, NULL),
(1, 5, NULL, N'ABSENT'),

-- Lesson 2 (Web-dev, Date -21d)
(2, 2, 8, NULL),
(2, 3, 7, NULL),
(2, 4, 6, NULL),
(2, 5, NULL, N'LATE'),

-- Lesson 3 (Web-dev, Date -14d)
(3, 2, 10, NULL),
(3, 3, 9, NULL),
(3, 4, 5, NULL),
(3, 6, 6, NULL),

-- Lesson 4 (Web-dev, Date -7d)
(4, 2, 9, NULL),
(4, 3, 10, NULL),
(4, 4, NULL, N'ABSENT'),
(4, 6, 7, NULL),

-- Lesson 5 (Web-dev, Date Today)
(5, 2, 10, NULL),
(5, 3, 8, NULL),
(5, 4, 7, NULL),
(5, 6, 8, NULL),

-- Lesson 8 (DB, Date -25d)
(8, 2, 8, NULL),
(8, 3, 9, NULL),
(8, 4, 6, NULL),
(8, 5, NULL, N'LATE'),

-- Lesson 9 (DB, Date -18d)
(9, 2, 7, NULL),
(9, 3, 10, NULL),
(9, 4, 5, NULL),
(9, 5, NULL, N'ABSENT'),

-- Lesson 10 (DB, Date -11d)
(10, 2, 9, NULL),
(10, 3, 8, NULL),
(10, 4, 4, NULL),
(10, 6, 7, NULL),

-- Lesson 11 (DB, Date -5d)
(11, 2, 8, NULL),
(11, 3, 9, NULL),
(11, 4, 3, NULL),
(11, 6, 6, NULL),

-- Lesson 12 (DB, Date Today)
(12, 2, 10, NULL),
(12, 3, 10, NULL),
(12, 4, 5, NULL),
(12, 6, 8, NULL),

-- --- Group 2 (Students 7, 8, 9) ---
-- Lesson 14 (Web-dev, Date -28d)
(14, 7, 7, NULL),
(14, 8, 4, NULL),
(14, 9, 9, NULL),

-- Lesson 15 (Web-dev, Date -21d)
(15, 7, 8, NULL),
(15, 8, 5, NULL),
(15, 9, 8, NULL),

-- Lesson 16 (Web-dev, Date -14d)
(16, 7, 8, NULL),
(16, 8, 6, NULL),
(16, 9, 10, NULL),

-- Lesson 17 (Web-dev, Date -7d)
(17, 7, 9, NULL),
(17, 8, NULL, N'ABSENT'),
(17, 9, 9, NULL),

-- Lesson 18 (Web-dev, Date Today)
(18, 7, 10, NULL),
(18, 8, 7, NULL),
(18, 9, 10, NULL),

-- Lesson 20 (DB, Date -25d)
(20, 7, 8, NULL),
(20, 8, 5, NULL),
(20, 9, 9, NULL),

-- Lesson 21 (DB, Date -18d)
(21, 7, 7, NULL),
(21, 8, 3, NULL),
(21, 9, 10, NULL),

-- Lesson 22 (DB, Date -11d)
(22, 7, 9, NULL),
(22, 8, 6, NULL),
(22, 9, 8, NULL),

-- Lesson 23 (DB, Date -5d)
(23, 7, 8, NULL),
(23, 8, 4, NULL),
(23, 9, 9, NULL),

-- Lesson 24 (DB, Date Today)
(24, 7, 10, NULL),
(24, 8, 5, NULL),
(24, 9, 10, NULL),

-- --- Group 3 (Students 10, 11, 12) ---
-- Lesson 26 (Web-dev, Date -28d)
(26, 10, 4, NULL),
(26, 11, 8, NULL),
(26, 12, 2, NULL),

-- Lesson 27 (Web-dev, Date -21d)
(27, 10, 5, NULL),
(27, 11, 7, NULL),
(27, 12, NULL, N'ABSENT'),

-- Lesson 28 (Web-dev, Date -14d)
(28, 10, 8, NULL),
(28, 11, 9, NULL),
(28, 12, 3, NULL),

-- Lesson 29 (Web-dev, Date -7d)
(29, 10, NULL, N'LATE'),
(29, 11, 8, NULL),
(29, 12, 1, NULL),

-- Lesson 30 (Web-dev, Date Today)
(30, 10, 9, NULL),
(30, 11, 9, NULL),
(30, 12, 4, NULL),

-- Lesson 32 (DB, Date -25d)
(32, 10, 5, NULL),
(32, 11, 8, NULL),
(32, 12, 3, NULL),

-- Lesson 33 (DB, Date -18d)
(33, 10, 6, NULL),
(33, 11, 7, NULL),
(33, 12, 2, NULL),

-- Lesson 34 (DB, Date -11d)
(34, 10, 8, NULL),
(34, 11, 9, NULL),
(34, 12, NULL, N'ABSENT'),

-- Lesson 35 (DB, Date -5d)
(35, 10, 4, NULL),
(35, 11, 8, NULL),
(35, 12, 4, NULL),

-- Lesson 36 (DB, Date Today)
(36, 10, 10, NULL),
(36, 11, 10, NULL),
(36, 12, 5, NULL);

-- 7. Seed Lab Submissions
-- Syllabus 1 (Lab 1: HTML/CSS)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(1, 2, N'/uploads/labs/lab1_eva.zip', N'lab1_eva.zip', DATEADD(day, -25, GETDATE()), 10, N'Отличная верстка, адаптив работает корректно.', NULL),
(1, 3, N'/uploads/labs/lab1_ulyana.zip', N'lab1_ulyana.zip', DATEADD(day, -24, GETDATE()), 8, N'Хорошая работа, но сетка съезжает на экранах менее 360px.', NULL),
(1, 4, N'/uploads/labs/lab1_ivanov.zip', N'lab1_ivanov.zip', DATEADD(day, -23, GETDATE()), 5, N'Много ошибок в разметке.', NULL),
(1, 6, N'/uploads/labs/lab1_sidorov.zip', N'lab1_sidorov.zip', DATEADD(day, -22, GETDATE()), 7, N'Хорошо, принято.', NULL),
(1, 7, N'/uploads/labs/lab1_kuznetsova.zip', N'lab1_kuznetsova.zip', DATEADD(day, -24, GETDATE()), 8, N'Хорошая работа, но код CSS можно структурировать лучше.', NULL),
(1, 8, N'/uploads/labs/lab1_kuznetsov.zip', N'lab1_kuznetsov.zip', DATEADD(day, -23, GETDATE()), 6, N'Верстка не совсем адаптивная, но основы освоены.', NULL),
(1, 9, N'/uploads/labs/lab1_smirnov.zip', N'lab1_smirnov.zip', DATEADD(day, -22, GETDATE()), 9, N'Прекрасный код и оформление!', NULL),
(1, 10, N'/uploads/labs/lab1_kovalev.zip', N'lab1_kovalev.zip', DATEADD(day, -24, GETDATE()), 5, N'Есть критические ошибки в семантике HTML.', NULL),
(1, 11, N'/uploads/labs/lab1_popova.zip', N'lab1_popova.zip', DATEADD(day, -23, GETDATE()), 8, N'Хорошая работа, цвета подобраны отлично.', NULL),
(1, 12, N'/uploads/labs/lab1_morozov.zip', N'lab1_morozov.zip', DATEADD(day, -22, GETDATE()), 2, N'Сайт не открывается, файлы повреждены. Пересдать!', NULL);

-- Syllabus 2 (Lab 2: JS DOM)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(2, 2, N'/uploads/labs/lab2_eva.zip', N'lab2_eva.zip', DATEADD(day, -15, GETDATE()), 9, N'Хорошая интерактивность, правильное использование DOM API.', NULL),
(2, 3, N'/uploads/labs/lab2_ulyana.zip', N'lab2_ulyana.zip', DATEADD(day, -14, GETDATE()), 10, N'Идеально! Чистый код, отличная обработка событий.', NULL),
(2, 4, N'/uploads/labs/lab2_ivanov.zip', N'lab2_ivanov.zip', DATEADD(day, -13, GETDATE()), 2, N'Работа не сдана вовремя, галерея не работает.', NULL),
(2, 6, N'/uploads/labs/lab2_sidorov.zip', N'lab2_sidorov.zip', DATEADD(day, -12, GETDATE()), 8, N'Хорошо сделано, события обрабатываются правильно.', NULL),
(2, 7, N'/uploads/labs/lab2_kuznetsova.zip', N'lab2_kuznetsova.zip', DATEADD(day, -14, GETDATE()), 7, N'Интерактивность есть, но допущены ошибки в логике.', NULL),
(2, 8, N'/uploads/labs/lab2_kuznetsov.zip', N'lab2_kuznetsov.zip', DATEADD(day, -13, GETDATE()), 5, N'С трудом работает фильтрация.', NULL),
(2, 9, N'/uploads/labs/lab2_smirnov.zip', N'lab2_smirnov.zip', DATEADD(day, -12, GETDATE()), 9, N'Отличный интерфейс и плавная анимация.', NULL),
(2, 10, N'/uploads/labs/lab2_kovalev.zip', N'lab2_kovalev.zip', DATEADD(day, -14, GETDATE()), 7, N'Базовый функционал выполнен.', NULL),
(2, 11, N'/uploads/labs/lab2_popova.zip', N'lab2_popova.zip', DATEADD(day, -13, GETDATE()), 9, N'Качественная реализация.', NULL),
(2, 12, N'/uploads/labs/lab2_morozov.zip', N'lab2_morozov.zip', DATEADD(day, -12, GETDATE()), 3, N'Много багов, галерея ломается при поиске.', NULL);

-- Syllabus 5 (Lab 1: DB ER-diagram)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(5, 2, N'/uploads/labs/lab1_db_eva.zip', N'lab1_db_eva.zip', DATEADD(day, -20, GETDATE()), 8, N'Схема спроектирована правильно.', NULL),
(5, 3, N'/uploads/labs/lab1_db_ulyana.zip', N'lab1_db_ulyana.zip', DATEADD(day, -19, GETDATE()), 9, N'Отличная ER-диаграмма.', NULL),
(5, 4, N'/uploads/labs/lab1_db_ivanov.zip', N'lab1_db_ivanov.zip', DATEADD(day, -18, GETDATE()), 5, N'Слабая детализация связей.', NULL),
(5, 6, N'/uploads/labs/lab1_db_sidorov.zip', N'lab1_db_sidorov.zip', DATEADD(day, -17, GETDATE()), 7, N'Спроектировано правильно.', NULL),
(5, 7, N'/uploads/labs/lab1_db_kuznetsova.zip', N'lab1_db_kuznetsova.zip', DATEADD(day, -19, GETDATE()), 8, N'Схема в целом верна.', NULL),
(5, 8, N'/uploads/labs/lab1_db_kuznetsov.zip', N'lab1_db_kuznetsov.zip', DATEADD(day, -18, GETDATE()), 4, N'Не выделены первичные ключи.', NULL),
(5, 9, N'/uploads/labs/lab1_db_smirnov.zip', N'lab1_db_smirnov.zip', DATEADD(day, -17, GETDATE()), 9, N'Отличный анализ предметной области.', NULL),
(5, 10, N'/uploads/labs/lab1_db_kovalev.zip', N'lab1_db_kovalev.zip', DATEADD(day, -19, GETDATE()), 6, N'Связи один-ко-многим указаны неверно.', NULL),
(5, 11, N'/uploads/labs/lab1_db_popova.zip', N'lab1_db_popova.zip', DATEADD(day, -18, GETDATE()), 8, N'Хорошее проектирование.', NULL),
(5, 12, N'/uploads/labs/lab1_db_morozov.zip', N'lab1_db_morozov.zip', DATEADD(day, -17, GETDATE()), 2, N'Диаграмма не соответствует заданию.', NULL);

-- Syllabus 6 (Lab 2: DB SQL DML)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(6, 2, N'/uploads/labs/lab2_db_eva.zip', N'lab2_db_eva.zip', DATEADD(day, -4, GETDATE()), 10, N'Запросы написаны оптимально.', NULL),
(6, 3, N'/uploads/labs/lab2_db_ulyana.zip', N'lab2_db_ulyana.zip', DATEADD(day, -3, GETDATE()), 8, N'Хорошие запросы, но не все условия соблюдены.', NULL),
(6, 7, N'/uploads/labs/lab2_db_kuznetsova.zip', N'lab2_db_kuznetsova.zip', DATEADD(day, -3, GETDATE()), 9, N'Все выборки работают корректно.', NULL),
(6, 8, N'/uploads/labs/lab2_db_kuznetsov.zip', N'lab2_db_kuznetsov.zip', DATEADD(day, -2, GETDATE()), 5, N'Не работают подзапросы.', NULL),
(6, 9, N'/uploads/labs/lab2_db_smirnov.zip', N'lab2_db_smirnov.zip', DATEADD(day, -1, GETDATE()), 10, N'Прекрасные SQL запросы, использованы индексы.', NULL),
(6, 10, N'/uploads/labs/lab2_db_kovalev.zip', N'lab2_db_kovalev.zip', DATEADD(day, -3, GETDATE()), 8, N'Хорошие результаты тестирования.', NULL),
(6, 11, N'/uploads/labs/lab2_db_popova.zip', N'lab2_db_popova.zip', DATEADD(day, -2, GETDATE()), 9, N'Очень чистый SQL-код.', NULL),
(6, 12, N'/uploads/labs/lab2_db_morozov.zip', N'lab2_db_morozov.zip', DATEADD(day, -1, GETDATE()), 4, N'Запросы возвращают пустые наборы данных.', NULL);

-- Syllabus 7 (Lab 4: Web API & Async)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(7, 2, N'/uploads/labs/lab4_eva.zip', N'lab4_eva.zip', DATEADD(day, -1, GETDATE()), 9, N'Асинхронные запросы обработаны правильно.', NULL),
(7, 3, N'/uploads/labs/lab4_ulyana.zip', N'lab4_ulyana.zip', DATEADD(day, -1, GETDATE()), 9, N'Отличная обработка ошибок fetch.', NULL),
(7, 7, N'/uploads/labs/lab4_kuznetsova.zip', N'lab4_kuznetsova.zip', DATEADD(day, -1, GETDATE()), 8, N'Хорошо работает загрузка данных.', NULL),
(7, 9, N'/uploads/labs/lab4_smirnov.zip', N'smirnov_lab4.zip', DATEADD(day, -1, GETDATE()), 9, N'Отличная интеграция с внешним API.', NULL),
(7, 11, N'/uploads/labs/lab4_popova.zip', N'popova_lab4.zip', DATEADD(day, -1, GETDATE()), 8, N'Корректная обработка промисов.', NULL);

-- Syllabus 9 (Lab 3: DB Indexes)
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(9, 2, N'/uploads/labs/lab3_db_eva.zip', N'lab3_db_eva.zip', DATEADD(day, -1, GETDATE()), 8, N'Индексы созданы правильно.', NULL),
(9, 3, N'/uploads/labs/lab3_db_ulyana.zip', N'lab3_db_ulyana.zip', DATEADD(day, -1, GETDATE()), 10, N'Идеальный анализ планов запросов!', NULL),
(9, 7, N'/uploads/labs/lab3_db_kuznetsova.zip', N'lab3_db_kuznetsova.zip', DATEADD(day, -1, GETDATE()), 9, N'Производительность запросов выросла.', NULL),
(9, 9, N'/uploads/labs/lab3_db_smirnov.zip', N'smirnov_lab3_db.zip', DATEADD(day, -1, GETDATE()), 10, N'Потрясающий аналитический отчет.', NULL),
(9, 11, N'/uploads/labs/lab3_db_popova.zip', N'popova_lab3_db.zip', DATEADD(day, -1, GETDATE()), 9, N'Правильно выбраны столбцы для индексов.', NULL);

-- Ungraded / Awaiting check
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(3, 2, N'/uploads/labs/lab3_eva.zip', N'lab3_eva.zip', DATEADD(day, -1, GETDATE()), NULL, NULL, N'3'),
(3, 3, N'/uploads/labs/lab3_ulyana.zip', N'lab3_ulyana.zip', DATEADD(day, -1, GETDATE()), NULL, NULL, N'2'),
(10, 7, N'/uploads/labs/lab4_db_maria.zip', N'lab4_db_maria.zip', DATEADD(day, -2, GETDATE()), NULL, NULL, NULL),
(10, 9, N'/uploads/labs/lab4_db_smirnov.zip', N'lab4_db_smirnov.zip', DATEADD(day, -2, GETDATE()), NULL, NULL, NULL);

-- 8. Seed Notifications
INSERT INTO Notifications (UserId, Message, IsRead, CreatedAt) VALUES
(2, N'Вы получили оценку 10 за Лабораторную работу 1 по предмету Веб-разработка', 1, DATEADD(day, -25, GETDATE())),
(3, N'Вы получили оценку 8 за Лабораторную работу 1 по предмету Веб-разработка', 0, DATEADD(day, -24, GETDATE()));
GO
