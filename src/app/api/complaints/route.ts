import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List complaints
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const complaints = await db.complaint.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(userId ? { userId } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.complaint.count({
      where: {
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    return NextResponse.json({ complaints, total, limit, offset });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json(
      { error: 'Failed to fetch complaints' },
      { status: 500 }
    );
  }
}

// POST: Create a new complaint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, orderId, subject, description, image, priority = 'medium' } = body;

    if (!userId || !subject || !description) {
      return NextResponse.json(
        { error: 'userId, subject, and description are required' },
        { status: 400 }
      );
    }

    const validPriorities = ['low', 'medium', 'high', 'critical'];
    if (!validPriorities.includes(priority)) {
      return NextResponse.json(
        { error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` },
        { status: 400 }
      );
    }

    const complaint = await db.complaint.create({
      data: {
        userId,
        orderId: orderId || null,
        subject,
        description,
        image: image || null,
        priority,
        status: 'open',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    // Create notification for admin
    await db.notification.create({
      data: {
        userId,
        title: 'شكوى جديدة',
        body: `تم استلام شكوى جديدة: ${subject}`,
        type: 'complaint',
        channel: 'in_app',
      },
    });

    return NextResponse.json(complaint, { status: 201 });
  } catch (error) {
    console.error('Error creating complaint:', error);
    return NextResponse.json(
      { error: 'Failed to create complaint' },
      { status: 500 }
    );
  }
}

// PUT: Update complaint status
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, response, assignedTo } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Complaint id is required' },
        { status: 400 }
      );
    }

    const validStatuses = ['open', 'in_progress', 'resolved', 'closed', 'rejected'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const complaint = await db.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json(
        { error: 'Complaint not found' },
        { status: 404 }
      );
    }

    const updatedComplaint = await db.complaint.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(response ? { response } : {}),
        ...(assignedTo ? { assignedTo } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    return NextResponse.json(updatedComplaint);
  } catch (error) {
    console.error('Error updating complaint:', error);
    return NextResponse.json(
      { error: 'Failed to update complaint' },
      { status: 500 }
    );
  }
}