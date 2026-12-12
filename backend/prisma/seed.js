const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

const categoriesData = [
  {
    name: 'Electronics & Audio',
    slug: 'electronics-audio',
    description: 'Wireless headphones, smart speakers, cameras, and precision desk tech.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    accentColor: '#4DA8DA',
  },
  {
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    description: 'Contemporary everyday wear, outerwear, and tailored essentials.',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    accentColor: '#FF6B5E',
  },
  {
    name: 'Home & Living',
    slug: 'home-living',
    description: 'Scandinavian decor, ceramic accents, lighting, and cozy textiles.',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    accentColor: '#20B2AA',
  },
  {
    name: 'Footwear & Sneakers',
    slug: 'footwear-sneakers',
    description: 'Lightweight running shoes, classic leather sneakers, and boots.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    accentColor: '#FFC857',
  },
  {
    name: 'Beauty & Skincare',
    slug: 'beauty-skincare',
    description: 'Botanical serums, daily SPF, clean skincare, and self-care rituals.',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    accentColor: '#78C6A3',
  },
  {
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    description: 'Training gear, yoga mats, insulated bottles, and recovery tools.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
    accentColor: '#FF6B5E',
  },
  {
    name: 'Bags & Accessories',
    slug: 'bags-accessories',
    description: 'Minimalist backpacks, leather totes, sunglasses, and wristwatches.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    accentColor: '#4DA8DA',
  },
  {
    name: 'Kitchen & Coffee',
    slug: 'kitchen-coffee',
    description: 'Pour-over brewers, espresso gear, stoneware, and countertop essentials.',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    accentColor: '#20B2AA',
  },
];

function buildProducts(catMap) {
  return [
    // Electronics & Audio (5)
    {
      name: 'AeroSound Studio ANC Headphones',
      slug: 'aerosound-studio-anc-headphones',
      description: 'Flagship hybrid active noise-cancelling over-ear headphones with 45-hour battery life, plush memory foam earcups, and dual-device Bluetooth 5.3 multipoint pairing.',
      price: 189.99,
      originalPrice: 249.99,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['electronics-audio'],
      brand: 'AeroSound',
      stock: 28,
      rating: 4.8,
      reviewCount: 2,
      soldCount: 142,
      isFeatured: true,
      isTrending: true,
      specs: { Driver: '40mm Neodymium', Battery: '45 Hours', Connectivity: 'Bluetooth 5.3 / USB-C', Weight: '254g' },
    },
    {
      name: 'Lumina Chrono Smartwatch Series 4',
      slug: 'lumina-chrono-smartwatch-series-4',
      description: 'AMOLED sapphire display smartwatch with continuous heart-rate tracking, dual-band GPS, 10-day battery endurance, and 5ATM swim resistance.',
      price: 229.0,
      originalPrice: 279.0,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['electronics-audio'],
      brand: 'Lumina',
      stock: 19,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 98,
      isFeatured: true,
      isTrending: true,
      specs: { Display: '1.43" AMOLED', WaterResistance: '5ATM', Battery: '10 Days', Case: 'Brushed Aluminum' },
    },
    {
      name: 'PulseMini Portable Bluetooth Speaker',
      slug: 'pulsemini-portable-bluetooth-speaker',
      description: '360-degree room-filling acoustics packed into a splash-proof anodized shell with deep passive bass radiator and 16-hour playtime.',
      price: 64.99,
      originalPrice: 89.99,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['electronics-audio'],
      brand: 'AeroSound',
      stock: 42,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 115,
      isFeatured: false,
      isTrending: true,
      specs: { Output: '20W RMS', Rating: 'IP67 Waterproof', Playtime: '16 Hours', Charging: 'USB-C Fast Charge' },
    },
    {
      name: 'KeyCraft Tactile Mechanical Keyboard 75%',
      slug: 'keycraft-tactile-mechanical-keyboard',
      description: 'Compact hot-swappable aluminum mechanical keyboard featuring lubricated tactile switches, PBT double-shot keycaps, and tri-mode wireless support.',
      price: 134.0,
      originalPrice: 159.0,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['electronics-audio'],
      brand: 'KeyCraft',
      stock: 8,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 84,
      isFeatured: true,
      isTrending: false,
      specs: { Layout: '75% Compact (84 Keys)', Switches: 'Hot-Swap Tactile', Frame: 'CNC Aluminum', Battery: '4000mAh' },
    },
    {
      name: 'OpticView 4K Mirrorless Compact Camera',
      slug: 'opticview-4k-mirrorless-compact-camera',
      description: 'Creator-ready mirrorless camera with 24MP APS-C sensor, crisp 4K60 video, fast eye-tracking autofocus, and vari-angle touch LCD.',
      price: 699.0,
      originalPrice: 829.0,
      image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['electronics-audio'],
      brand: 'OpticView',
      stock: 6,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 39,
      isFeatured: false,
      isTrending: true,
      specs: { Sensor: '24.2MP APS-C', Video: '4K 60fps', Stabilization: '5-Axis IBIS', Mount: 'Compact E-Mount' },
    },

    // Fashion & Apparel (4)
    {
      name: 'NordicWeave Relaxed Linen Overshirt',
      slug: 'nordicweave-relaxed-linen-overshirt',
      description: 'Breathable European flax linen overshirt tailored for effortless layering across warm days and breezy evenings. Pre-washed for immediate softness.',
      price: 68.0,
      originalPrice: 88.0,
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['fashion-apparel'],
      brand: 'NordicWeave',
      stock: 34,
      rating: 4.5,
      reviewCount: 1,
      soldCount: 76,
      isFeatured: true,
      isTrending: false,
      specs: { Material: '100% Organic Linen', Fit: 'Relaxed', Care: 'Machine Wash Cold', Origin: 'Portugal' },
    },
    {
      name: 'UrbanTailor Classic Denim Trucker Jacket',
      slug: 'urbantailor-classic-denim-trucker-jacket',
      description: 'Mid-weight 13oz organic selvedge denim jacket with antique brass hardware, reinforced seams, and two deep interior pockets.',
      price: 112.0,
      originalPrice: 145.0,
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['fashion-apparel'],
      brand: 'UrbanTailor',
      stock: 21,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 64,
      isFeatured: false,
      isTrending: true,
      specs: { Fabric: '13oz Organic Cotton', Closure: 'Brass Shank Buttons', Fit: 'Regular', Pockets: '4 Exterior, 2 Interior' },
    },
    {
      name: 'CloudKnit Heavyweight Crewneck Sweatshirt',
      slug: 'cloudknit-heavyweight-crewneck-sweatshirt',
      description: 'Ultra-soft 420gsm combed French terry crewneck featuring ribbed cuffs, dropped shoulders, and garment-dyed color richness.',
      price: 54.0,
      originalPrice: 72.0,
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['fashion-apparel'],
      brand: 'CloudKnit',
      stock: 46,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 130,
      isFeatured: false,
      isTrending: false,
      specs: { Weight: '420 GSM French Terry', Blend: '100% Combed Cotton', Fit: 'Boxy Modern', PreShrunk: 'Yes' },
    },
    {
      name: 'Solstice Tailored Summer Midi Dress',
      slug: 'solstice-tailored-summer-midi-dress',
      description: 'Flowy breathable Tencel-cotton blend midi dress with adjustable tie waist, hidden side pockets, and crisp resort silhouette.',
      price: 89.0,
      originalPrice: 120.0,
      image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['fashion-apparel'],
      brand: 'NordicWeave',
      stock: 25,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 91,
      isFeatured: true,
      isTrending: true,
      specs: { Fabric: '70% Tencel, 30% Cotton', Length: 'Midi', Pockets: 'Yes', Lining: 'Breathable Voile' },
    },

    // Home & Living (4)
    {
      name: 'HavenCraft Boucle Accent Lounge Chair',
      slug: 'havencraft-boucle-accent-lounge-chair',
      description: 'Sculptural low-profile lounge chair upholstered in cream Belgian boucle over solid kiln-dried oak legs for reading nooks and living rooms.',
      price: 349.0,
      originalPrice: 449.0,
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['home-living'],
      brand: 'HavenCraft',
      stock: 9,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 44,
      isFeatured: true,
      isTrending: true,
      specs: { Upholstery: 'Belgian Boucle', Frame: 'Solid White Oak', Dimensions: '74 x 78 x 76 cm', Assembly: 'Legs Only' },
    },
    {
      name: 'HaloGlow Minimalist Brass Desk Lamp',
      slug: 'haloglow-minimalist-brass-desk-lamp',
      description: 'Warm dimmable LED task lamp crafted from brushed brass and matte powder-coated steel with stepless touch brightness control.',
      price: 78.0,
      originalPrice: 98.0,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['home-living'],
      brand: 'HaloGlow',
      stock: 29,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 68,
      isFeatured: false,
      isTrending: false,
      specs: { LightSource: 'Integrated 9W LED (2700K-4000K)', Dimming: 'Stepless Touch', Material: 'Brushed Brass', Cord: '1.8m Braided' },
    },
    {
      name: 'TerraForm Artisan Ceramic Vase Set (3-Piece)',
      slug: 'terraform-artisan-ceramic-vase-set',
      description: 'Hand-glazed matte stoneware vases in warm sand, terracotta, and seafoam tones. Watertight interiors suitable for fresh or dried botanicals.',
      price: 48.0,
      originalPrice: 65.0,
      image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['home-living'],
      brand: 'TerraForm',
      stock: 36,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 82,
      isFeatured: false,
      isTrending: true,
      specs: { Pieces: '3 Assorted Heights', Material: 'Matte Stoneware', Finish: 'Watertight Glaze', MaxHeight: '26 cm' },
    },
    {
      name: 'CloudWeave Waffle Organic Cotton Throw',
      slug: 'cloudweave-waffle-organic-cotton-throw',
      description: 'Lightweight textured honeycomb weave blanket loomed from 100% GOTS-certified organic cotton for breathable year-round comfort.',
      price: 59.0,
      originalPrice: 79.0,
      image: 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['home-living'],
      brand: 'CloudKnit',
      stock: 22,
      rating: 4.5,
      reviewCount: 1,
      soldCount: 55,
      isFeatured: false,
      isTrending: false,
      specs: { Size: '150 x 200 cm', Material: '100% Organic Cotton', Weave: 'Deep Waffle', Care: 'Machine Washable' },
    },

    // Footwear & Sneakers (4)
    {
      name: 'StridePro Velocity Carbon Running Shoes',
      slug: 'stridepro-velocity-carbon-running-shoes',
      description: 'Responsive nitrogen-infused foam midsole paired with engineered breathable mesh upper for road racing and high-tempo daily training.',
      price: 139.99,
      originalPrice: 179.99,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['footwear-sneakers'],
      brand: 'StridePro',
      stock: 27,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 158,
      isFeatured: true,
      isTrending: true,
      specs: { Drop: '8mm', Weight: '218g', Upper: 'Monofilament Mesh', Outsole: 'High-Abrasion Rubber' },
    },
    {
      name: 'CourtLine Heritage Low Leather Sneakers',
      slug: 'courtline-heritage-low-leather-sneakers',
      description: 'Clean full-grain Italian leather court sneakers with cushioned OrthoLite insole and stitched cupsole construction.',
      price: 98.0,
      originalPrice: 128.0,
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['footwear-sneakers'],
      brand: 'CourtLine',
      stock: 31,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 112,
      isFeatured: true,
      isTrending: false,
      specs: { Upper: 'Full-Grain Leather', Lining: 'Breathable Calfskin', Sole: 'Stitched Rubber Cupsole', Insole: 'Removable Foam' },
    },
    {
      name: 'TrailPeak All-Weather Hiking Sneakers',
      slug: 'trailpeak-all-weather-hiking-sneakers',
      description: 'Waterproof membrane trail runners equipped with multi-directional 4.5mm lugs and reinforced toe bumper for rugged terrain.',
      price: 124.0,
      originalPrice: 155.0,
      image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['footwear-sneakers'],
      brand: 'StridePro',
      stock: 15,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 49,
      isFeatured: false,
      isTrending: false,
      specs: { Membrane: 'Waterproof Breathable', Lugs: '4.5mm Vibram Grip', Weight: '295g', Terrain: 'All-Trail' },
    },
    {
      name: 'UrbanTailor Suede Chelsea Boots',
      slug: 'urbantailor-suede-chelsea-boots',
      description: 'Water-repellent Italian suede Chelsea boots featuring Goodyear-welted construction and lightweight crepe-inspired traction soles.',
      price: 158.0,
      originalPrice: 198.0,
      image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['footwear-sneakers'],
      brand: 'UrbanTailor',
      stock: 12,
      rating: 4.5,
      reviewCount: 1,
      soldCount: 37,
      isFeatured: false,
      isTrending: false,
      specs: { Upper: 'Water-Repellent Suede', Construction: 'Goodyear Welted', PullTabs: 'Woven Grosgrain', Fit: 'True to Size' },
    },

    // Beauty & Skincare (4)
    {
      name: 'Botanica Glow Vitamin C + Ferulic Serum',
      slug: 'botanica-glow-vitamin-c-serum',
      description: 'Stabilized 15% L-ascorbic acid brightening serum blended with ferulic acid and hyaluronic hydration to visibly boost radiance and even tone.',
      price: 42.0,
      originalPrice: 56.0,
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['beauty-skincare'],
      brand: 'Botanica',
      stock: 52,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 185,
      isFeatured: true,
      isTrending: true,
      specs: { Volume: '30ml / 1.0 fl oz', KeyActives: '15% Vit C, Ferulic, HA', SkinType: 'All Skin Types', CrueltyFree: 'Yes' },
    },
    {
      name: 'PureDew Barrier Repair Ceramide Cream',
      slug: 'puredew-barrier-repair-ceramide-cream',
      description: 'Rich yet weightless daily moisturizer formulated with 5 skin-identical ceramides, squalane, and oat extract for calm, bouncy skin.',
      price: 36.0,
      originalPrice: 46.0,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['beauty-skincare'],
      brand: 'Botanica',
      stock: 40,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 120,
      isFeatured: false,
      isTrending: false,
      specs: { Volume: '50ml', Fragrance: 'Fragrance-Free', Texture: 'Silky Cream', Vegan: 'Yes' },
    },
    {
      name: 'SunShield Invisible Daily SPF 50 Fluid',
      slug: 'sunshield-invisible-daily-spf-50',
      description: 'Zero-white-cast broad-spectrum SPF 50 sunscreen fluid infused with niacinamide and centella asiatica for a natural satin finish.',
      price: 28.0,
      originalPrice: 35.0,
      image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['beauty-skincare'],
      brand: 'PureDew',
      stock: 60,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 210,
      isFeatured: false,
      isTrending: true,
      specs: { SPF: '50 PA++++', Finish: 'Natural Invisible', Volume: '50ml', ReefSafe: 'Yes' },
    },
    {
      name: 'VelvetRose Botanical Body & Hair Mist',
      slug: 'velvetrose-botanical-body-hair-mist',
      description: 'Delicate alcohol-free fragrance mist blending Damask rose, white tea, and cedarwood with soothing aloe leaf juice.',
      price: 32.0,
      originalPrice: 44.0,
      image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['beauty-skincare'],
      brand: 'PureDew',
      stock: 18,
      rating: 4.4,
      reviewCount: 1,
      soldCount: 47,
      isFeatured: false,
      isTrending: false,
      specs: { Notes: 'Rose, White Tea, Cedar', Volume: '100ml', AlcoholFree: 'Yes', Bottle: 'Recyclable Glass' },
    },

    // Sports & Fitness (4)
    {
      name: 'ZenFlow Natural Cork & Rubber Yoga Mat',
      slug: 'zenflow-natural-cork-yoga-mat',
      description: 'Extra-wide 5mm high-density natural tree rubber yoga mat topped with antimicrobial sustainably harvested cork for superior grip.',
      price: 69.0,
      originalPrice: 89.0,
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['sports-fitness'],
      brand: 'ZenFlow',
      stock: 24,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 89,
      isFeatured: true,
      isTrending: false,
      specs: { Thickness: '5mm', Dimensions: '183 x 66 cm', Material: 'Natural Cork & Rubber', CarryStrap: 'Included' },
    },
    {
      name: 'HydroPeak Insulated Stainless Flask 32oz',
      slug: 'hydropeak-insulated-stainless-flask-32oz',
      description: 'Triple-wall vacuum insulated 18/8 stainless steel bottle keeps water icy for 36 hours or coffee hot for 14 hours with leakproof chug cap.',
      price: 34.0,
      originalPrice: 45.0,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['sports-fitness'],
      brand: 'HydroPeak',
      stock: 55,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 164,
      isFeatured: false,
      isTrending: true,
      specs: { Capacity: '32 oz / 950 ml', Steel: '18/8 Food Grade', Insulation: 'Triple-Wall Copper', BPAFree: 'Yes' },
    },
    {
      name: 'IronCore Adjustable Dumbbell Pair (24kg)',
      slug: 'ironcore-adjustable-dumbbell-pair',
      description: 'Space-saving dial-select dumbbell set shifting seamlessly from 2.5kg to 24kg per hand in 12 increments with knurled steel grip.',
      price: 259.0,
      originalPrice: 319.0,
      image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['sports-fitness'],
      brand: 'IronCore',
      stock: 7,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 53,
      isFeatured: false,
      isTrending: false,
      specs: { Range: '2.5kg - 24kg each', Increments: '12 Settings', Tray: 'Included Storage Cradles', Grip: 'Knurled Chrome' },
    },
    {
      name: 'PulseRecover Percussion Massage Gun Mini',
      slug: 'pulserecover-percussion-massage-gun-mini',
      description: 'Whisper-quiet brushless deep tissue massager with 4 speed levels, 4 silicone attachments, and USB-C fast charging for post-workout relief.',
      price: 89.0,
      originalPrice: 119.0,
      image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['sports-fitness'],
      brand: 'IronCore',
      stock: 16,
      rating: 4.5,
      reviewCount: 1,
      soldCount: 62,
      isFeatured: false,
      isTrending: false,
      specs: { Speeds: '1800 - 3200 RPM', Noise: '< 42 dB', Weight: '480g', Heads: '4 Attachments' },
    },

    // Bags & Accessories (4)
    {
      name: 'NomadPack Weatherproof Commuter Backpack 22L',
      slug: 'nomadpack-weatherproof-commuter-backpack',
      description: 'Sleek 22L recycled ballistic nylon backpack with suspended 16-inch laptop compartment, luggage pass-through, and hidden passport pocket.',
      price: 118.0,
      originalPrice: 148.0,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['bags-accessories'],
      brand: 'NomadPack',
      stock: 23,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 109,
      isFeatured: true,
      isTrending: true,
      specs: { Capacity: '22 Liters', LaptopSleeve: 'Up to 16"', Material: '840D Recycled Nylon', Zippers: 'YKK AquaGuard' },
    },
    {
      name: 'SunCraft Polarized Acetate Sunglasses',
      slug: 'suncraft-polarized-acetate-sunglasses',
      description: 'Hand-finished plant-based Mazzucchelli acetate frames paired with scratch-resistant polarized UV400 CR-39 lenses.',
      price: 74.0,
      originalPrice: 95.0,
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['bags-accessories'],
      brand: 'SunCraft',
      stock: 30,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 74,
      isFeatured: false,
      isTrending: false,
      specs: { Lenses: 'Polarized UV400', Frame: 'Bio-Acetate', Hinges: '5-Barrel Stainless', Case: 'Foldable Vegan Leather' },
    },
    {
      name: 'Atelier Everyday Vegetable-Tanned Tote',
      slug: 'atelier-everyday-vegetable-tanned-tote',
      description: 'Structured carryall tote crafted from full-grain vegetable-tanned leather that develops a rich patina with daily wear.',
      price: 165.0,
      originalPrice: 210.0,
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['bags-accessories'],
      brand: 'NomadPack',
      stock: 14,
      rating: 4.7,
      reviewCount: 1,
      soldCount: 51,
      isFeatured: false,
      isTrending: false,
      specs: { Material: 'Full-Grain Leather', Fits: '15" Laptop + Essentials', Closure: 'Magnetic Snap', StrapDrop: '26 cm' },
    },
    {
      name: 'Lumina Classic Mesh Analog Wristwatch',
      slug: 'lumina-classic-mesh-analog-wristwatch',
      description: 'Ultra-thin 6.8mm stainless steel dress watch with Japanese quartz movement, sapphire crystal, and quick-release Milanese mesh band.',
      price: 129.0,
      originalPrice: 169.0,
      image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['bags-accessories'],
      brand: 'Lumina',
      stock: 19,
      rating: 4.5,
      reviewCount: 1,
      soldCount: 66,
      isFeatured: false,
      isTrending: false,
      specs: { CaseDiameter: '40mm', Thickness: '6.8mm', Crystal: 'Sapphire', WaterResistance: '5ATM' },
    },

    // Kitchen & Coffee (3 -> total 32!)
    {
      name: 'BrewCraft Gooseneck Electric Pour-Over Kettle',
      slug: 'brewcraft-gooseneck-electric-kettle',
      description: 'Precision PID variable-temperature gooseneck kettle with built-in brew stopwatch, 1-hour hold mode, and balanced pouring spout.',
      price: 119.0,
      originalPrice: 149.0,
      image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['kitchen-coffee'],
      brand: 'BrewCraft',
      stock: 20,
      rating: 4.9,
      reviewCount: 1,
      soldCount: 127,
      isFeatured: true,
      isTrending: true,
      specs: { Capacity: '0.9 Liters', Power: '1200W Quick Heat', TempControl: '40°C - 100°C PID', Material: '304 Stainless Steel' },
    },
    {
      name: 'BrewCraft Conical Burr Coffee Grinder',
      slug: 'brewcraft-conical-burr-coffee-grinder',
      description: '40mm hardened stainless steel conical burr grinder offering 38 precision grind steps from espresso fine to cold brew coarse.',
      price: 148.0,
      originalPrice: 185.0,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['kitchen-coffee'],
      brand: 'BrewCraft',
      stock: 11,
      rating: 4.8,
      reviewCount: 1,
      soldCount: 83,
      isFeatured: false,
      isTrending: true,
      specs: { Burrs: '40mm Stainless Conical', Settings: '38 Micro-Steps', Hopper: '250g Anti-Static', Motor: 'Low-RPM High Torque' },
    },
    {
      name: 'TerraForm Matte Stoneware Dinnerware Set (12pc)',
      slug: 'terraform-matte-stoneware-dinnerware-set',
      description: 'Scratch-resistant high-fired stoneware dining set including 4 dinner plates, 4 salad plates, and 4 deep pasta bowls.',
      price: 94.0,
      originalPrice: 124.0,
      image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
      images: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
      ],
      categoryId: catMap['kitchen-coffee'],
      brand: 'TerraForm',
      stock: 17,
      rating: 4.6,
      reviewCount: 1,
      soldCount: 58,
      isFeatured: false,
      isTrending: false,
      specs: { Pieces: '12-Piece (Service for 4)', DishwasherSafe: 'Yes', MicrowaveSafe: 'Yes', Material: 'High-Fired Stoneware' },
    },
  ];
}

async function main() {
  console.log('Seeding VerveCart PostgreSQL database...');

  const adminEmail = (process.env.DEMO_ADMIN_EMAIL || 'admin@vervecart.com').toLowerCase();
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD || 'AdminPassword123!';
  const customerEmail = (process.env.DEMO_CUSTOMER_EMAIL || 'alex@vervecart.com').toLowerCase();
  const customerPassword = process.env.DEMO_CUSTOMER_PASSWORD || 'CustomerPassword123!';

  const [adminHash, customerHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash(customerPassword, 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: 'VerveCart Admin', role: 'ADMIN' },
    create: {
      name: 'VerveCart Admin',
      email: adminEmail,
      phone: '+1 555-0100',
      password: adminHash,
      role: 'ADMIN',
      cart: { create: {} },
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: { name: 'Alex Morgan' },
    create: {
      name: 'Alex Morgan',
      email: customerEmail,
      phone: '+1 555-0142',
      password: customerHash,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
  });

  // Ensure demo customer has a default address
  const existingAddresses = await prisma.address.count({ where: { userId: customer.id } });
  if (existingAddresses === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: customer.id,
          label: 'Home',
          fullName: 'Alex Morgan',
          phone: '+1 555-0142',
          street: '742 Evergreen Terrace, Apt 4B',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
          isDefault: true,
        },
        {
          userId: customer.id,
          label: 'Studio Office',
          fullName: 'Alex Morgan',
          phone: '+1 555-0142',
          street: '410 Congress Ave, Suite 900',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
          isDefault: false,
        },
      ],
    });
  }

  // Upsert Categories
  const catMap = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        image: cat.image,
        accentColor: cat.accentColor,
      },
      create: cat,
    });
    catMap[cat.slug] = saved.id;
  }

  // Upsert 32 Products
  const productsPayload = buildProducts(catMap);
  const seededProducts = [];
  for (const prod of productsPayload) {
    const saved = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        originalPrice: prod.originalPrice,
        image: prod.image,
        images: prod.images,
        categoryId: prod.categoryId,
        brand: prod.brand,
        isFeatured: prod.isFeatured,
        isTrending: prod.isTrending,
        specs: prod.specs,
      },
      create: prod,
    });
    seededProducts.push(saved);
  }

  // Seed initial Reviews if none exist
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const sampleReviews = [
      {
        userId: customer.id,
        productId: seededProducts[0].id,
        rating: 5,
        comment: 'The noise cancellation is genuinely impressive on flights and the memory foam stays comfortable for hours.',
      },
      {
        userId: admin.id,
        productId: seededProducts[0].id,
        rating: 5,
        comment: 'Clean acoustic tuning and multipoint switching between laptop and phone works seamlessly.',
      },
      {
        userId: customer.id,
        productId: seededProducts[13].id,
        rating: 5,
        comment: 'Super snappy ride on tempo runs and true-to-size fit right out of the box.',
      },
      {
        userId: customer.id,
        productId: seededProducts[29].id,
        rating: 5,
        comment: 'Heats up fast and the gooseneck pour control makes morning pour-over effortless.',
      },
    ];

    for (const rev of sampleReviews) {
      await prisma.review.upsert({
        where: { userId_productId: { userId: rev.userId, productId: rev.productId } },
        update: {},
        create: rev,
      });
    }
  }

  // Seed Coupons
  const futureDate = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };

  const coupons = [
    {
      code: 'WELCOME15',
      description: '15% off on orders above $50 (up to $40 off)',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      minimumOrderValue: 50,
      maximumDiscount: 40,
      expiryDate: futureDate(180),
      isActive: true,
    },
    {
      code: 'SAVE20',
      description: 'Flat $20 off orders $120 and above',
      discountType: 'FIXED',
      discountValue: 20,
      minimumOrderValue: 120,
      maximumDiscount: null,
      expiryDate: futureDate(180),
      isActive: true,
    },
    {
      code: 'BRIGHT10',
      description: '10% off storewide with no minimum spend',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minimumOrderValue: 0,
      maximumDiscount: 30,
      expiryDate: futureDate(90),
      isActive: true,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: coupon,
      create: coupon,
    });
  }

  // Seed historical orders for demo analytics & order tracking
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const daysAgo = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return d;
    };

    const sampleOrders = [
      {
        orderNumber: 'VC-20261203-A81K2',
        userId: customer.id,
        totalAmount: 189.99,
        discount: 28.5,
        shippingCost: 0,
        finalAmount: 161.49,
        couponCode: 'WELCOME15',
        paymentMethod: 'ONLINE_MOCK',
        paymentStatus: 'PAID',
        orderStatus: 'DELIVERED',
        shippingAddress: {
          label: 'Home',
          fullName: 'Alex Morgan',
          phone: '+1 555-0142',
          street: '742 Evergreen Terrace, Apt 4B',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
        },
        createdAt: daysAgo(5),
        estimatedDelivery: daysAgo(1),
        items: [
          {
            productId: seededProducts[0].id,
            productName: seededProducts[0].name,
            productImage: seededProducts[0].image,
            quantity: 1,
            priceAtPurchase: seededProducts[0].price,
          },
        ],
      },
      {
        orderNumber: 'VC-20261206-M49P7',
        userId: customer.id,
        totalAmount: 181.0,
        discount: 20,
        shippingCost: 0,
        finalAmount: 161.0,
        couponCode: 'SAVE20',
        paymentMethod: 'ONLINE_MOCK',
        paymentStatus: 'PAID',
        orderStatus: 'SHIPPED',
        shippingAddress: {
          label: 'Home',
          fullName: 'Alex Morgan',
          phone: '+1 555-0142',
          street: '742 Evergreen Terrace, Apt 4B',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
        },
        createdAt: daysAgo(2),
        estimatedDelivery: futureDate(2),
        items: [
          {
            productId: seededProducts[29].id,
            productName: seededProducts[29].name,
            productImage: seededProducts[29].image,
            quantity: 1,
            priceAtPurchase: seededProducts[29].price,
          },
          {
            productId: seededProducts[18].id,
            productName: seededProducts[18].name,
            productImage: seededProducts[18].image,
            quantity: 1,
            priceAtPurchase: seededProducts[18].price,
          },
        ],
      },
      {
        orderNumber: 'VC-20261208-Z12R5',
        userId: customer.id,
        totalAmount: 139.99,
        discount: 0,
        shippingCost: 0,
        finalAmount: 139.99,
        couponCode: null,
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        orderStatus: 'PROCESSING',
        shippingAddress: {
          label: 'Studio Office',
          fullName: 'Alex Morgan',
          phone: '+1 555-0142',
          street: '410 Congress Ave, Suite 900',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
        },
        createdAt: daysAgo(0),
        estimatedDelivery: futureDate(4),
        items: [
          {
            productId: seededProducts[13].id,
            productName: seededProducts[13].name,
            productImage: seededProducts[13].image,
            quantity: 1,
            priceAtPurchase: seededProducts[13].price,
          },
        ],
      },
    ];

    for (const ord of sampleOrders) {
      const { items, ...orderData } = ord;
      await prisma.order.create({
        data: {
          ...orderData,
          items: { create: items },
        },
      });
    }
  }

  console.log(`Seed complete: ${categoriesData.length} categories, ${seededProducts.length} products, 3 coupons, demo admin & customer.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
