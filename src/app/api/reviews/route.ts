import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List reviews
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mealId = searchParams.get('mealId');
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const reviews = await db.review.findMany({
      where: {
        ...(mealId ? { mealId } : {}),
        ...(userId ? { userId } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        meal: {
          select: {
            id: true,
            nameAr: true,
            nameEn: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.review.count({
      where: {
        ...(mealId ? { mealId } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    // Calculate average rating
    const avgRating = await db.review.aggregate({
      _avg: { rating: true, deliveryRating: true },
      _count: { id: true },
      where: {
        ...(mealId ? { mealId } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    return NextResponse.json({
      reviews,
      total,
      limit,
      offset,
      averageRating: avgRating._avg.rating || 0,
      averageDeliveryRating: avgRating._avg.deliveryRating || 0,
      totalReviews: avgRating._count.id,
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST: Create a new review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, mealId, orderId, rating, deliveryRating, comment, image } = body;

    if (!userId || !rating) {
      return NextResponse.json(
        { error: 'userId and rating are required' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    if (deliveryRating && (deliveryRating < 1 || deliveryRating > 5)) {
      return NextResponse.json(
        { error: 'Delivery rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Check for duplicate review
    if (orderId && mealId) {
      const existing = await db.review.findFirst({
        where: { orderId, mealId, userId },
      });
      if (existing) {
        return NextResponse.json(
          { error: 'You have already reviewed this meal from this order' },
          { status: 409 }
        );
      }
    }

    const review = await db.review.create({
      data: {
        userId,
        mealId: mealId || null,
        orderId: orderId || null,
        rating: parseInt(rating),
        deliveryRating: deliveryRating ? parseInt(deliveryRating) : null,
        comment: comment || null,
        image: image || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        meal: {
          select: {
            id: true,
            nameAr: true,
            nameEn: true,
          },
        },
      },
    });

    // Update meal average rating
    if (mealId) {
      const mealRating = await db.review.aggregate({
        _avg: { rating: true },
        where: { mealId },
      });
      await db.meal.update({
        where: { id: mealId },
        data: { avgRating: Math.round((mealRating._avg.rating || 0) * 10) / 10 },
      });
    }

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}