// Builds WhatsApp Cloud API message payloads

function textMsg(to, text) {
  return {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: text, preview_url: false }
  };
}

// Interactive button message (max 3 buttons)
function buttonMsg(to, bodyText, buttons, headerText = null, footerText = null) {
  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: {
        buttons: buttons.map(btn => ({
          type: "reply",
          reply: { id: btn.id, title: btn.title.substring(0, 20) }
        }))
      }
    }
  };
  if (headerText) payload.interactive.header = { type: "text", text: headerText };
  if (footerText) payload.interactive.footer = { text: footerText };
  return payload;
}

// Interactive list message (up to 10 items per section)
function listMsg(to, bodyText, buttonLabel, sections, headerText = null, footerText = null) {
  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: bodyText },
      action: {
        button: buttonLabel.substring(0, 20),
        sections: sections.map(section => ({
          title: section.title.substring(0, 24),
          rows: section.rows.map(row => ({
            id: row.id,
            title: row.title.substring(0, 24),
            description: row.description ? row.description.substring(0, 72) : undefined
          }))
        }))
      }
    }
  };
  if (headerText) payload.interactive.header = { type: "text", text: headerText };
  if (footerText) payload.interactive.footer = { text: footerText };
  return payload;
}

// Build main menu list message
function mainMenuMsg(to) {
  return listMsg(
    to,
    "Welcome to *DBT Cafe* ☕\nRight beside *Mira Road Railway Station*!\n\nHow can I help you today?",
    "📋 Show Options",
    [
      {
        title: "Food & Drinks",
        rows: [
          { id: "menu", title: "📋 Full Menu", description: "Browse all 44 items across 6 categories" },
          { id: "order", title: "🛒 Place Order", description: "Add items to cart & checkout" },
          { id: "delivery", title: "🚴 Order Online", description: "Zomato & Swiggy delivery" },
          { id: "offers", title: "🎁 Offers & Deals", description: "Today's active promo codes" },
        ]
      },
      {
        title: "Visit Us",
        rows: [
          { id: "booking", title: "📅 Book a Table", description: "Reserve a table in advance" },
          { id: "findus", title: "📍 Find Us", description: "Location, directions & parking" },
          { id: "hours", title: "🕐 Opening Hours", description: "Daily timings" },
          { id: "wifi", title: "📶 Free WiFi", description: "Network name & password" },
        ]
      },
      {
        title: "Support",
        rows: [
          { id: "contact", title: "📞 Contact Us", description: "Call, WhatsApp or Email" },
          { id: "complaint", title: "🚨 Lodge Complaint", description: "We respond in 2 hours" },
          { id: "rate", title: "⭐ Rate Us", description: "Share your experience" },
        ]
      }
    ],
    "DBT Cafe Assistant",
    "Type anything or pick from the list"
  );
}

// Menu category list
function menuCategoryMsg(to) {
  return listMsg(
    to,
    "Here's our menu across *6 categories* — 44 items total 🍽️\n\nPick a category to browse:",
    "🗂️ Pick Category",
    [{
      title: "Menu Categories",
      rows: [
        { id: "cat_hot", title: "☕ Hot Beverages", description: "9 items — Espresso to Filter Coffee" },
        { id: "cat_cold", title: "🧊 Cold Beverages", description: "8 items — Cold Brew to Rose Milk" },
        { id: "cat_snacks", title: "🥨 Snacks & Starters", description: "6 items — Wings, Nachos & more" },
        { id: "cat_wraps", title: "🥪 Sandwiches & Wraps", description: "5 items — Paneer Tikka, Grilled Chicken" },
        { id: "cat_mains", title: "🍽️ Mains", description: "7 items — Pizza, Pasta & more" },
        { id: "cat_desserts", title: "🍰 Desserts", description: "6 items — Lava Cake, Tiramisu & more" },
      ]
    }],
    "📋 DBT Cafe Menu"
  );
}

// Bestsellers quick list
function bestsellersMsg(to) {
  return listMsg(
    to,
    "⭐ *Our Bestsellers* — Most loved by guests!\n\nTap an item to order:",
    "⭐ View Bestsellers",
    [{
      title: "Top Picks",
      rows: [
        { id: "order_Cappuccino", title: "Cappuccino — ₹120", description: "☕ Espresso, steamed milk & foam" },
        { id: "order_Filter Coffee", title: "Filter Coffee — ₹70", description: "☕ South Indian style decoction" },
        { id: "order_Mocha", title: "Mocha — ₹150", description: "☕ Espresso, chocolate & whipped cream" },
        { id: "order_Frappuccino", title: "Frappuccino — ₹180", description: "🧊 Blended coffee with cream" },
        { id: "order_Bruschetta", title: "Bruschetta — ₹130", description: "🥨 Tomato, basil & olive oil on toast" },
        { id: "order_Chicken Wings", title: "Chicken Wings — ₹220", description: "🔴 BBQ glazed, served with dip" },
        { id: "order_Paneer Tikka Wrap", title: "Paneer Tikka Wrap — ₹180", description: "🥪 Spiced paneer with mint chutney" },
        { id: "order_Pasta Alfredo", title: "Pasta Alfredo — ₹270", description: "🍽️ Creamy white sauce, fettuccine" },
        { id: "order_Chocolate Lava Cake", title: "Choc Lava Cake — ₹160", description: "🍰 Warm with vanilla ice cream" },
        { id: "order_Tiramisu", title: "Tiramisu — ₹170", description: "🍰 Classic Italian, coffee-soaked" },
      ]
    }],
    "⭐ Bestsellers"
  );
}

// Cart view message
function cartMsg(to, cart) {
  if (!cart.length) {
    return buttonMsg(
      to,
      "🛒 Your cart is empty!\n\nBrowse the menu and add something delicious.",
      [
        { id: "menu", title: "📋 Browse Menu" },
        { id: "bestsellers", title: "⭐ Bestsellers" },
      ]
    );
  }
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  let cartText = "🧾 *Your Order*\n━━━━━━━━━━━━━━\n";
  cart.forEach(item => {
    cartText += `• ${item.name} × ${item.qty} = ₹${item.price * item.qty}\n`;
  });
  cartText += `━━━━━━━━━━━━━━\n💰 *Total: ₹${total}*`;

  return buttonMsg(
    to,
    cartText,
    [
      { id: "confirm", title: "✅ Confirm Order" },
      { id: "menu", title: "➕ Add More" },
      { id: "clear_cart", title: "🗑️ Clear Cart" },
    ],
    "🛒 Cart"
  );
}

// Offers message
function offersMsg(to) {
  const offersText =
    "🎁 *Today's Active Offers*\n\n" +
    "━━━━━━━━━━━━━━━━━━\n\n" +
    "🎉 *FIRST50*\n" +
    "₹50 off your first order!\n" +
    "_Valid on orders above ₹200 · Dine-in & Delivery_\n\n" +
    "☕ *BOGO*\n" +
    "Buy 1 Get 1 FREE on all hot beverages!\n" +
    "_Weekdays only · 3 PM – 6 PM_\n\n" +
    "🎂 *BDAY20*\n" +
    "20% off on your birthday!\n" +
    "_Show your ID at billing_\n\n" +
    "📱 *REVIEW10*\n" +
    "10% off after leaving a Google Review\n" +
    "_Show screenshot at counter_\n\n" +
    "━━━━━━━━━━━━━━━━━━\n" +
    "Show the code while ordering — dine-in & delivery both!";

  return buttonMsg(
    to,
    offersText,
    [
      { id: "order", title: "🛒 Order Now" },
      { id: "menu", title: "📋 View Menu" },
    ]
  );
}

// Hours message
function hoursMsg(to) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = days[new Date().getDay()];
  const hrs = {
    Monday: "8:00 AM – 10:00 PM",
    Tuesday: "8:00 AM – 10:00 PM",
    Wednesday: "8:00 AM – 10:00 PM",
    Thursday: "8:00 AM – 10:00 PM",
    Friday: "8:00 AM – 11:00 PM",
    Saturday: "7:30 AM – 11:00 PM",
    Sunday: "8:30 AM – 9:30 PM"
  };
  let text = "🕐 *DBT Cafe — Opening Hours*\n━━━━━━━━━━━━━━━━━━\n\n";
  for (const [day, time] of Object.entries(hrs)) {
    const isToday = day === today;
    text += isToday ? `▶ *${day} (Today)*: ${time} ✅\n` : `   ${day}: ${time}\n`;
  }
  text += "\n⚠️ _Hours may vary on public holidays. Call us to confirm._";
  return buttonMsg(to, text, [
    { id: "contact", title: "📞 Call Us" },
    { id: "booking", title: "📅 Book Table" },
  ]);
}

// WiFi message
function wifiMsg(to) {
  const text =
    "📶 *Free WiFi at DBT Cafe*\n\n" +
    "🔐 *Network:* CozyCafe_Guest\n" +
    "🔑 *Password:* coffee123\n\n" +
    "⚡ *100 Mbps* · Free · Unlimited\n\n" +
    "_Perfect for remote work or long catch-ups!_ ☕💻";
  return buttonMsg(to, text, [
    { id: "menu", title: "📋 Menu" },
    { id: "hours", title: "🕐 Hours" },
  ]);
}

// Find us message
function findUsMsg(to) {
  const text =
    "📍 *Find DBT Cafe*\n━━━━━━━━━━━━━━━\n\n" +
    "🏠 *Address:*\nShop No. 4, Station Road,\nMira Road (East), Mumbai\n\n" +
    "🚉 *Landmark:*\nRight beside Mira Road Railway Station\nExit Platform 1 side → turn left → first cafe!\n\n" +
    "🚌 *By Bus / Auto:*\nMira Road Station Bus Stop\nAutos available at station exit\n\n" +
    "🅿️ *Parking:*\nFree 2-wheeler parking at entrance\n4-wheeler: Station Road parking lot (2 min walk)\n\n" +
    "🗺️ *Google Maps:*\nSearch: _DBT Cafe Mira Road_\nhttps://maps.google.com/?q=DBT+Cafe+Mira+Road";
  return buttonMsg(to, text, [
    { id: "hours", title: "🕐 Hours" },
    { id: "contact", title: "📞 Contact" },
    { id: "booking", title: "📅 Book Table" },
  ]);
}

// Contact message
function contactMsg(to) {
  const text =
    "📞 *DBT Cafe — Contact & Support*\n━━━━━━━━━━━━━━━━━━\n\n" +
    "📱 *Main Helpline:*\n6265958508\n_Mon–Sun · 8:00 AM – 10:00 PM_\n\n" +
    "💬 *WhatsApp:*\n+91 62659 58508\n_We reply within 15 mins during working hours_\n\n" +
    "📧 *Email:*\nhello@cozycornercafe.in\n_Bulk orders, events & feedback · Reply in 24 hrs_\n\n" +
    "🎉 *Events & Reservations:*\n62659 58508 (call to book)\n_Birthdays, corporate meets, kitty parties!_";
  return buttonMsg(to, text, [
    { id: "booking", title: "📅 Book Table" },
    { id: "complaint", title: "🚨 Complaint" },
  ]);
}

// Delivery message
function deliveryMsg(to) {
  const text =
    "🚴 *Order DBT Cafe Online!*\n\n" +
    "We're available on your favourite delivery apps:\n\n" +
    "🔴 *Zomato:* Search _DBT Cafe Mira Road_\n" +
    "🟠 *Swiggy:* Search _DBT Cafe Mira Road_\n\n" +
    "⏱️ Estimated delivery to Mira Road: *25–45 minutes*\n\n" +
    "🎁 Use code *FIRST50* on your first order for ₹50 off!";
  return buttonMsg(to, text, [
    { id: "offers", title: "🎁 More Offers" },
    { id: "menu", title: "📋 Menu" },
  ]);
}

module.exports = {
  textMsg, buttonMsg, listMsg,
  mainMenuMsg, menuCategoryMsg, bestsellersMsg,
  cartMsg, offersMsg, hoursMsg, wifiMsg,
  findUsMsg, contactMsg, deliveryMsg
};
