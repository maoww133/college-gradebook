// app/api/notifications/subscribe/route.js
import { getCurrentUser } from '@/lib/auth';
import { notificationBroker } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return new Response('Не авторизован', { status: 401 });
    }

    const encoder = new TextEncoder();
    let isClosed = false;

    const stream = new ReadableStream({
      start(controller) {
        // Event listener callback
        const onNotification = ({ userId, notification }) => {
          if (isClosed) return;
          if (userId === user.id) {
            try {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(notification)}\n\n`));
            } catch (err) {
              console.error('SSE Enqueue error:', err);
            }
          }
        };

        notificationBroker.on('new-notification', onNotification);

        // Send an initial connected message
        try {
          controller.enqueue(encoder.encode('data: {"connected": true}\n\n'));
        } catch (err) {
          isClosed = true;
        }

        // Heartbeat interval to keep connection alive
        const keepAliveInterval = setInterval(() => {
          if (isClosed) {
            clearInterval(keepAliveInterval);
            return;
          }
          try {
            controller.enqueue(encoder.encode(': ping\n\n'));
          } catch (err) {
            isClosed = true;
            clearInterval(keepAliveInterval);
            controller.close();
          }
        }, 15000);

        // Handle connection aborts/closure
        request.signal.addEventListener('abort', () => {
          isClosed = true;
          clearInterval(keepAliveInterval);
          notificationBroker.off('new-notification', onNotification);
        });
      },
      cancel() {
        isClosed = true;
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    });
  } catch (err) {
    console.error('SSE connection setup error:', err);
    return new Response('Ошибка сервера', { status: 500 });
  }
}
