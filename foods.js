// Meals already recorded on past days, for the mockup. Each food is:
// [name, amount, calories, protein, carbs, fat], with the last three in grams.
const SAMPLE_MEALS = {
  '2026-12-22': {
    breakfast: [
      ['Plain 0% Greek Yogurt', '200g', 180, 20, 7, 0],
      ['Rolled Oats', '40g', 155, 5, 27, 3],
      ['Mixed Berries', '100g', 52, 1, 12, 0],
      ['Chopped Almonds', '15g', 96, 3, 3, 8],
      ['Low-fat Cottage Cheese side', '50g', 55, 6, 1, 3],
    ],
    lunch: [
      ['Cooked Chicken Breast', '115g', 176, 35, 0, 4],
      ['Large Whole Wheat Wrap', '1 pc', 179, 6, 32, 3],
      ['Hummus', '30g', 73, 2, 5, 5],
      ['Cucumber, Lettuce, & Tomato', '1 cup', 24, 1, 5, 0],
      ['Medium Apple', '1 pc', 101, 1, 13, 5],
    ],
    dinner: [
      ['Baked Salmon Fillet', '145g', 284, 35, 0, 16],
      ['Cooked Jasmine Rice', '170g', 217, 4, 48, 1],
      ['Roasted Broccoli', '1 cup', 32, 1, 7, 0],
      ['Olive Oil Drizzle', '5 ml', 45, 0, 0, 5],
    ],
  },
  '2026-12-21': {
    breakfast: [
      ['Scrambled Eggs', '2 large', 182, 12, 2, 14],
      ['Whole Wheat Toast', '2 slices', 160, 8, 27, 2],
      ['Banana', '1 pc', 105, 1, 27, 0],
    ],
    lunch: [
      ['Grilled Chicken Salad', '1 bowl', 350, 38, 14, 16],
      ['Cooked Brown Rice', '150g', 168, 4, 35, 1],
      ['Orange', '1 pc', 62, 1, 15, 0],
    ],
    dinner: [
      ['Lean Beef Stir-fry', '200g', 420, 36, 18, 22],
      ['Egg Noodles', '150g', 207, 7, 38, 3],
      ['Steamed Green Beans', '1 cup', 44, 2, 10, 0],
      ['Dark Chocolate', '25g', 152, 2, 11, 11],
    ],
  },
};

// The foods people can pick from on the Add Food page. Each food is:
// [name, amount, calories, protein, carbs, fat], with the last three in grams.
// The amount is one portion, and the calories are for that portion.
const FOOD_CHOICES = {
  breakfast: [
    ['Boiled Eggs', '1 pc', 72, 6, 0, 5],
    ['Scrambled Eggs', '2 large', 182, 12, 2, 14],
    ['Whole Wheat Toast', '2 slices', 160, 8, 27, 2],
    ['Rolled Oats', '40g', 155, 5, 27, 3],
    ['Pancakes', '1 pc', 86, 2, 11, 4],
    ['Banana', '1 pc', 105, 1, 27, 0],
    ['Avocado', '1/2 pc', 120, 1, 6, 11],
    ['Peanut Butter', '1 tbsp', 94, 4, 3, 8],
    ['Low-fat Milk', '1 cup', 102, 8, 12, 2],
    ['Orange Juice', '1 cup', 112, 2, 26, 0],
  ],
  lunch: [
    ['Grilled Chicken Breast', '100g', 165, 31, 0, 4],
    ['White Rice', '1 cup', 205, 4, 45, 0],
    ['Tuna Sandwich', '1 pc', 295, 19, 30, 11],
    ['Chicken Wrap', '1 pc', 357, 24, 36, 13],
    ['Caesar Salad', '1 bowl', 330, 10, 14, 26],
    ['Cheeseburger', '1 pc', 322, 17, 32, 14],
    ['Baked Potato', '1 medium', 161, 4, 37, 0],
    ['Black Beans', '1/2 cup', 114, 8, 20, 0],
    ['Vegetable Soup', '1 cup', 94, 3, 16, 2],
    ['Apple', '1 pc', 95, 0, 25, 0],
  ],
  dinner: [
    ['Baked Salmon', '100g', 206, 22, 0, 12],
    ['Beef Steak', '100g', 243, 27, 0, 15],
    ['Roasted Chicken Thigh', '100g', 199, 25, 0, 11],
    ['Grilled Shrimp', '100g', 99, 24, 0, 0],
    ['Tofu Stir-fry', '1 cup', 228, 14, 16, 12],
    ['Spaghetti with Tomato Sauce', '1 cup', 255, 9, 48, 3],
    ['Pizza', '1 slice', 285, 12, 36, 10],
    ['Brown Rice', '1 cup', 218, 5, 46, 2],
    ['Mashed Potatoes', '1 cup', 237, 4, 35, 9],
    ['Steamed Broccoli', '1 cup', 55, 4, 11, 1],
  ],
};
