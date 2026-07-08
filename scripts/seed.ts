import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ─────────────────────────────────────────────
  // 1. Users
  // ─────────────────────────────────────────────
  console.log("📦 Creating users...");
  const admin = await prisma.user.create({
    data: {
      name: "Ahmed Ali",
      email: "admin@healthy.com",
      phone: "01000000001",
      password: "hashed_admin_123",
      role: "admin",
      isActive: true,
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Sara Hassan",
      email: "manager@healthy.com",
      phone: "01000000002",
      password: "hashed_manager_123",
      role: "manager",
      isActive: true,
    },
  });

  const cashier = await prisma.user.create({
    data: {
      name: "Omar Farid",
      email: "cashier@healthy.com",
      phone: "01000000003",
      password: "hashed_cashier_123",
      role: "cashier",
      isActive: true,
    },
  });

  const kitchen = await prisma.user.create({
    data: {
      name: "Karem Moheb",
      email: "kitchen@healthy.com",
      phone: "01000000004",
      password: "hashed_kitchen_123",
      role: "kitchen",
      isActive: true,
    },
  });

  const delivery = await prisma.user.create({
    data: {
      name: "Ali Ibrahim",
      email: "delivery@healthy.com",
      phone: "01000000005",
      password: "hashed_delivery_123",
      role: "delivery",
      isActive: true,
    },
  });

  const callcenter = await prisma.user.create({
    data: {
      name: "Nour Samy",
      email: "callcenter@healthy.com",
      phone: "01000000006",
      password: "hashed_callcenter_123",
      role: "callcenter",
      isActive: true,
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: "Mohamed Youssef",
      email: "mohamed@email.com",
      phone: "01111111111",
      password: "hashed_customer_123",
      role: "customer",
      isActive: true,
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: "Fatma Ahmed",
      email: "fatma@email.com",
      phone: "01222222222",
      password: "hashed_customer_456",
      role: "customer",
      isActive: true,
    },
  });
  console.log("  ✅ 8 users created");

  // ─────────────────────────────────────────────
  // 2. Customer Profiles
  // ─────────────────────────────────────────────
  console.log("📦 Creating customer profiles...");
  await prisma.customerProfile.create({
    data: {
      userId: customer1.id,
      weight: 85,
      height: 178,
      age: 28,
      activityLevel: "moderate",
      dietaryGoal: "lose_weight",
      targetCalories: 2200,
      targetProtein: 160,
      allergies: '["gluten"]',
    },
  });

  await prisma.customerProfile.create({
    data: {
      userId: customer2.id,
      weight: 62,
      height: 165,
      age: 24,
      activityLevel: "active",
      dietaryGoal: "maintain",
      targetCalories: 2000,
      targetProtein: 120,
      allergies: '["dairy","peanuts"]',
    },
  });
  console.log("  ✅ 2 customer profiles created");

  // ─────────────────────────────────────────────
  // 3. Staff Profiles
  // ─────────────────────────────────────────────
  console.log("📦 Creating staff profiles...");
  await prisma.staffProfile.create({
    data: {
      userId: manager.id,
      shift: "morning",
      station: "management",
      hireDate: new Date("2023-03-15"),
    },
  });

  await prisma.staffProfile.create({
    data: {
      userId: cashier.id,
      shift: "morning",
      station: "cashier",
      hireDate: new Date("2023-06-01"),
    },
  });

  await prisma.staffProfile.create({
    data: {
      userId: kitchen.id,
      shift: "morning",
      station: "grill",
      hireDate: new Date("2023-01-10"),
    },
  });

  await prisma.staffProfile.create({
    data: {
      userId: delivery.id,
      shift: "morning",
      station: "delivery",
      hireDate: new Date("2023-09-20"),
    },
  });

  await prisma.staffProfile.create({
    data: {
      userId: callcenter.id,
      shift: "morning",
      station: "callcenter",
      hireDate: new Date("2024-01-05"),
    },
  });
  console.log("  ✅ 5 staff profiles created");

  // ─────────────────────────────────────────────
  // 4. Categories
  // ─────────────────────────────────────────────
  console.log("📦 Creating categories...");
  const catProtein = await prisma.category.create({
    data: {
      nameAr: "بروتين",
      nameEn: "Protein",
      icon: "🥩",
      sortOrder: 1,
    },
  });

  const catSalads = await prisma.category.create({
    data: {
      nameAr: "سلطات",
      nameEn: "Salads",
      icon: "🥗",
      sortOrder: 2,
    },
  });

  const catDrinks = await prisma.category.create({
    data: {
      nameAr: "مشروبات",
      nameEn: "Drinks",
      icon: "🥤",
      sortOrder: 3,
    },
  });

  const catMainMeals = await prisma.category.create({
    data: {
      nameAr: "وجبات رئيسية",
      nameEn: "Main Meals",
      icon: "🍽️",
      sortOrder: 4,
    },
  });

  const catSnacks = await prisma.category.create({
    data: {
      nameAr: "سناك",
      nameEn: "Snacks",
      icon: "🌰",
      sortOrder: 5,
    },
  });

  const catSides = await prisma.category.create({
    data: {
      nameAr: "إضافات",
      nameEn: "Sides",
      icon: "➕",
      sortOrder: 6,
    },
  });
  console.log("  ✅ 6 categories created");

  // ─────────────────────────────────────────────
  // 19. Allergies (created early for reference)
  // ─────────────────────────────────────────────
  console.log("📦 Creating allergies...");
  await prisma.allergy.createMany({
    data: [
      { nameAr: "لبن", nameEn: "Dairy", icon: "🥛" },
      { nameAr: "بيض", nameEn: "Eggs", icon: "🥚" },
      { nameAr: "جلوتين", nameEn: "Gluten", icon: "🌾" },
      { nameAr: "فول سوداني", nameEn: "Peanuts", icon: "🥜" },
      { nameAr: "مأكولات بحرية", nameEn: "Seafood", icon: "🦐" },
    ],
  });
  console.log("  ✅ 5 allergies created");

  // ─────────────────────────────────────────────
  // 20. Suppliers (created early for reference)
  // ─────────────────────────────────────────────
  console.log("📦 Creating suppliers...");
  const supplier1 = await prisma.supplier.create({
    data: {
      name: "مزارع الخليج",
      phone: "0500000001",
      email: "info@gulffarms.sa",
      address: "الرياض، المنطقة الصناعية",
    },
  });

  const supplier2 = await prisma.supplier.create({
    data: {
      name: "شركة الأغذية",
      phone: "0500000002",
      email: "sales@foodco.sa",
      address: "جدة، طريق الملك فهد",
    },
  });

  const supplier3 = await prisma.supplier.create({
    data: {
      name: "مؤسسة اللحوم",
      phone: "0500000003",
      email: "orders@meatpro.sa",
      address: "الدمام، حي الفيصلية",
    },
  });
  console.log("  ✅ 3 suppliers created");

  // ─────────────────────────────────────────────
  // 5. Ingredients
  // ─────────────────────────────────────────────
  console.log("📦 Creating ingredients...");
  const ingChicken = await prisma.ingredient.create({
    data: {
      nameAr: "دجاج",
      nameEn: "Chicken",
      categoryId: catProtein.id,
      unit: "g",
      costPerUnit: 0.05,
      stockQty: 50000,
      minStock: 5000,
      supplierId: supplier3.id,
    },
  });

  const ingBrownRice = await prisma.ingredient.create({
    data: {
      nameAr: "رز بني",
      nameEn: "Brown Rice",
      categoryId: catMainMeals.id,
      unit: "g",
      costPerUnit: 0.01,
      stockQty: 30000,
      minStock: 3000,
      supplierId: supplier2.id,
    },
  });

  const ingSalmon = await prisma.ingredient.create({
    data: {
      nameAr: "سلمون",
      nameEn: "Salmon",
      categoryId: catProtein.id,
      unit: "g",
      costPerUnit: 0.12,
      stockQty: 10000,
      minStock: 2000,
      supplierId: supplier1.id,
    },
  });

  const ingPlantProtein = await prisma.ingredient.create({
    data: {
      nameAr: "بروتين نباتي",
      nameEn: "Plant Protein",
      categoryId: catProtein.id,
      unit: "g",
      costPerUnit: 0.08,
      stockQty: 8000,
      minStock: 1500,
      supplierId: supplier2.id,
    },
  });

  const ingMixedVeggies = await prisma.ingredient.create({
    data: {
      nameAr: "خضار مشكلة",
      nameEn: "Mixed Veggies",
      categoryId: catSalads.id,
      unit: "g",
      costPerUnit: 0.02,
      stockQty: 20000,
      minStock: 2000,
      supplierId: supplier1.id,
    },
  });

  const ingWhiteRice = await prisma.ingredient.create({
    data: {
      nameAr: "أرز",
      nameEn: "White Rice",
      categoryId: catMainMeals.id,
      unit: "g",
      costPerUnit: 0.008,
      stockQty: 40000,
      minStock: 4000,
      supplierId: supplier2.id,
    },
  });

  const ingPeanutButter = await prisma.ingredient.create({
    data: {
      nameAr: "زبدة فول سوداني",
      nameEn: "Peanut Butter",
      categoryId: catSnacks.id,
      unit: "g",
      costPerUnit: 0.04,
      stockQty: 5000,
      minStock: 500,
      supplierId: supplier2.id,
    },
  });

  const ingAvocado = await prisma.ingredient.create({
    data: {
      nameAr: "أفوكادو",
      nameEn: "Avocado",
      categoryId: catSalads.id,
      unit: "g",
      costPerUnit: 0.06,
      stockQty: 3000,
      minStock: 300,
      supplierId: supplier1.id,
    },
  });

  const ingSweetPotato = await prisma.ingredient.create({
    data: {
      nameAr: "بطاطا حلوة",
      nameEn: "Sweet Potato",
      categoryId: catMainMeals.id,
      unit: "g",
      costPerUnit: 0.015,
      stockQty: 10000,
      minStock: 1000,
      supplierId: supplier1.id,
    },
  });

  const ingMarinara = await prisma.ingredient.create({
    data: {
      nameAr: "صوص مارينارا",
      nameEn: "Marinara Sauce",
      categoryId: catSides.id,
      unit: "ml",
      costPerUnit: 0.02,
      stockQty: 8000,
      minStock: 1000,
      supplierId: supplier2.id,
    },
  });

  const ingOliveOil = await prisma.ingredient.create({
    data: {
      nameAr: "زيت زيتون",
      nameEn: "Olive Oil",
      categoryId: catSides.id,
      unit: "ml",
      costPerUnit: 0.05,
      stockQty: 5000,
      minStock: 500,
      supplierId: supplier1.id,
    },
  });

  const ingGreekYogurt = await prisma.ingredient.create({
    data: {
      nameAr: "لبن يوناني",
      nameEn: "Greek Yogurt",
      categoryId: catSides.id,
      unit: "g",
      costPerUnit: 0.03,
      stockQty: 6000,
      minStock: 600,
      supplierId: supplier2.id,
    },
  });

  const ingOats = await prisma.ingredient.create({
    data: {
      nameAr: "شوفان",
      nameEn: "Oats",
      categoryId: catSnacks.id,
      unit: "g",
      costPerUnit: 0.01,
      stockQty: 10000,
      minStock: 1000,
      supplierId: supplier2.id,
    },
  });

  const ingBanana = await prisma.ingredient.create({
    data: {
      nameAr: "موز",
      nameEn: "Banana",
      categoryId: catSnacks.id,
      unit: "piece",
      costPerUnit: 0.5,
      stockQty: 200,
      minStock: 20,
      supplierId: supplier1.id,
    },
  });

  const ingSpinach = await prisma.ingredient.create({
    data: {
      nameAr: "سبانخ",
      nameEn: "Spinach",
      categoryId: catSalads.id,
      unit: "g",
      costPerUnit: 0.03,
      stockQty: 5000,
      minStock: 500,
      supplierId: supplier1.id,
    },
  });
  console.log("  ✅ 15 ingredients created");

  // ─────────────────────────────────────────────
  // 6. Meals
  // ─────────────────────────────────────────────
  console.log("📦 Creating meals...");
  const meal1 = await prisma.meal.create({
    data: {
      nameAr: "صدر دجاج مشوي مع رز بني",
      nameEn: "Grilled Chicken Breast with Brown Rice",
      descriptionAr: "صدر دجاج مشوي على الفحم مع رز بني وخضار طازجة",
      descriptionEn: "Charcoal-grilled chicken breast with brown rice and fresh vegetables",
      categoryId: catProtein.id,
      basePrice: 85,
      calories: 450,
      protein: 42,
      carbs: 35,
      fats: 12,
      fiber: 5,
      prepTime: 20,
    },
  });

  const meal2 = await prisma.meal.create({
    data: {
      nameAr: "سلمون مشوي مع خضار",
      nameEn: "Grilled Salmon with Veggies",
      descriptionAr: "فيليه سلمون مشوي مع خضار مشكلة على البخار",
      descriptionEn: "Grilled salmon fillet with steamed mixed vegetables",
      categoryId: catProtein.id,
      basePrice: 110,
      calories: 520,
      protein: 45,
      carbs: 20,
      fats: 28,
      fiber: 4,
      prepTime: 25,
    },
  });

  const meal3 = await prisma.meal.create({
    data: {
      nameAr: "ستاك لحم بقري",
      nameEn: "Beef Steak",
      descriptionAr: "ستاك لحم بقري مشوي مع بطاطا حلوة وسبانخ",
      descriptionEn: "Grilled beef steak with sweet potato and spinach",
      categoryId: catProtein.id,
      basePrice: 130,
      calories: 580,
      protein: 50,
      carbs: 25,
      fats: 30,
      fiber: 4,
      prepTime: 30,
    },
  });

  const meal4 = await prisma.meal.create({
    data: {
      nameAr: "بروتين بول",
      nameEn: "Protein Bowl",
      descriptionAr: "وعاء بروتين متكامل مع أرز ودجاج وخضار وصوص",
      descriptionEn: "Complete protein bowl with rice, chicken, veggies, and sauce",
      categoryId: catMainMeals.id,
      basePrice: 75,
      calories: 420,
      protein: 38,
      carbs: 40,
      fats: 14,
      fiber: 6,
      prepTime: 15,
    },
  });

  const meal5 = await prisma.meal.create({
    data: {
      nameAr: "سلطة سيزر",
      nameEn: "Caesar Salad",
      descriptionAr: "سلطة سيزر كلاسيكية مع دجاج مشوي وصلصة سيزر",
      descriptionEn: "Classic Caesar salad with grilled chicken and Caesar dressing",
      categoryId: catSalads.id,
      basePrice: 45,
      calories: 280,
      protein: 22,
      carbs: 15,
      fats: 16,
      fiber: 3,
      prepTime: 10,
    },
  });

  const meal6 = await prisma.meal.create({
    data: {
      nameAr: "سلطة جراد البحر",
      nameEn: "Seafood Salad",
      descriptionAr: "سلطة بحرية مع جمبري وسلمون وأفوكادو وسبانخ",
      descriptionEn: "Seafood salad with shrimp, salmon, avocado, and spinach",
      categoryId: catSalads.id,
      basePrice: 65,
      calories: 320,
      protein: 30,
      carbs: 12,
      fats: 18,
      fiber: 5,
      prepTime: 15,
    },
  });

  const meal7 = await prisma.meal.create({
    data: {
      nameAr: "بروتين شيك",
      nameEn: "Protein Shake",
      descriptionAr: "شيك بروتين بالشوكولاتة مع حليب قليل الدسم",
      descriptionEn: "Chocolate protein shake with skim milk",
      categoryId: catDrinks.id,
      basePrice: 30,
      calories: 220,
      protein: 30,
      carbs: 20,
      fats: 5,
      fiber: 1,
      prepTime: 5,
    },
  });

  const meal8 = await prisma.meal.create({
    data: {
      nameAr: "سموذي أخضر",
      nameEn: "Green Smoothie",
      descriptionAr: "سموذي أخضر مع سبانخ وموز وأفوكادو",
      descriptionEn: "Green smoothie with spinach, banana, and avocado",
      categoryId: catDrinks.id,
      basePrice: 28,
      calories: 150,
      protein: 5,
      carbs: 28,
      fats: 3,
      fiber: 6,
      prepTime: 5,
    },
  });

  const meal9 = await prisma.meal.create({
    data: {
      nameAr: "بانانا بوتس",
      nameEn: "Banana Oats",
      descriptionAr: "شوفان بالموز وزبدة الفول السوداني والعسل",
      descriptionEn: "Oats with banana, peanut butter, and honey",
      categoryId: catSnacks.id,
      basePrice: 25,
      calories: 280,
      protein: 12,
      carbs: 45,
      fats: 8,
      fiber: 5,
      prepTime: 8,
    },
  });

  const meal10 = await prisma.meal.create({
    data: {
      nameAr: "أفوكادو توست",
      nameEn: "Avocado Toast",
      descriptionAr: "توست بالأفوكادو والبيض والسبانخ",
      descriptionEn: "Toast with avocado, egg, and spinach",
      categoryId: catSnacks.id,
      basePrice: 35,
      calories: 320,
      protein: 10,
      carbs: 30,
      fats: 18,
      fiber: 7,
      prepTime: 10,
    },
  });

  const meal11 = await prisma.meal.create({
    data: {
      nameAr: "بطاطا حلوة محشوة",
      nameEn: "Stuffed Sweet Potato",
      descriptionAr: "بطاطا حلوة محشوة بالبروتين النباتي والخضار",
      descriptionEn: "Sweet potato stuffed with plant protein and vegetables",
      categoryId: catMainMeals.id,
      basePrice: 55,
      calories: 350,
      protein: 18,
      carbs: 50,
      fats: 10,
      fiber: 8,
      prepTime: 25,
    },
  });

  const meal12 = await prisma.meal.create({
    data: {
      nameAr: "بوريتو بروتين",
      nameEn: "Protein Burrito",
      descriptionAr: "بوريتو محشو بالدجاج والأرز والفاصوليا والخضار",
      descriptionEn: "Burrito stuffed with chicken, rice, beans, and vegetables",
      categoryId: catMainMeals.id,
      basePrice: 70,
      calories: 480,
      protein: 35,
      carbs: 45,
      fats: 18,
      fiber: 7,
      prepTime: 18,
    },
  });
  console.log("  ✅ 12 meals created");

  // ─────────────────────────────────────────────
  // 7. MealIngredients
  // ─────────────────────────────────────────────
  console.log("📦 Creating meal ingredients...");
  await prisma.mealIngredient.createMany({
    data: [
      // Meal 1: Grilled Chicken with Brown Rice
      { mealId: meal1.id, ingredientId: ingChicken.id, quantity: 200, unit: "g" },
      { mealId: meal1.id, ingredientId: ingBrownRice.id, quantity: 150, unit: "g" },
      { mealId: meal1.id, ingredientId: ingMixedVeggies.id, quantity: 100, unit: "g" },
      { mealId: meal1.id, ingredientId: ingOliveOil.id, quantity: 10, unit: "ml" },

      // Meal 2: Grilled Salmon with Veggies
      { mealId: meal2.id, ingredientId: ingSalmon.id, quantity: 180, unit: "g" },
      { mealId: meal2.id, ingredientId: ingMixedVeggies.id, quantity: 150, unit: "g" },
      { mealId: meal2.id, ingredientId: ingOliveOil.id, quantity: 15, unit: "ml" },
      { mealId: meal2.id, ingredientId: ingSpinach.id, quantity: 50, unit: "g" },

      // Meal 3: Beef Steak
      { mealId: meal3.id, ingredientId: ingChicken.id, quantity: 200, unit: "g" },
      { mealId: meal3.id, ingredientId: ingSweetPotato.id, quantity: 200, unit: "g" },
      { mealId: meal3.id, ingredientId: ingSpinach.id, quantity: 80, unit: "g" },
      { mealId: meal3.id, ingredientId: ingOliveOil.id, quantity: 10, unit: "ml" },

      // Meal 4: Protein Bowl
      { mealId: meal4.id, ingredientId: ingChicken.id, quantity: 150, unit: "g" },
      { mealId: meal4.id, ingredientId: ingWhiteRice.id, quantity: 150, unit: "g" },
      { mealId: meal4.id, ingredientId: ingMixedVeggies.id, quantity: 100, unit: "g" },
      { mealId: meal4.id, ingredientId: ingOliveOil.id, quantity: 10, unit: "ml" },

      // Meal 5: Caesar Salad
      { mealId: meal5.id, ingredientId: ingChicken.id, quantity: 120, unit: "g" },
      { mealId: meal5.id, ingredientId: ingSpinach.id, quantity: 100, unit: "g" },
      { mealId: meal5.id, ingredientId: ingGreekYogurt.id, quantity: 50, unit: "g" },
      { mealId: meal5.id, ingredientId: ingOliveOil.id, quantity: 10, unit: "ml" },

      // Meal 6: Seafood Salad
      { mealId: meal6.id, ingredientId: ingSalmon.id, quantity: 100, unit: "g" },
      { mealId: meal6.id, ingredientId: ingAvocado.id, quantity: 80, unit: "g" },
      { mealId: meal6.id, ingredientId: ingSpinach.id, quantity: 100, unit: "g" },
      { mealId: meal6.id, ingredientId: ingMixedVeggies.id, quantity: 80, unit: "g" },

      // Meal 7: Protein Shake
      { mealId: meal7.id, ingredientId: ingPlantProtein.id, quantity: 30, unit: "g" },
      { mealId: meal7.id, ingredientId: ingGreekYogurt.id, quantity: 100, unit: "g" },
      { mealId: meal7.id, ingredientId: ingBanana.id, quantity: 1, unit: "piece" },

      // Meal 8: Green Smoothie
      { mealId: meal8.id, ingredientId: ingSpinach.id, quantity: 80, unit: "g" },
      { mealId: meal8.id, ingredientId: ingBanana.id, quantity: 1, unit: "piece" },
      { mealId: meal8.id, ingredientId: ingAvocado.id, quantity: 50, unit: "g" },

      // Meal 9: Banana Oats
      { mealId: meal9.id, ingredientId: ingOats.id, quantity: 60, unit: "g" },
      { mealId: meal9.id, ingredientId: ingBanana.id, quantity: 1, unit: "piece" },
      { mealId: meal9.id, ingredientId: ingPeanutButter.id, quantity: 20, unit: "g" },

      // Meal 10: Avocado Toast
      { mealId: meal10.id, ingredientId: ingAvocado.id, quantity: 100, unit: "g" },
      { mealId: meal10.id, ingredientId: ingSpinach.id, quantity: 30, unit: "g" },
      { mealId: meal10.id, ingredientId: ingOliveOil.id, quantity: 5, unit: "ml" },

      // Meal 11: Stuffed Sweet Potato
      { mealId: meal11.id, ingredientId: ingSweetPotato.id, quantity: 250, unit: "g" },
      { mealId: meal11.id, ingredientId: ingPlantProtein.id, quantity: 40, unit: "g" },
      { mealId: meal11.id, ingredientId: ingMixedVeggies.id, quantity: 80, unit: "g" },
      { mealId: meal11.id, ingredientId: ingOliveOil.id, quantity: 5, unit: "ml" },

      // Meal 12: Protein Burrito
      { mealId: meal12.id, ingredientId: ingChicken.id, quantity: 150, unit: "g" },
      { mealId: meal12.id, ingredientId: ingWhiteRice.id, quantity: 100, unit: "g" },
      { mealId: meal12.id, ingredientId: ingMixedVeggies.id, quantity: 80, unit: "g" },
      { mealId: meal12.id, ingredientId: ingAvocado.id, quantity: 50, unit: "g" },
      { mealId: meal12.id, ingredientId: ingMarinara.id, quantity: 30, unit: "ml" },
    ],
  });
  console.log("  ✅ Meal ingredients created");

  // ─────────────────────────────────────────────
  // 8. MealOptions
  // ─────────────────────────────────────────────
  console.log("📦 Creating meal options...");
  await prisma.mealOption.createMany({
    data: [
      // Meal 1: Grilled Chicken with Brown Rice
      { mealId: meal1.id, type: "extra_protein", nameAr: "بروتين إضافي", nameEn: "Extra Protein", priceChange: 15, calChange: 120, protChange: 25, carbChange: 0, fatChange: 5 },
      { mealId: meal1.id, type: "no_oil", nameAr: "بدون زيت", nameEn: "No Oil", priceChange: 0, calChange: -50, protChange: 0, carbChange: 0, fatChange: -5 },
      { mealId: meal1.id, type: "sauce_swap", nameAr: "تبديل الصوص", nameEn: "Swap Sauce", priceChange: 0, calChange: -20, protChange: 0, carbChange: -5, fatChange: -3 },

      // Meal 2: Grilled Salmon with Veggies
      { mealId: meal2.id, type: "extra_protein", nameAr: "بروتين إضافي", nameEn: "Extra Protein", priceChange: 20, calChange: 130, protChange: 28, carbChange: 0, fatChange: 6 },
      { mealId: meal2.id, type: "no_salt", nameAr: "بدون ملح", nameEn: "No Salt", priceChange: 0, calChange: 0, protChange: 0, carbChange: 0, fatChange: 0 },

      // Meal 4: Protein Bowl
      { mealId: meal4.id, type: "extra_protein", nameAr: "بروتين إضافي", nameEn: "Extra Protein", priceChange: 12, calChange: 100, protChange: 22, carbChange: 0, fatChange: 4 },
      { mealId: meal4.id, type: "no_sauce", nameAr: "بدون صوص", nameEn: "No Sauce", priceChange: 0, calChange: -30, protChange: 0, carbChange: -8, fatChange: -2 },
      { mealId: meal4.id, type: "add", nameAr: "أفوكادو", nameEn: "Add Avocado", priceChange: 8, calChange: 80, protChange: 1, carbChange: 4, fatChange: 7 },

      // Meal 5: Caesar Salad
      { mealId: meal5.id, type: "remove", nameAr: "بدون دجاج", nameEn: "No Chicken", priceChange: -10, calChange: -150, protChange: -22, carbChange: 0, fatChange: -5 },
      { mealId: meal5.id, type: "no_oil", nameAr: "بدون زيت", nameEn: "No Oil", priceChange: 0, calChange: -40, protChange: 0, carbChange: 0, fatChange: -4 },

      // Meal 11: Stuffed Sweet Potato
      { mealId: meal11.id, type: "extra_protein", nameAr: "بروتين إضافي", nameEn: "Extra Protein", priceChange: 10, calChange: 90, protChange: 20, carbChange: 0, fatChange: 3 },
      { mealId: meal11.id, type: "no_oil", nameAr: "بدون زيت", nameEn: "No Oil", priceChange: 0, calChange: -30, protChange: 0, carbChange: 0, fatChange: -3 },

      // Meal 12: Protein Burrito
      { mealId: meal12.id, type: "extra_protein", nameAr: "بروتين إضافي", nameEn: "Extra Protein", priceChange: 12, calChange: 110, protChange: 24, carbChange: 0, fatChange: 5 },
      { mealId: meal12.id, type: "no_sauce", nameAr: "بدون صوص", nameEn: "No Sauce", priceChange: 0, calChange: -25, protChange: 0, carbChange: -6, fatChange: -1 },
      { mealId: meal12.id, type: "add", nameAr: "جبن", nameEn: "Add Cheese", priceChange: 5, calChange: 60, protChange: 4, carbChange: 0, fatChange: 5 },
    ],
  });
  console.log("  ✅ Meal options created");

  // ─────────────────────────────────────────────
  // 9. Subscription Plans
  // ─────────────────────────────────────────────
  console.log("📦 Creating subscription plans...");
  const planWeekly1 = await prisma.subscriptionPlan.create({
    data: {
      nameAr: "أسبوعي 1 وجبة",
      nameEn: "Weekly 1 Meal",
      type: "weekly",
      price: 350,
      mealsPerDay: 1,
      daysCount: 7,
    },
  });

  const planWeekly2 = await prisma.subscriptionPlan.create({
    data: {
      nameAr: "أسبوعي 2 وجبة",
      nameEn: "Weekly 2 Meals",
      type: "weekly",
      price: 600,
      mealsPerDay: 2,
      daysCount: 7,
    },
  });

  const planMonthly1 = await prisma.subscriptionPlan.create({
    data: {
      nameAr: "شهري 1 وجبة",
      nameEn: "Monthly 1 Meal",
      type: "monthly",
      price: 1200,
      mealsPerDay: 1,
      daysCount: 30,
    },
  });

  const planMonthly2 = await prisma.subscriptionPlan.create({
    data: {
      nameAr: "شهري 2 وجبة",
      nameEn: "Monthly 2 Meals",
      type: "monthly",
      price: 2000,
      mealsPerDay: 2,
      daysCount: 30,
    },
  });
  console.log("  ✅ 4 subscription plans created");

  // ─────────────────────────────────────────────
  // 10. Subscriptions (for customer 1)
  // ─────────────────────────────────────────────
  console.log("📦 Creating subscriptions...");
  const now = new Date();
  const sub1 = await prisma.subscription.create({
    data: {
      userId: customer1.id,
      planId: planWeekly1.id,
      status: "active",
      dietaryGoal: "lose_weight",
      startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7),
      totalMeals: 7,
      usedMeals: 3,
      remainingMeals: 4,
      discountPercent: 10,
    },
  });

  const sub2 = await prisma.subscription.create({
    data: {
      userId: customer1.id,
      planId: planMonthly1.id,
      status: "active",
      dietaryGoal: "lose_weight",
      startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()),
      totalMeals: 30,
      usedMeals: 12,
      remainingMeals: 18,
      discountPercent: 10,
    },
  });
  console.log("  ✅ 2 subscriptions created");

  // ─────────────────────────────────────────────
  // 11. Wallet & Loyalty for customers
  // ─────────────────────────────────────────────
  console.log("📦 Creating wallets and loyalty points...");
  await prisma.wallet.create({
    data: {
      userId: customer1.id,
      balance: 150,
      totalCashback: 50,
      totalRefunds: 0,
      transactions: {
        create: [
          { type: "cashback", amount: 25, balanceAfter: 25, reference: "ORDER-CASHBACK" },
          { type: "topup", amount: 200, balanceAfter: 225, reference: "TOPUP-001" },
          { type: "purchase", amount: -75, balanceAfter: 150, reference: "ORDER-PURCHASE" },
        ],
      },
    },
  });

  await prisma.wallet.create({
    data: {
      userId: customer2.id,
      balance: 80,
      totalCashback: 30,
      totalRefunds: 0,
      transactions: {
        create: [
          { type: "cashback", amount: 30, balanceAfter: 30, reference: "ORDER-CASHBACK" },
          { type: "topup", amount: 100, balanceAfter: 130, reference: "TOPUP-002" },
          { type: "purchase", amount: -50, balanceAfter: 80, reference: "ORDER-PURCHASE" },
        ],
      },
    },
  });

  await prisma.loyaltyPoints.create({
    data: {
      userId: customer1.id,
      points: 450,
      totalEarned: 600,
      totalRedeemed: 150,
      history: {
        create: [
          { type: "earn", points: 200, reference: "ORDER-001" },
          { type: "earn", points: 150, reference: "ORDER-003" },
          { type: "earn", points: 250, reference: "ORDER-005" },
          { type: "redeem", points: -150, reference: "REDEEM-001" },
        ],
      },
    },
  });

  await prisma.loyaltyPoints.create({
    data: {
      userId: customer2.id,
      points: 200,
      totalEarned: 200,
      totalRedeemed: 0,
      history: {
        create: [
          { type: "earn", points: 200, reference: "ORDER-004" },
        ],
      },
    },
  });
  console.log("  ✅ 2 wallets and 2 loyalty point records created");

  // ─────────────────────────────────────────────
  // 12. Coupons
  // ─────────────────────────────────────────────
  console.log("📦 Creating coupons...");
  await prisma.coupon.createMany({
    data: [
      {
        code: "HEALTHY20",
        type: "percentage",
        value: 20,
        minOrder: 100,
        maxUses: 100,
        usedCount: 15,
        validFrom: new Date("2024-01-01"),
        validTo: new Date("2025-12-31"),
        isActive: true,
        appliesTo: "all",
      },
      {
        code: "WELCOME15",
        type: "fixed",
        value: 15,
        minOrder: 50,
        maxUses: 500,
        usedCount: 230,
        validFrom: new Date("2024-01-01"),
        validTo: new Date("2025-12-31"),
        isActive: true,
        appliesTo: "all",
      },
      {
        code: "SUB10",
        type: "percentage",
        value: 10,
        minOrder: 0,
        maxUses: 200,
        usedCount: 45,
        validFrom: new Date("2024-01-01"),
        validTo: new Date("2025-12-31"),
        isActive: true,
        appliesTo: "subscriptions",
      },
    ],
  });
  console.log("  ✅ 3 coupons created");

  // ─────────────────────────────────────────────
  // 13. Daily Menu (today)
  // ─────────────────────────────────────────────
  console.log("📦 Creating today's daily menu...");
  const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD
  const dailyMenu = await prisma.dailyMenu.create({
    data: {
      date: todayStr,
      isOpen: true,
      status: "active",
      meals: {
        create: [
          { mealId: meal1.id, maxQty: 40, currentQty: 12 },
          { mealId: meal2.id, maxQty: 30, currentQty: 8 },
          { mealId: meal3.id, maxQty: 25, currentQty: 5 },
          { mealId: meal4.id, maxQty: 50, currentQty: 20 },
          { mealId: meal5.id, maxQty: 45, currentQty: 15 },
          { mealId: meal6.id, maxQty: 30, currentQty: 7 },
          { mealId: meal7.id, maxQty: 50, currentQty: 25 },
          { mealId: meal9.id, maxQty: 40, currentQty: 10 },
        ],
      },
    },
  });
  console.log(`  ✅ Daily menu created for ${todayStr} with 8 meals`);

  // ─────────────────────────────────────────────
  // 14. Orders
  // ─────────────────────────────────────────────
  console.log("📦 Creating orders...");
  const order1 = await prisma.order.create({
    data: {
      orderNumber: "ORD-001",
      userId: customer1.id,
      subscriptionId: sub1.id,
      type: "subscription",
      status: "delivered",
      paymentMethod: "online",
      paymentStatus: "paid",
      subtotal: 85,
      discount: 8.5,
      deliveryFee: 0,
      total: 76.5,
      address: "شارع الملك فهد، الرياض",
      notes: "بدون بصل",
      rating: 5,
      tip: 10,
      preparedBy: kitchen.id,
      deliveredBy: delivery.id,
      createdById: callcenter.id,
      items: {
        create: [
          {
            mealId: meal1.id,
            mealName: meal1.nameAr,
            price: 85,
            quantity: 1,
            calories: meal1.calories,
            protein: meal1.protein,
            carbs: meal1.carbs,
            fats: meal1.fats,
            customizations: '{"no_oil": true}',
            specialNotes: "بدون بصل",
          },
        ],
      },
      transactions: {
        create: {
          type: "payment",
          amount: 76.5,
          method: "online",
          reference: "TXN-001",
        },
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: "ORD-002",
      userId: customer1.id,
      type: "regular",
      status: "pending",
      paymentMethod: "cash",
      paymentStatus: "pending",
      subtotal: 170,
      discount: 0,
      deliveryFee: 15,
      total: 185,
      address: "شارع التحلية، جدة",
      createdById: cashier.id,
      items: {
        create: [
          {
            mealId: meal4.id,
            mealName: meal4.nameAr,
            price: 75,
            quantity: 1,
            calories: meal4.calories,
            protein: meal4.protein,
            carbs: meal4.carbs,
            fats: meal4.fats,
            customizations: '{"extra_protein": true}',
          },
          {
            mealId: meal7.id,
            mealName: meal7.nameAr,
            price: 30,
            quantity: 1,
            calories: meal7.calories,
            protein: meal7.protein,
            carbs: meal7.carbs,
            fats: meal7.fats,
            customizations: '{}',
          },
          {
            mealId: meal9.id,
            mealName: meal9.nameAr,
            price: 25,
            quantity: 1,
            calories: meal9.calories,
            protein: meal9.protein,
            carbs: meal9.carbs,
            fats: meal9.fats,
            customizations: '{}',
            specialNotes: "إضافة عسل",
          },
        ],
      },
      transactions: {
        create: {
          type: "payment",
          amount: 185,
          method: "cash",
          reference: "TXN-002",
        },
      },
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: "ORD-003",
      userId: customer2.id,
      type: "regular",
      status: "confirmed",
      paymentMethod: "online",
      paymentStatus: "paid",
      subtotal: 110,
      discount: 0,
      deliveryFee: 15,
      total: 125,
      address: "حي النزهة، الرياض",
      createdById: callcenter.id,
      items: {
        create: [
          {
            mealId: meal2.id,
            mealName: meal2.nameAr,
            price: 110,
            quantity: 1,
            calories: meal2.calories,
            protein: meal2.protein,
            carbs: meal2.carbs,
            fats: meal2.fats,
            customizations: '{"no_salt": true}',
          },
        ],
      },
      transactions: {
        create: {
          type: "payment",
          amount: 125,
          method: "online",
          reference: "TXN-003",
        },
      },
    },
  });

  const order4 = await prisma.order.create({
    data: {
      orderNumber: "ORD-004",
      userId: customer2.id,
      type: "regular",
      status: "preparing",
      paymentMethod: "cash",
      paymentStatus: "pending",
      subtotal: 95,
      discount: 0,
      deliveryFee: 15,
      total: 110,
      address: "حي الروضة، الرياض",
      preparedBy: kitchen.id,
      createdById: cashier.id,
      items: {
        create: [
          {
            mealId: meal5.id,
            mealName: meal5.nameAr,
            price: 45,
            quantity: 1,
            calories: meal5.calories,
            protein: meal5.protein,
            carbs: meal5.carbs,
            fats: meal5.fats,
            customizations: '{}',
          },
          {
            mealId: meal8.id,
            mealName: meal8.nameAr,
            price: 28,
            quantity: 1,
            calories: meal8.calories,
            protein: meal8.protein,
            carbs: meal8.carbs,
            fats: meal8.fats,
            customizations: '{}',
          },
        ],
      },
      transactions: {
        create: {
          type: "payment",
          amount: 110,
          method: "cash",
          reference: "TXN-004",
        },
      },
    },
  });

  const order5 = await prisma.order.create({
    data: {
      orderNumber: "ORD-005",
      userId: customer1.id,
      subscriptionId: sub2.id,
      type: "subscription",
      status: "ready",
      paymentMethod: "online",
      paymentStatus: "paid",
      subtotal: 130,
      discount: 13,
      deliveryFee: 0,
      total: 117,
      address: "شارع الملك فهد، الرياض",
      preparedBy: kitchen.id,
      createdById: callcenter.id,
      items: {
        create: [
          {
            mealId: meal3.id,
            mealName: meal3.nameAr,
            price: 130,
            quantity: 1,
            calories: meal3.calories,
            protein: meal3.protein,
            carbs: meal3.carbs,
            fats: meal3.fats,
            customizations: '{"extra_protein": true}',
          },
        ],
      },
      transactions: {
        create: {
          type: "payment",
          amount: 117,
          method: "online",
          reference: "TXN-005",
        },
      },
    },
  });

  const order6 = await prisma.order.create({
    data: {
      orderNumber: "ORD-006",
      userId: customer2.id,
      type: "regular",
      status: "out_delivery",
      paymentMethod: "online",
      paymentStatus: "paid",
      subtotal: 140,
      discount: 0,
      deliveryFee: 15,
      total: 155,
      address: "حي الملقا، الرياض",
      preparedBy: kitchen.id,
      deliveredBy: delivery.id,
      createdById: cashier.id,
      items: {
        create: [
          {
            mealId: meal12.id,
            mealName: meal12.nameAr,
            price: 70,
            quantity: 1,
            calories: meal12.calories,
            protein: meal12.protein,
            carbs: meal12.carbs,
            fats: meal12.fats,
            customizations: '{"extra_protein": true}',
          },
          {
            mealId: meal10.id,
            mealName: meal10.nameAr,
            price: 35,
            quantity: 1,
            calories: meal10.calories,
            protein: meal10.protein,
            carbs: meal10.carbs,
            fats: meal10.fats,
            customizations: '{}',
          },
        ],
      },
      delivery: {
        create: {
          driverId: delivery.id,
          status: "picked_up",
        },
      },
      transactions: {
        create: {
          type: "payment",
          amount: 155,
          method: "online",
          reference: "TXN-006",
        },
      },
    },
  });
  console.log("  ✅ 6 orders created with items, transactions, and delivery");

  // ─────────────────────────────────────────────
  // 15. Reviews
  // ─────────────────────────────────────────────
  console.log("📦 Creating reviews...");
  await prisma.review.createMany({
    data: [
      {
        userId: customer1.id,
        mealId: meal1.id,
        orderId: order1.id,
        rating: 5,
        deliveryRating: 5,
        comment: "وجبة ممتازة! الدجاج مشوي بشكل مثالي والأرز لذيذ جداً.",
      },
      {
        userId: customer1.id,
        mealId: meal4.id,
        orderId: order2.id,
        rating: 4,
        deliveryRating: 4,
        comment: "بروتين بول رائع، لكن أتمنى لو الكمية أكبر شوية.",
      },
      {
        userId: customer2.id,
        mealId: meal2.id,
        orderId: order3.id,
        rating: 5,
        comment: "السلمون طازج ونضيف! أفضل سلمون جربته.",
      },
      {
        userId: customer2.id,
        mealId: meal5.id,
        orderId: order4.id,
        rating: 3,
        deliveryRating: 4,
        comment: "السلطة جيدة لكن الصوص كان زادة شوية.",
      },
    ],
  });
  console.log("  ✅ 4 reviews created");

  // ─────────────────────────────────────────────
  // 16. Complaints
  // ─────────────────────────────────────────────
  console.log("📦 Creating complaints...");
  await prisma.complaint.createMany({
    data: [
      {
        userId: customer2.id,
        orderId: order4.id,
        subject: "تأخير في التوصيل",
        description: "الطلب تأخر أكثر من 45 دقيقة عن الوقت المتوقع. أتمنى تحسين خدمة التوصيل.",
        status: "open",
        priority: "high",
        assignedTo: manager.id,
      },
      {
        userId: customer1.id,
        orderId: order2.id,
        subject: "طلب ناقص",
        description: "لم يصل طلب السموذي مع الطلب رغم إضافته في الطلب. أرجو المعالجة.",
        status: "in_progress",
        priority: "medium",
        assignedTo: callcenter.id,
        response: "نعتذر عن الإزعاج، سنقوم بإرسال السموذي مجاناً مع طلبك القادم.",
      },
    ],
  });
  console.log("  ✅ 2 complaints created");

  // ─────────────────────────────────────────────
  // 17. Gift Cards
  // ─────────────────────────────────────────────
  console.log("📦 Creating gift cards...");
  await prisma.giftCard.create({
    data: {
      code: "GIFT-2024-001",
      value: 100,
      balance: 0,
      createdBy: admin.id,
      usedBy: customer1.id,
      isActive: true,
      expiresAt: new Date("2025-12-31"),
    },
  });

  await prisma.giftCard.create({
    data: {
      code: "GIFT-2024-002",
      value: 200,
      balance: 200,
      createdBy: admin.id,
      isActive: true,
      expiresAt: new Date("2025-12-31"),
    },
  });
  console.log("  ✅ 2 gift cards created (1 used, 1 active)");

  // ─────────────────────────────────────────────
  // 18. Notifications (for customer 1)
  // ─────────────────────────────────────────────
  console.log("📦 Creating notifications...");
  await prisma.notification.createMany({
    data: [
      {
        userId: customer1.id,
        title: "تم تأكيد طلبك",
        body: "تم تأكيد طلبك ORD-005 وهو الآن قيد التحضير في المطبخ.",
        type: "order",
        channel: "push",
        isRead: true,
      },
      {
        userId: customer1.id,
        title: "عرض خاص! خصم 20%",
        body: "استخدم كود HEALTHY20 للحصول على خصم 20% على طلبك القادم.",
        type: "promo",
        channel: "push",
        isRead: false,
      },
      {
        userId: customer1.id,
        title: "طلبك جاهز للتوصيل",
        body: "طلبك ORD-005 جاهز وسيتم تسليمه قريباً.",
        type: "order",
        channel: "sms",
        isRead: false,
      },
      {
        userId: customer1.id,
        title: "تم إضافة نقاط ولاء",
        body: "حصلت على 250 نقطة ولاء من طلبك الأخير. رصيدك الحالي 450 نقطة.",
        type: "loyalty",
        channel: "push",
        isRead: true,
      },
      {
        userId: customer1.id,
        title: "اشتراكك شارف على الانتهاء",
        body: "اشتراكك الأسبوعي سينتهي خلال 4 أيام. جدده الآن واحصل على خصم 10% إضافي!",
        type: "subscription",
        channel: "email",
        isRead: false,
      },
    ],
  });
  console.log("  ✅ 5 notifications created for customer 1");

  console.log("\n✅ Seed completed successfully!");
  console.log("=".repeat(50));
  console.log("Summary:");
  console.log("  - 8 Users (admin, manager, cashier, kitchen, delivery, callcenter, 2 customers)");
  console.log("  - 2 Customer Profiles");
  console.log("  - 5 Staff Profiles");
  console.log("  - 6 Categories");
  console.log("  - 15 Ingredients");
  console.log("  - 12 Meals");
  console.log("  - MealIngredients links");
  console.log("  - MealOptions for several meals");
  console.log("  - 4 Subscription Plans");
  console.log("  - 2 Subscriptions");
  console.log("  - 2 Wallets with transactions");
  console.log("  - 2 Loyalty point records with history");
  console.log("  - 3 Coupons");
  console.log("  - 1 Daily Menu with 8 meals");
  console.log("  - 6 Orders with items and transactions");
  console.log("  - 4 Reviews");
  console.log("  - 2 Complaints");
  console.log("  - 2 Gift Cards");
  console.log("  - 5 Notifications");
  console.log("  - 5 Allergies");
  console.log("  - 3 Suppliers");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });