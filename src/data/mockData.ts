import {
  Outlet,
  Product,
  PromoBanner,
  ToppingOption,
  VariantOption,
  Voucher,
} from "@/types";

export const DEFAULT_WHATSAPP_NUMBER = "62882017611306";

export const DONUT_PORTION_VARIANTS: VariantOption[] = [
  { id: "var-regular", name: "Regular (Standar)", priceDelta: 0 },
  { id: "var-jumbo", name: "Jumbo", priceDelta: 3000 },
  { id: "var-spesial", name: "Spesial", priceDelta: 5000 },
];

export const DONUT_TOPPINGS: ToppingOption[] = [
  { id: "top-coklat", name: "Extra Coklat Lumer", price: 2000 },
  { id: "top-keju", name: "Keju Parut", price: 2000 },
  { id: "top-oreo", name: "Crumble Oreo", price: 1500 },
];

export const INITIAL_DONUT_FLAVORS: string[] = [
  "Red Velvet",
  "Strawbery",
  "Blubery",
  "Keju",
  "Chococrunchy",
  "Tiramisu",
  "Oreo",
];

export const CATEGORY_LABELS: Record<string, string> = {
  all: "Semua",
  "best-seller": "Best Seller",
  donat: "Menu Donat",
  "box-hemat": "Box Hemat",
  minuman: "Minuman",
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "tuku-donat-red-velvet",
    name: "tuku.donat red velvet",
    description: "Donat empuk dengan glaze red velvet manis gurih yang lembut.",
    price: 4000,
    category: "best-seller",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229503/kantin-sekolah/menu/lfzh4c7vdcbj9k7ggkqc.jpg",
    isFavorite: true,
    isAvailable: true,
    stock: 40,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-chochocrunchy",
    name: "tuku.donat chochocrunchy",
    description: "Donat glaze coklat crunchy renyah favorit semua kalangan.",
    price: 4000,
    category: "best-seller",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229274/kantin-sekolah/menu/uemy2iudlcoc2x95ofdk.jpg",
    isFavorite: true,
    isAvailable: true,
    stock: 40,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-tiramisu",
    name: "tuku.donat tiramisu",
    description: "Donat lembut berbalut glaze tiramisu wangi kopi yang khas.",
    price: 4000,
    category: "best-seller",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229684/kantin-sekolah/menu/xfqubiitre7flyefxfpe.jpg",
    isFavorite: true,
    isAvailable: true,
    stock: 35,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-oreo",
    name: "tuku.donat oreo",
    description: "Donat glaze krim susu dengan taburan remahan oreo melimpah.",
    price: 4000,
    category: "best-seller",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229710/kantin-sekolah/menu/gkkfmfoxsrjxhounqemg.jpg",
    isFavorite: true,
    isAvailable: true,
    stock: 35,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-strawbery",
    name: "tuku.donat strawbery",
    description: "Donat segar berlapis glaze stroberi manis asam yang pas.",
    price: 4000,
    category: "donat",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229002/kantin-sekolah/menu/t5yu0xszxn2lo6iipvtz.jpg",
    isAvailable: true,
    stock: 35,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-blubery",
    name: "tuku.donat blubery",
    description: "Donat empuk dengan selai glaze blueberry wangi buah.",
    price: 4000,
    category: "donat",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794380132/kantin-sekolah/menu/egebdcug4o3t60puygzz.jpg",
    isAvailable: true,
    stock: 35,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "tuku-donat-keju",
    name: "tuku.donat keju",
    description: "Donat klasik dengan olesan butter dan parutan keju gurih.",
    price: 4000,
    category: "donat",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229377/kantin-sekolah/menu/coxefhsbvnesbplhylvu.jpg",
    isAvailable: true,
    stock: 35,
    variants: DONUT_PORTION_VARIANTS,
    toppings: DONUT_TOPPINGS,
  },
  {
    id: "box-isi-6",
    name: "Box Isi 6 tuku.donat",
    description:
      "Paket hemat 6 donat bebas pilih varian rasa favoritmu sendiri.",
    price: 22000,
    originalPrice: 24000,
    category: "box-hemat",
    image:
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229274/kantin-sekolah/menu/uemy2iudlcoc2x95ofdk.jpg",
    isFavorite: true,
    isAvailable: true,
    stock: 20,
    isBox: true,
    maxBoxChoices: 6,
    boxFlavorOptions: INITIAL_DONUT_FLAVORS,
    toppings: DONUT_TOPPINGS,
  },
];

export const OUTLETS: Outlet[] = [
  {
    id: "outlet-pusat",
    name: "tuku.donat — Outlet Pusat",
    address: "Area Kantin & Dapur Utama tuku.donat",
    distanceKm: 0.5,
    openHours: "07:00 - 21:00",
    isOpen: true,
    whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  },
  {
    id: "outlet-cabang",
    name: "tuku.donat — Booth Corner",
    address: "Jl. Merdeka Raya Blok B2",
    distanceKm: 1.8,
    openHours: "09:00 - 22:00",
    isOpen: true,
    whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  },
];

export const VOUCHERS: Voucher[] = [
  {
    id: "v-tukubaru",
    code: "TUKUBARU",
    title: "Diskon Member Baru Rp5.000",
    description: "Berlaku untuk pembelian minimal Rp20.000 semua menu donat.",
    discountAmount: 5000,
    minPurchase: 20000,
    validUntil: "31 Des 2026",
  },
  {
    id: "v-hematbox",
    code: "HEMATBOX",
    title: "Potongan Box Rame-Rame Rp8.000",
    description: "Khusus total belanja minimal Rp40.000 (Pick-up & Delivery).",
    discountAmount: 8000,
    minPurchase: 40000,
    validUntil: "31 Des 2026",
  },
];

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: "promo-1",
    title: "tuku.donat Mulai Rp4.000-an!",
    subtitle: "7 varian rasa favorit: Red Velvet, Chococrunchy, Tiramisu, Oreo & lainnya",
    badge: "BEST SELLER",
    voucherCode: "TUKUBARU",
    bgClass: "from-[#4A2C2A] via-[#6B3F3B] to-[#9B5035]",
  },
  {
    id: "promo-2",
    title: "Box Isi 6 Cuma Rp22.000",
    subtitle: "Pakai kode HEMATBOX buat potongan ekstra Rp8.000",
    badge: "PAKET HEMAT",
    voucherCode: "HEMATBOX",
    bgClass: "from-[#C95D12] via-[#E06D1B] to-[#F3933B]",
  },
];
