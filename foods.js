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
