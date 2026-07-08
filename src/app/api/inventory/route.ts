import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List all ingredients with stock levels
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const lowStockOnly = searchParams.get('lowStock') === 'true';
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};
    if (categoryId) where.categoryId = categoryId;
    if (lowStockOnly) {
      where.stockQty = { lte: db.ingredient.fields.minStock };
    }

    const ingredients = await db.ingredient.findMany({
      where,
      include: {
        category: {
          select: { id: true, nameAr: true, nameEn: true },
        },
      },
      orderBy: { nameEn: 'asc' },
      take: limit,
      skip: offset,
    });

    const total = await db.ingredient.count({ where });

    return NextResponse.json({ ingredients, total, limit, offset });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

// POST: Adjust stock for an ingredient
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ingredientId, quantity, type = 'adjustment', notes, referenceId } = body;

    if (!ingredientId || quantity === undefined) {
      return NextResponse.json(
        { error: 'ingredientId and quantity are required' },
        { status: 400 }
      );
    }

    const ingredient = await db.ingredient.findUnique({
      where: { id: ingredientId },
    });

    if (!ingredient) {
      return NextResponse.json(
        { error: 'Ingredient not found' },
        { status: 404 }
      );
    }

    const parsedQty = parseFloat(quantity);
    let newStock: number;
    if (type === 'in' || type === 'restock') {
      newStock = ingredient.stockQty + parsedQty;
    } else if (type === 'out' || type === 'waste') {
      newStock = ingredient.stockQty - parsedQty;
      if (newStock < 0) {
        return NextResponse.json(
          { error: 'Insufficient stock. Cannot reduce below zero.' },
          { status: 400 }
        );
      }
    } else {
      newStock = parsedQty;
    }

    const updatedIngredient = await db.ingredient.update({
      where: { id: ingredientId },
      data: { stockQty: newStock },
    });

    // Create inventory log
    await db.inventoryLog.create({
      data: {
        ingredientId,
        quantity: parsedQty,
        type,
        referenceId: referenceId || null,
        notes: notes || null,
      },
    });

    return NextResponse.json({
      ingredient: updatedIngredient,
      previousStock: ingredient.stockQty,
      newStock,
      change: newStock - ingredient.stockQty,
    });
  } catch (error) {
    console.error('Error adjusting stock:', error);
    return NextResponse.json(
      { error: 'Failed to adjust stock' },
      { status: 500 }
    );
  }
}