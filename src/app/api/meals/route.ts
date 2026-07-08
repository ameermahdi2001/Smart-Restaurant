import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List all meals with optional ?categoryId= filter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const activeOnly = searchParams.get('active') !== 'false';

    const meals = await db.meal.findMany({
      where: {
        ...(categoryId ? { categoryId } : {}),
        ...(activeOnly ? { isActive: true } : {}),
      },
      include: {
        category: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
        mealOptions: true,
        reviews: {
          select: {
            rating: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(meals);
  } catch (error) {
    console.error('Error fetching meals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch meals' },
      { status: 500 }
    );
  }
}

// POST: Create a new meal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      image,
      categoryId,
      basePrice,
      prepTime,
      calories,
      protein,
      carbs,
      fats,
      fiber,
      ingredients,
      mealOptions,
    } = body;

    if (!nameAr || !nameEn || basePrice === undefined) {
      return NextResponse.json(
        { error: 'nameAr, nameEn, and basePrice are required' },
        { status: 400 }
      );
    }

    const meal = await db.meal.create({
      data: {
        nameAr,
        nameEn,
        descriptionAr,
        descriptionEn,
        image,
        categoryId: categoryId || null,
        basePrice: parseFloat(basePrice),
        prepTime: prepTime || 15,
        calories: parseFloat(calories) || 0,
        protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0,
        fats: parseFloat(fats) || 0,
        fiber: parseFloat(fiber) || 0,
        ingredients: ingredients
          ? {
              create: ingredients.map(
                (ing: { ingredientId: string; quantity: number; unit: string }) => ({
                  ingredientId: ing.ingredientId,
                  quantity: Number(ing.quantity),
                  unit: ing.unit,
                })
              ),
            }
          : undefined,
        mealOptions: mealOptions
          ? {
              create: mealOptions.map(
                (opt: {
                  type: string;
                  nameAr: string;
                  nameEn: string;
                  priceChange?: number;
                  calChange?: number;
                  protChange?: number;
                  carbChange?: number;
                  fatChange?: number;
                }) => ({
                  type: opt.type,
                  nameAr: opt.nameAr,
                  nameEn: opt.nameEn,
                  priceChange: Number(opt.priceChange) || 0,
                  calChange: Number(opt.calChange) || 0,
                  protChange: Number(opt.protChange) || 0,
                  carbChange: Number(opt.carbChange) || 0,
                  fatChange: Number(opt.fatChange) || 0,
                })
              ),
            }
          : undefined,
      },
      include: {
        category: true,
        ingredients: { include: { ingredient: true } },
        mealOptions: true,
      },
    });

    return NextResponse.json(meal, { status: 201 });
  } catch (error) {
    console.error('Error creating meal:', error);
    return NextResponse.json(
      { error: 'Failed to create meal' },
      { status: 500 }
    );
  }
}