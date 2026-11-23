import bcrypt from "bcryptjs";
import { User } from "./models/user.js";
import { Restaurant } from "./models/restaurant.js";
import { MenuItem } from "./models/menuItem.js";
import { Order } from "./models/order.js";

export const DEMO_LOGIN = { email: "demo@supamenu.rw", password: "supamenu123" };

const IMG = {
  chicken: "/images/dish-chicken.webp",
  salmon: "/images/dish-salmon.webp",
  salad: "/images/dish-salad.webp",
  steak: "/images/dish-steak.webp",
  burgers: "/images/burgers.webp",
};

const RESTAURANTS = [
  {
    owner: { fname: "Amani", lname: "Ishimwe", email: DEMO_LOGIN.email },
    data: {
      name: "Maison Ambre",
      type: "Restaurant",
      cuisine: "Fusion",
      tagline: "Rwandan produce, Parisian technique.",
      description:
        "An intimate dining room of brass, smoked oak and candlelight. Chef's tasting menus change with the season and lean on growers from the hills around Musanze.",
      phone: "+250 788 100 200",
      address: "KN 4 Ave, Kiyovu",
      city: "Kigali",
      openTime: "12:00",
      closeTime: "23:00",
      coverImage: "/images/venue-1.webp",
      priceLevel: 4,
      tables: 18,
      rating: 4.9,
    },
    menu: [
      ["Smoked Tilapia Tartare", "Lake Kivu tilapia, citrus, pickled shallot, cassava crisp", 14000, "Starters", "", true],
      ["Garden Salad & Cured Salmon", "Bitter leaves, beetroot, cured salmon, passion-fruit vinaigrette", 16000, "Starters", IMG.salad, true],
      ["Brochette Royale", "Goat brochettes glazed in akabanga honey, plantain purée", 18000, "Grill", "", false],
      ["Ambre Chicken", "Slow-braised chicken in tomato & smoked pepper, saffron rice, green beans", 22000, "Mains", IMG.chicken, true],
      ["Salmon & Asparagus", "Seared salmon, charred asparagus, lemon beurre blanc", 28000, "Mains", IMG.salmon, true],
      ["Prime Ribeye 300g", "Dry-aged ribeye, roasted potatoes, broccolini, peppercorn jus", 34000, "Grill", IMG.steak, true],
      ["Isombe Velouté", "Cassava-leaf velouté, peanut cream, smoked aubergine", 12000, "Starters", "", false],
      ["Truffle Frites", "Hand-cut Irish potatoes, parmesan, truffle oil", 7000, "Sides", "", false],
      ["Dark Chocolate Délice", "70% Rwandan cacao, coffee crumble, vanilla cream", 11000, "Desserts", "", true],
      ["Passion Fruit Pavlova", "Crisp meringue, passion fruit curd, mint", 9000, "Desserts", "", false],
      ["Amber Old Fashioned", "Bourbon, honey, orange bitters", 12000, "Cocktails", "", false],
      ["Kivu Sunset", "Gin, hibiscus, tonic, lime", 10000, "Cocktails", "", false],
      ["Single-Origin Pour-Over", "Huye Mountain coffee, brewed to order", 4500, "Drinks", "", false],
      ["Fresh Tree-Tomato Juice", "Pressed to order", 4000, "Drinks", "", false],
    ],
  },
  {
    owner: { fname: "Clarisse", lname: "Mutoni", email: "ivory@supamenu.rw" },
    data: {
      name: "The Ivory Terrace",
      type: "Hotel",
      cuisine: "Continental",
      tagline: "Sunlit terrace dining above the city.",
      description: "Breakfast through late supper on a garden terrace, with a wine list built for long afternoons.",
      phone: "+250 788 300 400",
      address: "KG 7 Ave, Kacyiru",
      city: "Kigali",
      openTime: "06:30",
      closeTime: "23:30",
      coverImage: "/images/venue-5.webp",
      priceLevel: 3,
      rating: 4.8,
    },
    menu: [
      ["Terrace Breakfast", "Eggs any style, sourdough, avocado, grilled tomato", 12000, "Mains", "", false],
      ["Niçoise Salad", "Seared tuna, egg, olives, green beans", 15000, "Starters", IMG.salad, true],
      ["Grilled Salmon", "Herb crust, asparagus, lemon", 26000, "Mains", IMG.salmon, true],
      ["Club Sandwich", "Chicken, bacon, egg, fries", 13000, "Mains", "", false],
      ["Crème Brûlée", "Madagascar vanilla", 8000, "Desserts", "", false],
      ["Champagne by the Glass", "Ask for today's pour", 18000, "Drinks", "", false],
    ],
  },
  {
    owner: { fname: "Eric", lname: "Habimana", email: "akagera@supamenu.rw" },
    data: {
      name: "Akagera Grill House",
      type: "Restaurant",
      cuisine: "Grill",
      tagline: "Open fire, honest cuts.",
      description: "A warm brick-and-timber grill house cooking over eucalyptus wood.",
      phone: "+250 788 500 600",
      address: "KK 15 Rd, Kicukiro",
      city: "Kigali",
      openTime: "11:00",
      closeTime: "23:00",
      coverImage: "/images/venue-2.webp",
      priceLevel: 3,
      rating: 4.7,
    },
    menu: [
      ["Ribeye on the Bone", "Wood-fired, with chimichurri", 32000, "Grill", IMG.steak, true],
      ["Smash Burger Trio", "Three sliders, aged cheddar, smoked bacon", 15000, "Mains", IMG.burgers, true],
      ["Grilled Chicken Thighs", "Pili-pili butter, rice", 14000, "Grill", IMG.chicken, false],
      ["Roast Plantain", "Sea salt, chilli", 4000, "Sides", "", false],
      ["Craft Lager", "Local brew, on tap", 3500, "Drinks", "", false],
    ],
  },
  {
    owner: { fname: "Diane", lname: "Ingabire", email: "lumiere@supamenu.rw" },
    data: {
      name: "Café Lumière",
      type: "Café",
      cuisine: "French",
      tagline: "Pastries, coffee and quiet mornings.",
      description: "A blush-pink Parisian café with a patisserie counter and Rwanda's finest single-origin coffee.",
      phone: "+250 788 700 800",
      address: "KN 2 St, Nyarugenge",
      city: "Kigali",
      openTime: "07:00",
      closeTime: "19:00",
      coverImage: "/images/venue-3.webp",
      priceLevel: 2,
      offersDelivery: true,
      rating: 4.8,
    },
    menu: [
      ["Butter Croissant", "Laminated daily", 3000, "Desserts", "", true],
      ["Croque Madame", "Ham, gruyère, béchamel, fried egg", 9000, "Mains", "", false],
      ["Salmon Salad Bowl", "Mixed leaves, smoked salmon", 12000, "Mains", IMG.salad, true],
      ["Flat White", "Double ristretto", 3500, "Drinks", "", false],
      ["Raspberry Tart", "Almond frangipane", 5500, "Desserts", "", false],
    ],
  },
  {
    owner: { fname: "Patrick", lname: "Nshuti", email: "social@supamenu.rw" },
    data: {
      name: "Nyamirambo Social",
      type: "Lounge",
      cuisine: "African",
      tagline: "Small plates, big flavour, late nights.",
      description: "A tiled cocktail bar and kitchen serving pan-African small plates until late.",
      phone: "+250 788 900 100",
      address: "KN 120 St, Nyamirambo",
      city: "Kigali",
      openTime: "16:00",
      closeTime: "02:00",
      coverImage: "/images/venue-4.webp",
      priceLevel: 2,
      rating: 4.6,
    },
    menu: [
      ["Suya Chicken", "Peanut-spiced skewers, onion, tomato", 9000, "Grill", IMG.chicken, true],
      ["Samosa Trio", "Beef, lentil, vegetable", 5000, "Starters", "", false],
      ["Ugali & Sukuma", "With braised beef", 8000, "Mains", "", false],
      ["Hibiscus Spritz", "Bissap, prosecco, orange", 8000, "Cocktails", "", false],
    ],
  },
  {
    owner: { fname: "Kevin", lname: "Mugabo", email: "lantern@supamenu.rw" },
    data: {
      name: "Red Lantern",
      type: "Restaurant",
      cuisine: "Asian",
      tagline: "Szechuan heat and Cantonese finesse.",
      description: "Lantern-lit dining room serving dim sum by day and Szechuan feasts by night.",
      phone: "+250 788 222 333",
      address: "KG 9 Ave, Nyarutarama",
      city: "Kigali",
      openTime: "11:30",
      closeTime: "22:30",
      coverImage: "/images/venue-6.webp",
      priceLevel: 3,
      rating: 4.5,
    },
    menu: [
      ["Har Gow", "Prawn dumplings, four pieces", 8000, "Starters", "", false],
      ["Kung Pao Chicken", "Peanuts, dried chilli, rice", 14000, "Mains", "", true],
      ["Teriyaki Salmon", "Bok choy, sesame", 22000, "Mains", IMG.salmon, false],
      ["Jasmine Tea", "Pot for two", 4000, "Drinks", "", false],
    ],
  },
];

const CUSTOMERS = [
  ["Grace Uwimana", "0788123456"],
  ["Olivier Niyonzima", "0722345678"],
  ["Sandrine Umutoni", "0789456123"],
  ["Jean-Paul Mugisha", "0733567890"],
  ["Ange Kamikazi", "0788654321"],
  ["David Okello", "0791112233"],
  ["Fiona Akimana", "0784455667"],
  ["Samuel Byiringiro", "0725566778"],
  ["Nadia Iradukunda", "0786677889"],
  ["Thomas Laurent", "0787788990"],
  ["Yvonne Gasana", "0738899001"],
  ["Moses Tuyishime", "0789900112"],
];

const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];

function fakeOrders(restaurant, menu) {
  const orders = [];
  const now = Date.now();
  let codeN = 10421;
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const count = daysAgo === 0 ? 9 : 4 + rand(7) + (daysAgo % 7 < 2 ? 3 : 0);
    for (let k = 0; k < count; k++) {
      let created;
      if (daysAgo === 0) {
        // Spread today's orders between opening time (or the last 10h) and now; first few are very recent
        const midnight = new Date(now); midnight.setHours(0, 0, 0, 0);
        const window = Math.min(10 * 3_600_000, now - midnight.getTime());
        created = new Date(now - (k < 3 ? (8 + k * 22) * 60_000 : rand(window)));
      } else {
        created = new Date(now - daysAgo * 86_400_000);
        created.setHours(11 + rand(11), rand(60), rand(60));
      }
      const lines = Array.from({ length: 1 + rand(3) }, () => pick(menu));
      const merged = new Map();
      for (const m of lines) merged.set(String(m._id), { item: m._id, name: m.name, price: m.price, qty: (merged.get(String(m._id))?.qty || 0) + 1 + rand(2) });
      const items = [...merged.values()];
      const [name, phone] = pick(CUSTOMERS);
      const type = pick(["dine-in", "dine-in", "dine-in", "takeaway", "delivery"]);
      const ageMin = (now - created.getTime()) / 60000;
      let status = Math.random() < 0.06 ? "cancelled" : "completed";
      if (daysAgo === 0 && ageMin < 90) status = ageMin < 20 ? "pending" : ageMin < 45 ? "preparing" : ageMin < 70 ? "ready" : status;
      orders.push({
        restaurant: restaurant._id,
        code: `SM-${codeN++}`,
        customer: { name, phone },
        type,
        table: type === "dine-in" ? String(1 + rand(restaurant.tables || 12)) : "",
        address: type === "delivery" ? pick(["KG 11 Ave, Kimihurura", "KN 3 Rd, Remera", "KK 31 St, Gikondo"]) : "",
        items,
        total: items.reduce((s, i) => s + i.price * i.qty, 0),
        status,
        paymentMethod: pick(["cash", "momo", "momo", "card"]),
        paid: status === "completed",
        note: Math.random() < 0.15 ? pick(["No onions please", "Extra spicy", "Birthday — candle on dessert?"]) : "",
        createdAt: created,
        updatedAt: created,
      });
    }
  }
  // Make sure the live board always has something on it right after seeding
  const live = orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status));
  if (live.length < 3) {
    const todays = orders.filter((o) => now - o.createdAt.getTime() < 86_400_000).slice(-3);
    ["pending", "preparing", "ready"].forEach((s, i) => todays[i] && (todays[i].status = s, todays[i].paid = false));
  }
  return orders;
}

/** Seeds demo data the first time the database is empty. */
export async function seedIfEmpty() {
  if ((await User.estimatedDocumentCount()) > 0) return false;
  const password = await bcrypt.hash(DEMO_LOGIN.password, 10);

  for (const r of RESTAURANTS) {
    const owner = await User.create({ ...r.owner, password, phone: r.data.phone });
    const restaurant = await Restaurant.create({ ...r.data, owner: owner._id, email: owner.email, slug: r.data.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-") });
    const menu = await MenuItem.insertMany(
      r.menu.map(([name, description, price, category, image, featured]) => ({
        restaurant: restaurant._id,
        name,
        description,
        price,
        category,
        image,
        featured,
        prepMinutes: category === "Drinks" || category === "Cocktails" ? 5 : 10 + rand(20),
      }))
    );
    if (r.owner.email === DEMO_LOGIN.email) await Order.insertMany(fakeOrders(restaurant, menu), { timestamps: false });
  }
  return true;
}
