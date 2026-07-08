import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Get notifications (?userId=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const unreadOnly = searchParams.get('unread') === 'true';
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId query parameter is required' },
        { status: 400 }
      );
    }

    const notifications = await db.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { isRead: false } : {}),
        ...(type ? { type } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.notification.count({
      where: {
        userId,
        ...(unreadOnly ? { isRead: false } : {}),
        ...(type ? { type } : {}),
      },
    });

    const unreadCount = await db.notification.count({
      where: { userId, isRead: false },
    });

    return NextResponse.json({ notifications, total, limit, offset, unreadCount });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// POST: Create a new notification
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, title, body: notificationBody, type, channel = 'in_app' } = body;

    if (!userId || !title || !notificationBody || !type) {
      return NextResponse.json(
        { error: 'userId, title, body, and type are required' },
        { status: 400 }
      );
    }

    const validChannels = ['in_app', 'push', 'sms', 'email', 'whatsapp'];
    if (!validChannels.includes(channel)) {
      return NextResponse.json(
        { error: `Invalid channel. Must be one of: ${validChannels.join(', ')}` },
        { status: 400 }
      );
    }

    const notification = await db.notification.create({
      data: {
        userId,
        title,
        body: notificationBody,
        type,
        channel,
      },
    });

    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}

// PUT: Mark notification(s) as read
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ids, markAll, userId } = body;

    if (markAll && userId) {
      // Mark all unread notifications as read for a user
      const result = await db.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: { isRead: true },
      });

      return NextResponse.json({
        message: `Marked ${result.count} notifications as read`,
        count: result.count,
      });
    }

    if (ids && Array.isArray(ids)) {
      // Mark multiple notifications as read
      const result = await db.notification.updateMany({
        where: { id: { in: ids } },
        data: { isRead: true },
      });

      return NextResponse.json({
        message: `Marked ${result.count} notifications as read`,
        count: result.count,
      });
    }

    if (id) {
      // Mark single notification as read
      const notification = await db.notification.findUnique({
        where: { id },
      });

      if (!notification) {
        return NextResponse.json(
          { error: 'Notification not found' },
          { status: 404 }
        );
      }

      const updated = await db.notification.update({
        where: { id },
        data: { isRead: true },
      });

      return NextResponse.json(updated);
    }

    return NextResponse.json(
      { error: 'Provide id, ids array, or markAll with userId' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}