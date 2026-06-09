const { getSession } = require("./sessions");
const { findItem, getCategoryMenu } = require("./menu");
const {
  textMsg, buttonMsg, listMsg,
  mainMenuMsg, menuCategoryMsg, bestsellersMsg,
  cartMsg, offersMsg, hoursMsg, wifiMsg,
  findUsMsg, contactMsg, deliveryMsg
} = require("./messages");

const CATEGORY_MAP = {
  cat_hot: "Hot Beverages",
  cat_cold: "Cold Beverages",
  cat_snacks: "Snacks & Starters",
  cat_wraps: "Sandwiches & Wraps",
  cat_mains: "Mains",
  cat_desserts: "Desserts"
};

const RATE_LABELS = ["", "😞 Poor", "😐 Fair", "🙂 Good", "😊 Great", "🤩 Excellent!"];
const RATE_RESPONSES = [
  "",
  "Sorry we disappointed you — we'll do better! 🙏",
  "Thanks for the feedback — we're always improving!",
  "Glad you had a good time! Come back soon ☕",
  "Wonderful! We love hearing that 😊",
  "WOW! That just made our whole day! 🤩"
];

// Multi-step booking flow
const BOOKING_STEPS = ["name", "phone", "date", "time", "guests", "occasion", "note", "confirm"];
const BOOKING_TIMES = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
  "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"
];

// Multi-step complaint flow
const COMPLAINT_CATEGORIES = [
  "Food Quality Issue", "Wrong Order Delivered", "Rude Staff Behaviour",
  "Delayed Service", "Billing / Overcharge", "Hygiene / Cleanliness",
  "Delivery Issue (Zomato/Swiggy)", "Other"
];

async function handleMessage(from, messageType, messageBody, buttonId) {
  const session = getSession(from);
  const responses = [];

  function add(msg) { responses.push(msg); }

  // ── BOOKING FLOW ──
  if (session.bookingStep !== null) {
    const result = await handleBookingStep(from, session, messageBody, buttonId);
    return result;
  }

  // ── COMPLAINT FLOW ──
  if (session.complaintStep !== null) {
    const result = await handleComplaintStep(from, session, messageBody, buttonId);
    return result;
  }

  // ── AWAITING QUANTITY ──
  if (session.awaitQty && session.pendItem) {
    const qty = parseInt(messageBody);
    if (!isNaN(qty) && qty > 0 && qty <= 20) {
      session.cart.push({ ...session.pendItem, qty });
      const total = session.cart.reduce((s, i) => s + i.price * i.qty, 0);
      session.awaitQty = false;
      session.pendItem = null;
      add(buttonMsg(from,
        `✅ Added *${qty}× ${session.cart[session.cart.length - 1].name}* to your cart!\n\n🛒 Cart total: *₹${total}*`,
        [
          { id: "cart", title: "🧾 View Cart" },
          { id: "menu", title: "➕ Add More" },
          { id: "confirm", title: "✅ Confirm Order" },
        ]
      ));
    } else {
      add(textMsg(from, "Please enter a valid quantity between 1 and 20 😊"));
    }
    return responses;
  }

  // ── RATING FLOW ──
  if (session.awaitRating) {
    const num = parseInt(messageBody);
    if (!isNaN(num) && num >= 1 && num <= 5) {
      session.awaitRating = false;
      const stars = "⭐".repeat(num);
      add(buttonMsg(from,
        `${stars} *${RATE_LABELS[num]}*\n\n${RATE_RESPONSES[num]}\n\nThank you for taking the time! 🙏`,
        [
          { id: "menu", title: "📋 Menu" },
          { id: "offers", title: "🎁 See Offers" },
        ]
      ));
    } else {
      add(textMsg(from, "Please reply with a number from *1 to 5* to rate us ⭐"));
    }
    return responses;
  }

  // ── RESOLVE BUTTON ID or TEXT ──
  const action = buttonId || resolveIntent(messageBody);

  // ── MAIN ACTIONS ──
  switch (action) {
    case "start":
    case "hi":
    case "hello":
    case "menu_home":
      add(mainMenuMsg(from));
      break;

    case "menu":
      add(menuCategoryMsg(from));
      break;

    case "bestsellers":
      add(bestsellersMsg(from));
      break;

    case "order":
      session.awaitOrd = true;
      add(buttonMsg(from,
        "🛒 *What would you like to order?*\n\nType the item name — e.g. _Cappuccino_ or _Paneer Tikka Wrap_\n\nOr browse by category 👇",
        [
          { id: "menu", title: "📋 Browse Menu" },
          { id: "bestsellers", title: "⭐ Bestsellers" },
          { id: "cart", title: "🧾 View Cart" },
        ]
      ));
      break;

    case "delivery":
      add(deliveryMsg(from));
      break;

    case "offers":
      add(offersMsg(from));
      break;

    case "booking":
      session.bookingStep = "name";
      session.bookingData = {};
      add(textMsg(from,
        "📅 *Table Reservation*\n\nLet's book your table! I'll need a few details.\n\n👤 First, what's your *full name*?"
      ));
      break;

    case "findus":
      add(findUsMsg(from));
      break;

    case "contact":
      add(contactMsg(from));
      break;

    case "hours":
      add(hoursMsg(from));
      break;

    case "wifi":
      add(wifiMsg(from));
      break;

    case "cart":
      add(cartMsg(from, session.cart));
      break;

    case "confirm": {
      if (!session.cart.length) {
        add(buttonMsg(from, "Your cart is empty! Add some items first 😊",
          [{ id: "menu", title: "📋 Browse Menu" }]));
        break;
      }
      const total = session.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const ticket = `#ORD${Math.floor(1000 + Math.random() * 9000)}`;
      let summary = `🎉 *Order Confirmed!*\n\nTicket: *${ticket}*\n\n`;
      session.cart.forEach(item => {
        summary += `• ${item.name} × ${item.qty} = ₹${item.price * item.qty}\n`;
      });
      summary += `\n💰 *Total: ₹${total}*\n⏱️ Ready in approx. *10–15 minutes*\n\nSit back, relax and enjoy your time with us! ☕`;
      session.cart = [];
      add(buttonMsg(from, summary,
        [
          { id: "menu", title: "📋 Menu" },
          { id: "rate", title: "⭐ Rate Us" },
        ]
      ));
      break;
    }

    case "clear_cart":
      session.cart = [];
      add(buttonMsg(from, "🗑️ Cart cleared! Start fresh anytime 🙂",
        [{ id: "menu", title: "📋 Browse Menu" }]));
      break;

    case "complaint":
      session.complaintStep = "category";
      session.complaintData = {};
      add(listMsg(from,
        "🚨 *Raise a Complaint*\n\nWe're really sorry to hear you had an issue.\n\nPlease select the complaint category:",
        "📋 Select Category",
        [{
          title: "Complaint Categories",
          rows: COMPLAINT_CATEGORIES.map((cat, i) => ({
            id: `complaint_cat_${i}`,
            title: cat
          }))
        }]
      ));
      break;

    case "rate":
      session.awaitRating = true;
      add(textMsg(from,
        "⭐ *Rate Your Experience at DBT Cafe*\n\nReply with a number:\n\n1 — 😞 Poor\n2 — 😐 Fair\n3 — 🙂 Good\n4 — 😊 Great\n5 — 🤩 Excellent!"
      ));
      break;

    default:
      // Handle category browsing
      if (action && CATEGORY_MAP[action]) {
        const catName = CATEGORY_MAP[action];
        const catText = getCategoryMenu(catName);
        add(textMsg(from, catText));
        // Show order prompt after category
        add(buttonMsg(from,
          "👆 Tap an item name above to order, or type it directly!",
          [
            { id: "cart", title: "🧾 View Cart" },
            { id: "menu", title: "🔙 Back to Menu" },
            { id: "bestsellers", title: "⭐ Bestsellers" },
          ]
        ));
        break;
      }

      // Handle order_ItemName from bestsellers list
      if (action && action.startsWith("order_")) {
        const itemName = action.replace("order_", "");
        const item = findItem(itemName);
        if (item) {
          session.pendItem = item;
          session.awaitQty = true;
          session.awaitOrd = false;
          const veg = item.veg ? "🟢 Veg" : "🔴 Non-Veg";
          add(buttonMsg(from,
            `Great choice! 🎉\n\n*${item.name}* — ₹${item.price}\n${veg}\n_${item.desc}_\n\nHow many would you like? (reply with a number, e.g. _2_)`,
            [
              { id: "cart", title: "🧾 View Cart" },
              { id: "menu", title: "📋 Menu" },
            ]
          ));
        }
        break;
      }

      // Handle complaint category selection
      if (action && action.startsWith("complaint_cat_")) {
        const idx = parseInt(action.replace("complaint_cat_", ""));
        if (!isNaN(idx) && COMPLAINT_CATEGORIES[idx]) {
          session.complaintData.category = COMPLAINT_CATEGORIES[idx];
          session.complaintStep = "name";
          add(textMsg(from,
            `📋 Category: *${session.complaintData.category}*\n\n👤 What's your *full name*?`
          ));
        }
        break;
      }

      // Try to find item by name (free text order)
      if (messageBody) {
        const low = messageBody.toLowerCase();
        const item = findItem(low);
        if (item) {
          session.pendItem = item;
          session.awaitQty = true;
          session.awaitOrd = false;
          const veg = item.veg ? "🟢 Veg" : "🔴 Non-Veg";
          add(buttonMsg(from,
            `Great choice! 🎉\n\n*${item.name}* — ₹${item.price}\n${veg}\n_${item.desc}_\n\nHow many would you like? (reply with a number, e.g. _2_)`,
            [
              { id: "cart", title: "🧾 View Cart" },
              { id: "menu", title: "📋 Menu" },
            ]
          ));
          break;
        }
      }

      // Fallback
      add(mainMenuMsg(from));
      break;
  }

  return responses;
}

// ── BOOKING MULTI-STEP FLOW ──
async function handleBookingStep(from, session, text, buttonId) {
  const responses = [];
  const step = session.bookingStep;
  const data = session.bookingData;

  if (step === "name") {
    if (!text || text.trim().length < 2) {
      responses.push(textMsg(from, "Please enter your full name (at least 2 characters):"));
      return responses;
    }
    data.name = text.trim();
    session.bookingStep = "phone";
    responses.push(textMsg(from, `👍 Thanks *${data.name}*!\n\n📱 What's your *mobile number*? (e.g. 9876543210)`));

  } else if (step === "phone") {
    const phone = text.replace(/\s+/g, "").replace(/^\+91/, "");
    if (!/^\d{10}$/.test(phone)) {
      responses.push(textMsg(from, "Please enter a valid 10-digit mobile number:"));
      return responses;
    }
    data.phone = phone;
    session.bookingStep = "date";
    // Get next 7 days
    const dates = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      const val = d.toISOString().split("T")[0];
      dates.push({ id: `bk_date_${val}`, title: label });
    }
    responses.push(listMsg(from,
      "📅 Choose your *preferred date*:",
      "📅 Pick a Date",
      [{ title: "Available Dates", rows: dates }]
    ));

  } else if (step === "date") {
    const id = buttonId || text;
    if (id && id.startsWith("bk_date_")) {
      data.date = id.replace("bk_date_", "");
      session.bookingStep = "time";
      responses.push(listMsg(from,
        "🕐 Choose your *preferred time*:",
        "🕐 Pick a Time",
        [{
          title: "Available Times",
          rows: BOOKING_TIMES.map(t => ({ id: `bk_time_${t.replace(/\s|:/g, "")}`, title: t }))
        }]
      ));
    } else {
      responses.push(textMsg(from, "Please pick a date from the list above 👆"));
    }

  } else if (step === "time") {
    const id = buttonId || text;
    if (id && id.startsWith("bk_time_")) {
      // Find the matching time
      const rawId = id.replace("bk_time_", "");
      const matchedTime = BOOKING_TIMES.find(t => t.replace(/\s|:/g, "") === rawId);
      data.time = matchedTime || text;
      session.bookingStep = "guests";
      responses.push(listMsg(from,
        "👥 How many *guests* will be joining?",
        "👥 Select Guests",
        [{
          title: "Party Size",
          rows: [
            { id: "bk_guests_1", title: "1 person" },
            { id: "bk_guests_2", title: "2 people" },
            { id: "bk_guests_3", title: "3 people" },
            { id: "bk_guests_4", title: "4 people" },
            { id: "bk_guests_5", title: "5 people" },
            { id: "bk_guests_6", title: "6 people" },
            { id: "bk_guests_7", title: "7–10 people" },
            { id: "bk_guests_10", title: "10+ (Large Group)" },
          ]
        }]
      ));
    } else {
      responses.push(textMsg(from, "Please pick a time from the list above 👆"));
    }

  } else if (step === "guests") {
    const id = buttonId || text;
    if (id && id.startsWith("bk_guests_")) {
      const guestMap = {
        bk_guests_1: "1 person", bk_guests_2: "2 people", bk_guests_3: "3 people",
        bk_guests_4: "4 people", bk_guests_5: "5 people", bk_guests_6: "6 people",
        bk_guests_7: "7–10 people", bk_guests_10: "10+ (Large Group)"
      };
      data.guests = guestMap[id] || text;
      session.bookingStep = "occasion";
      responses.push(listMsg(from,
        "🎊 Any special *occasion*? (optional)",
        "🎊 Select Occasion",
        [{
          title: "Occasions",
          rows: [
            { id: "bk_occ_Birthday", title: "🎂 Birthday" },
            { id: "bk_occ_Anniversary", title: "💍 Anniversary" },
            { id: "bk_occ_Business", title: "💼 Business Meeting" },
            { id: "bk_occ_Party", title: "🥳 Party" },
            { id: "bk_occ_Family", title: "👨‍👩‍👧 Family Gathering" },
            { id: "bk_occ_Coffee", title: "☕ Just Coffee" },
            { id: "bk_occ_None", title: "None / Other" },
          ]
        }]
      ));
    } else {
      responses.push(textMsg(from, "Please pick from the list above 👆"));
    }

  } else if (step === "occasion") {
    const id = buttonId || text;
    if (id && id.startsWith("bk_occ_")) {
      data.occasion = id.replace("bk_occ_", "") === "None" ? "" : id.replace("bk_occ_", "");
      session.bookingStep = "note";
      responses.push(buttonMsg(from,
        "📝 Any *special requests*?\n\n_e.g. window seat, birthday cake decoration, dietary needs_\n\nOr tap Skip if none:",
        [{ id: "bk_skip_note", title: "⏩ Skip" }]
      ));
    } else {
      responses.push(textMsg(from, "Please pick from the list above 👆"));
    }

  } else if (step === "note") {
    const id = buttonId || text;
    data.note = (id === "bk_skip_note") ? "" : (text || "");
    // Confirm booking
    session.bookingStep = null;
    const ref = `#BK${Math.floor(1000 + Math.random() * 9000)}`;
    const dateFormatted = new Date(data.date).toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long"
    });
    let confirmText =
      `🎉 *Reservation Confirmed!*\n\n` +
      `📋 Ref: *${ref}*\n` +
      `👤 Name: ${data.name}\n` +
      `📅 Date: ${dateFormatted}\n` +
      `🕐 Time: ${data.time}\n` +
      `👥 Guests: ${data.guests}\n`;
    if (data.occasion) confirmText += `🎊 Occasion: ${data.occasion}\n`;
    if (data.note) confirmText += `📝 Note: ${data.note}\n`;
    confirmText +=
      `\n📱 We'll call you at *${data.phone}* to confirm 24 hrs before.\n\n` +
      `*We can't wait to host you!* ☕✨`;

    responses.push(buttonMsg(from, confirmText,
      [
        { id: "menu", title: "📋 Menu" },
        { id: "offers", title: "🎁 Offers" },
        { id: "contact", title: "📞 Contact" },
      ]
    ));
  }

  return responses;
}

// ── COMPLAINT MULTI-STEP FLOW ──
async function handleComplaintStep(from, session, text, buttonId) {
  const responses = [];
  const step = session.complaintStep;
  const data = session.complaintData;

  if (step === "category") {
    // Already handled above in main switch — shouldn't reach here
    responses.push(textMsg(from, "Please select a category from the list 👆"));

  } else if (step === "name") {
    if (!text || text.trim().length < 2) {
      responses.push(textMsg(from, "Please enter your full name:"));
      return responses;
    }
    data.name = text.trim();
    session.complaintStep = "phone";
    responses.push(textMsg(from, `📱 What's your *mobile number*? We'll call you within 2 hours.`));

  } else if (step === "phone") {
    const phone = text.replace(/\s+/g, "").replace(/^\+91/, "");
    if (!/^\d{10}$/.test(phone)) {
      responses.push(textMsg(from, "Please enter a valid 10-digit mobile number:"));
      return responses;
    }
    data.phone = phone;
    session.complaintStep = "description";
    responses.push(textMsg(from, "📝 Please *describe the issue* in detail. What happened?"));

  } else if (step === "description") {
    if (!text || text.trim().length < 10) {
      responses.push(textMsg(from, "Please describe the issue in a bit more detail (at least 10 characters):"));
      return responses;
    }
    data.description = text.trim();
    session.complaintStep = null;

    const ticket = `#CC${Math.floor(1000 + Math.random() * 9000)}`;
    const confirmText =
      `✅ *Complaint Received, ${data.name}!*\n\n` +
      `📌 Category: _${data.category}_\n` +
      `🎫 Ticket: *${ticket}*\n` +
      `📞 We'll call you at *${data.phone}* within *2 hours*.\n\n` +
      `We're truly sorry for the trouble. Our support team is on it! 🙏`;

    responses.push(buttonMsg(from, confirmText,
      [
        { id: "menu", title: "📋 Menu" },
        { id: "contact", title: "📞 Contact Us" },
      ]
    ));
  }

  return responses;
}

// ── INTENT RESOLVER ──
function resolveIntent(text) {
  if (!text) return "start";
  const low = text.toLowerCase().trim();

  if (low.match(/^(hi|hello|hey|hola|namaste|start|good\s*(morning|afternoon|evening))/)) return "hi";
  if (low.match(/\b(menu|food|what.*have|what.*serve|show.*menu)\b/)) return "menu";
  if (low.match(/\b(order|want|like|get me|give me|can i have)\b/)) return "order";
  if (low.match(/\b(deliver|zomato|swiggy|online order)\b/)) return "delivery";
  if (low.match(/\b(offer|deal|discount|promo|coupon|code)\b/)) return "offers";
  if (low.match(/\b(book|reserv|table|seat|reservation)\b/)) return "booking";
  if (low.match(/\b(find|location|address|where|direction|mira road)\b/)) return "findus";
  if (low.match(/\b(contact|call|number|phone|whatsapp|reach)\b/)) return "contact";
  if (low.match(/\b(hours|open|close|timing|time)\b/)) return "hours";
  if (low.match(/\b(wifi|wi-fi|password|internet|network)\b/)) return "wifi";
  if (low.match(/\b(complain|complaint|issue|problem|wrong|bad)\b/)) return "complaint";
  if (low.match(/\b(rate|review|feedback|rating)\b/)) return "rate";
  if (low.match(/\b(cart|basket|my order|my cart)\b/)) return "cart";
  if (low.match(/\b(confirm|checkout|place order|done)\b/)) return "confirm";
  if (low.match(/\b(clear|empty|remove|delete)\b.*\b(cart|order)\b/)) return "clear_cart";
  if (low.match(/\b(best|popular|top|recommend|bestseller)\b/)) return "bestsellers";
  if (low.match(/\b(thank|thanks|thx|cheers|great|awesome)\b/)) {
    return "thanks";
  }

  return null;
}

module.exports = { handleMessage };
