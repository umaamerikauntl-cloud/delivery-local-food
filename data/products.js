/*
  Product data for Delivery Local Food.
  The page reads products from here. When a backend API is added, set
  <meta name="api-base"> in index.html and the page will load the same
  fields from {api-base}/products instead.

  availability: "in_stock" | "low_stock" | "sold_out"
*/
window.DLF_DATA = {
  "categories": [
    { "id": "mains", "name": "Main dishes" },
    { "id": "soups", "name": "Soups and porridge" },
    { "id": "breads", "name": "Breads" },
    { "id": "vegetables", "name": "Vegetables" }
  ],
  "products": [
    {
      "id": 1,
      "slug": "tukir",
      "name": "Tukir",
      "category": "mains",
      "price": 3.00,
      "unit": "portion",
      "availability": "in_stock",
      "stock": 18,
      "bestSeller": true,
      "popularity": 98,
      "short": "Meat with herbs, cooked in bamboo.",
      "description": "Meat is marinated with herbs, chili and spices, packed into fresh bamboo and cooked slowly over an open fire. The bamboo keeps the meat moist and gives it a smoky taste. Served with rice.",
      "images": [
        { "src": "assets/images/tukir.jpg", "alt": "Meat and herbs cooked in bamboo tubes", "position": "center 10%" },
        { "src": "assets/images/tukir-detail.jpg", "alt": "Close-up of meat and basil leaves in bamboo" }
      ]
    },
    {
      "id": 2,
      "slug": "ikan-saboko",
      "name": "Ikan Saboko",
      "category": "mains",
      "price": 3.00,
      "unit": "portion",
      "availability": "low_stock",
      "stock": 4,
      "bestSeller": true,
      "popularity": 94,
      "short": "Grilled fish with chili and herbs.",
      "description": "Fresh fish marinated with tamarind, chili and herbs, then grilled. Served on a banana leaf with a chili dipping sauce. The fish is bought from local fishing families each morning.",
      "images": [
        { "src": "assets/images/ikan-saboko.jpg", "alt": "Grilled fish with chili on a banana leaf with dipping sauce" },
        { "src": "assets/images/ikan-saboko-detail.jpg", "alt": "Close-up of grilled fish skin with chili and herbs" }
      ]
    },
    {
      "id": 3,
      "slug": "batar-daan",
      "name": "Batar daan",
      "category": "soups",
      "price": 2.50,
      "unit": "portion",
      "availability": "in_stock",
      "stock": 25,
      "bestSeller": true,
      "popularity": 90,
      "short": "Corn, red beans and pumpkin stew.",
      "description": "A traditional Timorese stew of corn, red beans and pumpkin, boiled slowly until soft. Filling and meat-free. Eaten on its own or as a side dish.",
      "images": [
        { "src": "assets/images/batar-daan.jpg", "alt": "Bowl of corn, red bean and pumpkin stew" },
        { "src": "assets/images/batar-daan-detail.jpg", "alt": "Close-up of corn, beans and pumpkin in the stew" }
      ]
    },
    {
      "id": 4,
      "slug": "akar",
      "name": "Akar",
      "category": "breads",
      "price": 2.75,
      "unit": "portion",
      "availability": "in_stock",
      "stock": 12,
      "bestSeller": true,
      "popularity": 86,
      "short": "Flat bread made from sago palm.",
      "description": "Akar is made from the starch of the sago palm, pressed and baked into thin flat bread. It is served rolled or folded and goes well with soups, fish and vegetables.",
      "images": [
        { "src": "assets/images/akar.jpg", "alt": "Rolled and folded sago bread on two plates" },
        { "src": "assets/images/akar-detail.jpg", "alt": "Close-up of rolled sago bread" }
      ]
    },
    {
      "id": 5,
      "slug": "rotok",
      "name": "Rotok",
      "category": "soups",
      "price": 2.50,
      "unit": "portion",
      "availability": "in_stock",
      "stock": 20,
      "bestSeller": false,
      "popularity": 72,
      "short": "Red rice porridge with greens.",
      "description": "Local red rice cooked into a soft porridge with green vegetables and herbs. Light and warming. A common breakfast and a good choice for children.",
      "images": [
        { "src": "assets/images/rotok.jpg", "alt": "Red rice porridge with green vegetables in a pot", "position": "center 55%" },
        { "src": "assets/images/rotok-detail.jpg", "alt": "Close-up of red rice and greens" }
      ]
    },
    {
      "id": 6,
      "slug": "ai-dila-bafa",
      "name": "Ai-Dila bafa",
      "category": "vegetables",
      "price": 2.50,
      "unit": "portion",
      "availability": "sold_out",
      "stock": 0,
      "bestSeller": false,
      "popularity": 64,
      "short": "Stir-fried green papaya.",
      "description": "Young green papaya, cut into strips and stir-fried with garlic and spices. Crunchy and slightly sweet. Served as a side dish with rice and fish.",
      "images": [
        { "src": "assets/images/ai-dila-bafa.jpg", "alt": "Plate of stir-fried green papaya strips" },
        { "src": "assets/images/ai-dila-bafa-detail.jpg", "alt": "Close-up of green papaya strips" }
      ]
    }
  ]
};
