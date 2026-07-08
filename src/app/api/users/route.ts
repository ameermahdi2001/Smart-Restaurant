import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List staff/users (?role=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const activeOnly = searchParams.get('active') !== 'false';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const users = await db.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(activeOnly ? { isActive: true } : {}),
      },
      include: {
        customerProfile: true,
        staffProfile: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
            complaints: true,
            subscriptions: true,
            notifications: {
              where: { isRead: false },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.user.count({
      where: {
        ...(role ? { role } : {}),
        ...(activeOnly ? { isActive: true } : {}),
      },
    });

    return NextResponse.json({ users, total, limit, offset });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST: Create a new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      password,
      avatar,
      role = 'customer',
      // Staff profile fields
      shift,
      station,
      // Customer profile fields
      weight,
      height,
      age,
      activityLevel,
      dietaryGoal,
      allergies,
      dietarySystem,
      targetCalories,
      targetProtein,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'name, email, and phone are required' },
        { status: 400 }
      );
    }

    // Check for existing email
    const existingEmail = await db.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 409 }
      );
    }

    // Check for existing phone
    const existingPhone = await db.user.findUnique({ where: { phone } });
    if (existingPhone) {
      return NextResponse.json(
        { error: 'A user with this phone already exists' },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        name,
        email,
        phone,
        password: password || null,
        avatar: avatar || null,
        role,
        // Create staff profile if role is staff-related
        staffProfile:
          role !== 'customer'
            ? {
                create: {
                  shift: shift || null,
                  station: station || null,
                },
              }
            : undefined,
        // Create customer profile if role is customer
        customerProfile:
          role === 'customer'
            ? {
                create: {
                  weight: weight ? parseFloat(weight) : null,
                  height: height ? parseFloat(height) : null,
                  age: age ? parseInt(age) : null,
                  activityLevel: activityLevel || null,
                  dietaryGoal: dietaryGoal || null,
                  allergies: allergies ? JSON.stringify(allergies) : '[]',
                  dietarySystem: dietarySystem || null,
                  targetCalories: targetCalories ? parseFloat(targetCalories) : null,
                  targetProtein: targetProtein ? parseFloat(targetProtein) : null,
                },
              }
            : undefined,
      },
      include: {
        customerProfile: true,
        staffProfile: true,
      },
    });

    // Create wallet for customer
    if (role === 'customer') {
      await db.wallet.create({
        data: { userId: user.id },
      });

      // Create loyalty points
      await db.loyaltyPoints.create({
        data: { userId: user.id },
      });
    }

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}