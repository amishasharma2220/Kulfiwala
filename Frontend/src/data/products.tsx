import kulfiPistachio from "@/assets/kulfi-pistachio.webp";
import kulfiKesar from "@/assets/kulfi-kesar.webp";
import kulfiRose from "@/assets/kulfi-rose.webp";
import kulfiMango from "@/assets/kulfi-mango.webp";
import kulfiChocolate from "@/assets/kulfi-chocolate.webp";
import kulfiMalai from "@/assets/kulfi-malai.webp";
import kulfiGulkand from "@/assets/kulfi-gulkand.webp";
import kulfiPaan from "@/assets/kulfi-paan.webp";
import kulfiRabri from "@/assets/kulfi-rabri.webp";
import kulfiElaichi from "@/assets/kulfi-elaichi.webp";
import kulfiStrawberry from "@/assets/kulfi-strawberry.webp";
import kulfiBadam from "@/assets/kulfi-badam.webp";
import kulfiLitchi from "@/assets/kulfi-litchi.webp";
import kulfiAnjeer from "@/assets/kulfi-anjeer.webp";
import kulfiCoconut from "@/assets/kulfi-coconut.webp";
import kulfiSitaphal from "@/assets/kulfi-sitaphal.webp";
import kulfiButterscotch from "@/assets/kulfi-butterscotch.webp";
import kulfiDryfruit from "@/assets/kulfi-dryfruit.webp";
import kulfiKesarPista from "@/assets/kulfi-kesar-pista.webp";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  badge?: string;
}

export const products: Product[] = [
  // Classic
  { id: "1", name: "Pista Kulfi", description: "Rich pistachio kulfi with crushed nuts", price: 80, image: kulfiPistachio, category: "Classic", badge: "Bestseller" },
  { id: "2", name: "Kesar Kulfi", description: "Royal saffron kulfi with almonds", price: 90, image: kulfiKesar, category: "Classic", badge: "Popular" },
  { id: "6", name: "Malai Kulfi", description: "Traditional creamy malai with cardamom", price: 75, image: kulfiMalai, category: "Classic" },
  { id: "10", name: "Elaichi Kulfi", description: "Aromatic cardamom kulfi with a fragrant twist", price: 80, image: kulfiElaichi, category: "Classic" },
  { id: "12", name: "Badam Kulfi", description: "Creamy almond kulfi loaded with sliced nuts", price: 90, image: kulfiBadam, category: "Classic" },
  { id: "19", name: "Kesar Pista Kulfi", description: "Saffron kulfi loaded with crushed pistachios", price: 80, image: kulfiKesarPista, category: "Classic" },
  { id: "17", name: "Rabri Kulfi", description: "Luscious rabri-layered kulfi with golden strands", price: 95, image: kulfiRabri, category: "Classic", badge: "Chef's Pick" },

  // Fruity
  { id: "4", name: "Mango Kulfi", description: "Ripe, sunny mango kulfi", price: 95, image: kulfiMango, category: "Fruity", badge: "Seasonal" },
  { id: "9", name: "Strawberry Kulfi", description: "Bright, playful strawberry kulfi", price: 90, image: kulfiStrawberry, category: "Fruity" },
  { id: "13", name: "Litchi Kulfi", description: "Refreshing litchi kulfi, light and delicate", price: 85, image: kulfiLitchi, category: "Fruity" },
  { id: "15", name: "Sitaphal Kulfi", description: "Seasonal custard apple kulfi, creamy & sweet", price: 100, image: kulfiSitaphal, category: "Fruity", badge: "Seasonal" },
  { id: "18", name: "Coconut Kulfi", description: "Tropical coconut kulfi with shredded coconut", price: 85, image: kulfiCoconut, category: "Fruity" },

  // Floral
  { id: "3", name: "Rose Kulfi", description: "Delicate rose kulfi with petals", price: 85, image: kulfiRose, category: "Floral" },
  { id: "7", name: "Gulkand Kulfi", description: "Sweet rose petal jam kulfi with mukhwas", price: 90, image: kulfiGulkand, category: "Floral", badge: "New" },

  // Modern
  { id: "5", name: "Chocolate Kulfi", description: "Rich dark chocolate kulfi", price: 100, image: kulfiChocolate, category: "Modern" },
  { id: "16", name: "Butterscotch Kulfi", description: "Caramel butterscotch kulfi with crunchy bits", price: 95, image: kulfiButterscotch, category: "Modern" },

  // Fusion
  { id: "8", name: "Meetha Paan Kulfi", description: "Betel leaf kulfi with gulkand & tutti-frutti", price: 95, image: kulfiPaan, category: "Fusion", badge: "Trending" },

  // Premium
  { id: "14", name: "Anjeer Kulfi", description: "Luxurious fig kulfi with honey drizzle", price: 110, image: kulfiAnjeer, category: "Premium" },
  { id: "11", name: "Dry Fruit Royal Kulfi", description: "Loaded with pistachios, almonds, cashews & raisins", price: 120, image: kulfiDryfruit, category: "Premium", badge: "Royal" },
];

// Illustrative locations for this project (not real shops): area names only.
export const stores = [
  { id: "1", name: "Kulfiwala - Connaught Place", address: "Connaught Place, New Delhi", hours: "11:00 AM - 11:00 PM" },
  { id: "2", name: "Kulfiwala - Chandni Chowk", address: "Chandni Chowk, Old Delhi", hours: "10:00 AM - 10:00 PM" },
  { id: "3", name: "Kulfiwala - South Extension", address: "South Extension, New Delhi", hours: "11:00 AM - 11:00 PM" },
  { id: "4", name: "Kulfiwala - Lajpat Nagar", address: "Lajpat Nagar", hours: "10:30 AM - 10:30 PM" },
  { id: "5", name: "Kulfiwala - Karol Bagh", address: "Karol Bagh, New Delhi", hours: "10:00 AM - 10:30 PM" },
  { id: "6", name: "Kulfiwala - Sarojini Nagar", address: "Sarojini Nagar, New Delhi", hours: "11:00 AM - 10:00 PM" },
  { id: "7", name: "Kulfiwala - Khan Market", address: "Khan Market, New Delhi", hours: "11:00 AM - 11:00 PM" },
  { id: "8", name: "Kulfiwala - Rajouri Garden", address: "Rajouri Garden, New Delhi", hours: "10:30 AM - 10:30 PM" },
  { id: "9", name: "Kulfiwala - Noida Sector 18", address: "Sector 18, Noida", hours: "11:00 AM - 11:00 PM" },
  { id: "10", name: "Kulfiwala - Gurugram", address: "Sector 29, Gurugram", hours: "11:00 AM - 11:30 PM" },
  { id: "11", name: "Kulfiwala - Lucknow", address: "Hazratganj, Lucknow", hours: "10:00 AM - 10:00 PM" },
  { id: "12", name: "Kulfiwala - Jaipur", address: "MI Road, Jaipur", hours: "10:30 AM - 10:30 PM" },
];
