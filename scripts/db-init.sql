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
    Grade INT CHECK (Grade BETWEEN 1 AND 5),
    AbsenceType NVARCHAR(20) CHECK (AbsenceType IN ('ABSENT', 'LATE')),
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
    Grade INT CHECK (Grade BETWEEN 1 AND 5),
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
INSERT INTO Groups (Name) VALUES (N'ИП-21');
INSERT INTO Groups (Name) VALUES (N'ИП-22');

-- 2. Seed Users
-- Passwords: all passwords are 'password123'
INSERT INTO Users (Username, PasswordHash, Role, FullName, GroupId, IsExpelled, IsNew) VALUES 
(N'teacher1', N'password123', N'TEACHER', N'Дмитрий Сергеевич Воробьев', NULL, 0, 0),
(N'eva', N'password123', N'STUDENT', N'Ева Козлова', 1, 0, 0),
(N'ulyana', N'password123', N'STUDENT', N'Ульяна Морозова', 1, 0, 0),
(N'petr', N'password123', N'STUDENT', N'Петр Петров', 1, 0, 0),
(N'sidor', N'password123', N'STUDENT', N'Сидор Сидоров', 1, 1, 0),
(N'alexey', N'password123', N'STUDENT', N'Алексей Новиков', 1, 0, 1),
(N'maria', N'password123', N'STUDENT', N'Мария Семенова', 2, 0, 0);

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
(2, N'LAB', N'Лабораторная работа 2: SQL запросы и DML', N'Написать выборки, объединения, группировки и подзапросы на языке SQL.', CONVERT(DATE, DATEADD(day, 5, GETDATE())), NULL, 0);

-- 5. Seed Lessons
DECLARE @Today DATE = CONVERT(DATE, GETDATE());

INSERT INTO Lessons (SubjectId, GroupId, Date, StartTime, EndTime) VALUES
(1, 1, DATEADD(day, -14, @Today), '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, -7, @Today), '08:30:00', '10:00:00'),
(1, 1, @Today, '08:30:00', '10:00:00'),
(1, 1, DATEADD(day, 7, @Today), '08:30:00', '10:00:00'),
(2, 1, DATEADD(day, -5, @Today), '10:15:00', '11:45:00'),
(2, 1, @Today, '10:15:00', '11:45:00');

-- 6. Seed Grades
INSERT INTO Grades (LessonId, StudentId, Grade, AbsenceType) VALUES
(1, 2, 5, NULL),
(1, 3, 4, NULL),
(1, 4, 3, NULL),
(1, 5, NULL, N'ABSENT'),
(5, 2, 4, NULL),
(5, 3, 5, NULL),
(5, 5, NULL, N'LATE');

-- 7. Seed Lab Submissions
INSERT INTO LabSubmissions (SyllabusId, StudentId, FileUrl, FileName, SubmittedAt, Grade, Comment, Teammates) VALUES
(1, 2, N'/uploads/labs/lab1_eva.zip', N'lab1_eva.zip', DATEADD(day, -11, GETDATE()), 5, N'Отличная верстка, адаптив работает корректно.', NULL),
(1, 3, N'/uploads/labs/lab1_ulyana.zip', N'lab1_ulyana.zip', DATEADD(day, -10, GETDATE()), 4, N'Хорошая работа, но сетка съезжает на экранах менее 360px.', NULL),
(2, 2, N'/uploads/labs/lab2_eva.zip', N'lab2_eva.zip', DATEADD(day, -2, GETDATE()), NULL, NULL, NULL),
(2, 3, N'/uploads/labs/lab2_team.zip', N'lab2_team.zip', DATEADD(day, -3, GETDATE()), 5, N'Замечательное галерейное решение, плавные анимации.', N'[2]');

-- 8. Seed Notifications
INSERT INTO Notifications (UserId, Message, IsRead) VALUES
(2, N'Вы получили оценку 5 за Лабораторную работу 1 по предмету Веб-разработка', 1),
(3, N'Вы получили оценку 4 за Лабораторную работу 1 по предмету Веб-разработка', 0);
GO
