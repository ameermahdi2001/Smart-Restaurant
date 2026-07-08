import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List all coupons
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') !== 'false';

    const coupons = await db.coupon.findMany({
      where: {
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(coupons);
  } catch (error) {
    console.error('Error fetching coupons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coupons' },
      { status: 500 }
    );
  }
}

// POST: Validate a coupon code (?code=)
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const body = await request.json();
    const orderTotal = body.orderTotal || 0;

    if (!code) {
      return NextResponse.json(
        { error: 'Coupon code query parameter is required' },
        { status: 400 }
      );
    }

    const coupon = await db.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return NextResponse.json(
        { valid: false, error: 'Coupon code not found' },
        { status: 404 }
      );
    }

    if (!coupon.isActive) {
      return NextResponse.json({
        valid: false,
        error: 'This coupon is no longer active',
        coupon: { id: coupon.id, code: coupon.code },
      });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({
        valid: false,
        error: 'This coupon has reached its maximum usage limit',
        coupon: { id: coupon.id, code: coupon.code },
      });
    }

    const now = new Date();
    if (coupon.validFrom && coupon.validFrom > now) {
      return NextResponse.json({
        valid: false,
        error: 'This coupon is not yet valid',
        coupon: { id: coupon.id, code: coupon.code, validFrom: coupon.validFrom },
      });
    }

    if (coupon.validTo && coupon.validTo < now) {
      return NextResponse.json({
        valid: false,
        error: 'This coupon has expired',
        coupon: { id: coupon.id, code: coupon.code, validTo: coupon.validTo },
      });
    }

    if (orderTotal < coupon.minOrder) {
      return NextResponse.json({
        valid: false,
        error: `Minimum order amount is ${coupon.minOrder}`,
        coupon: { id: coupon.id, code: coupon.code, minOrder: coupon.minOrder },
      });
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.type === 'percentage') {
      discountAmount = orderTotal * (coupon.value / 100);
    } else {
      discountAmount = coupon.value;
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        discountAmount,
        minOrder: coupon.minOrder,
        appliesTo: coupon.appliesTo,
        remainingUses: coupon.maxUses ? coupon.maxUses - coupon.usedCount : null,
      },
      discountAmount,
      newTotal: orderTotal - discountAmount,
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    return NextResponse.json(
      { error: 'Failed to validate coupon' },
      { status: 500 }
    );
  }
}