// Sample meals until people can record their own. Each food is:
// [name, amount, calories, protein, carbs, fat], with the last three in grams.
const SAMPLE_MEALS = {
  today: {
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
  monday: {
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
