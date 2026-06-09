const MENU = {
  "Hot Beverages": [
    { name: "Espresso", desc: "Double shot, rich & bold", price: 80, veg: true, best: true },
    { name: "Cappuccino", desc: "Espresso, steamed milk & foam", price: 120, veg: true, best: true },
    { name: "Latte", desc: "Smooth espresso with creamy milk", price: 130, veg: true },
    { name: "Flat White", desc: "Velvety microfoam espresso", price: 130, veg: true },
    { name: "Americano", desc: "Espresso diluted with hot water", price: 90, veg: true },
    { name: "Mocha", desc: "Espresso, chocolate & whipped cream", price: 150, veg: true, best: true },
    { name: "Hot Chocolate", desc: "Rich cocoa with steamed milk", price: 110, veg: true },
    { name: "Masala Chai", desc: "Spiced Indian tea with milk", price: 80, veg: true },
    { name: "Filter Coffee", desc: "South Indian style decoction", price: 70, veg: true, best: true },
  ],
  "Cold Beverages": [
    { name: "Cold Brew", desc: "Slow-steeped, smooth & refreshing", price: 160, veg: true },
    { name: "Iced Latte", desc: "Chilled latte over ice", price: 150, veg: true },
    { name: "Frappuccino", desc: "Blended coffee with cream", price: 180, veg: true, best: true },
    { name: "Iced Matcha Latte", desc: "Premium matcha & oat milk", price: 170, veg: true, isnew: true },
    { name: "Mango Smoothie", desc: "Fresh mango blended with yogurt", price: 120, veg: true, isnew: true },
    { name: "Fresh Fruit Juice", desc: "Orange, Watermelon or Mixed", price: 100, veg: true },
    { name: "Rose Milk", desc: "Chilled rose syrup & cold milk", price: 80, veg: true },
    { name: "Lemon Iced Tea", desc: "Fresh brewed & chilled", price: 90, veg: true },
  ],
  "Snacks & Starters": [
    { name: "Garlic Bread", desc: "Toasted with herb butter", price: 90, veg: true },
    { name: "Bruschetta", desc: "Tomato, basil & olive oil on toast", price: 130, veg: true, best: true },
    { name: "Nachos", desc: "With salsa & sour cream", price: 180, veg: true },
    { name: "Veg Spring Rolls", desc: "Crispy, with sweet chili dip", price: 150, veg: true },
    { name: "Chicken Wings", desc: "BBQ glazed, served with dip", price: 220, veg: false, best: true },
    { name: "Soup of the Day", desc: "Ask server for today's special", price: 120, veg: true },
  ],
  "Sandwiches & Wraps": [
    { name: "Veg Club Sandwich", desc: "Layers of veggies & cheese", price: 160, veg: true },
    { name: "Grilled Chicken Sandwich", desc: "Lettuce, tomato & garlic mayo", price: 200, veg: false, best: true },
    { name: "Paneer Tikka Wrap", desc: "Spiced paneer with mint chutney", price: 180, veg: true, best: true },
    { name: "Tuna Melt Sandwich", desc: "Classic tuna with cheddar", price: 220, veg: false },
    { name: "Mushroom Quesadilla", desc: "Cheesy mushroom in crispy tortilla", price: 190, veg: true, isnew: true },
  ],
  "Mains": [
    { name: "Pasta Arrabiata", desc: "Spicy tomato sauce, penne", price: 250, veg: true },
    { name: "Pasta Alfredo", desc: "Creamy white sauce, fettuccine", price: 270, veg: true, best: true },
    { name: "Margherita Pizza", desc: "Classic tomato & mozzarella", price: 290, veg: true },
    { name: "BBQ Chicken Pizza", desc: "Smoky BBQ sauce & fresh veggies", price: 320, veg: false, best: true },
    { name: "Grilled Chicken Plate", desc: "With grilled veggies & peri peri", price: 300, veg: false },
    { name: "Veggie Buddha Bowl", desc: "Grains, greens & tahini drizzle", price: 260, veg: true, isnew: true },
    { name: "Palak Paneer Rice Bowl", desc: "Indian cottage cheese in spinach gravy", price: 240, veg: true },
  ],
  "Desserts": [
    { name: "Chocolate Lava Cake", desc: "Warm with vanilla ice cream", price: 160, veg: true, best: true },
    { name: "Cheesecake Slice", desc: "New York style, berry compote", price: 150, veg: true },
    { name: "Tiramisu", desc: "Classic Italian, coffee-soaked", price: 170, veg: true, best: true },
    { name: "Waffles", desc: "With maple syrup & fresh fruit", price: 180, veg: true },
    { name: "Brownie Sundae", desc: "Fudge brownie & 2 scoops ice cream", price: 160, veg: true },
    { name: "Gulab Jamun", desc: "2 pieces, warm with rabri", price: 100, veg: true },
  ]
};

const MENU_ICONS = {
  "Hot Beverages": "☕",
  "Cold Beverages": "🧊",
  "Snacks & Starters": "🥨",
  "Sandwiches & Wraps": "🥪",
  "Mains": "🍽️",
  "Desserts": "🍰"
};

function findItem(query) {
  const q = query.toLowerCase().trim();
  for (const [, items] of Object.entries(MENU)) {
    for (const item of items) {
      if (item.name.toLowerCase().includes(q) || q.includes(item.name.toLowerCase())) {
        return { ...item };
      }
    }
  }
  return null;
}

function getMenuText() {
  let text = "📋 *DBT Cafe Menu* — All prices include taxes\n";
  text += "━━━━━━━━━━━━━━━━━━━━━\n\n";
  for (const [category, items] of Object.entries(MENU)) {
    const icon = MENU_ICONS[category];
    text += `${icon} *${category}*\n`;
    for (const item of items) {
      const veg = item.veg ? "🟢" : "🔴";
      const badge = item.best ? " ⭐" : item.isnew ? " 🆕" : "";
      text += `  ${veg} ${item.name}${badge} — ₹${item.price}\n`;
      text += `     _${item.desc}_\n`;
    }
    text += "\n";
  }
  text += "━━━━━━━━━━━━━━━━━━━━━\n";
  text += "Reply with an item name to order, or type *menu* anytime!";
  return text;
}

function getCategoryMenu(category) {
  const items = MENU[category];
  if (!items) return null;
  const icon = MENU_ICONS[category];
  let text = `${icon} *${category}*\n━━━━━━━━━━━\n`;
  items.forEach((item, i) => {
    const veg = item.veg ? "🟢" : "🔴";
    const badge = item.best ? " ⭐Best Seller" : item.isnew ? " 🆕New" : "";
    text += `${i + 1}. ${veg} *${item.name}*${badge}\n`;
    text += `   ${item.desc}\n`;
    text += `   💰 ₹${item.price}\n\n`;
  });
  text += "Reply with item name to add to cart!";
  return text;
}

module.exports = { MENU, findItem, getMenuText, getCategoryMenu, MENU_ICONS };
