// app/student/layout.js
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import StudentSidebar from '@/components/StudentSidebar';
import NotificationListener from '@/components/NotificationListener';

export const metadata = {
  title: 'Личный кабинет студента | Электронный журнал',
  description: 'Панель студента для просмотра расписания, успеваемости и сдачи лабораторных работ.',
};

export default async function StudentLayout({ children }) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'STUDENT') {
    redirect('/');
  }

  return (
    <div className="app-container">
      <StudentSidebar />
      <main className="main-content">
        {children}
      </main>
      <NotificationListener />
    </div>
  );
}
