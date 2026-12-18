/**
 * Quetz shop catalog. Shared by the shop page and /api/checkout/shop,
 * so the price Stripe charges always comes from here, never from the browser.
 */

export interface ProductColor { nameKey: string; hex: string; gelatoCode: string }

export interface ProductSize { label: string; gelatoCode: string }

export interface Product {
  id: string
  nameKey: string
  descKey: string
  phraseKey: string
  category: string
  price: number
  trees: number
  mascot: string
  mascotLabel: string
  ref: string
  sizes: ProductSize[]
  colors: ProductColor[]
  badge?: string
  gelatoUidTemplate: string
  mockupFront: string
  mockupBack: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'camiseta-adulto',
    nameKey: 'shop.prod.camiseta.name',
    descKey: 'shop.prod.camiseta.desc',
    phraseKey: 'shop.prod.camiseta.phrase',
    category: 'ropa',
    price: 29.99,
    trees: 2,
    mascot: 'quetzito-aventurero',
    mascotLabel: 'Quetzito Aventurero',
    ref: 'camiseta',
    badge: 'Quetz Pick',
    mockupFront: '/shop-mockups/mockup-camiseta.webp',
    mockupBack: '/shop-mockups/mockup-camiseta-back.webp',
    sizes: [
      { label: 'XS', gelatoCode: 'xs' },
      { label: 'S', gelatoCode: 's' },
      { label: 'M', gelatoCode: 'm' },
      { label: 'L', gelatoCode: 'l' },
      { label: 'XL', gelatoCode: 'xl' },
      { label: 'XXL', gelatoCode: '2xl' },
    ],
    colors: [
      { nameKey: 'shop.color.white', hex: '#FFFFFF', gelatoCode: 'white' },
      { nameKey: 'shop.color.black', hex: '#1a1a1a', gelatoCode: 'black' },
      { nameKey: 'shop.color.navy', hex: '#1e3a5f', gelatoCode: 'navy' },
    ],
    gelatoUidTemplate: 'apparel_product_gca_t-shirt_gsc_crewneck_gcu_unisex_gqa_classic_gsi_{size}_gco_{color}_gpr_4-0',
  },
  {
    id: 'hoodie',
    nameKey: 'shop.prod.hoodie.name',
    descKey: 'shop.prod.hoodie.desc',
    phraseKey: 'shop.prod.hoodie.phrase',
    category: 'ropa',
    price: 49.99,
    trees: 3,
    mascot: 'quetzito-heroe',
    mascotLabel: 'Quetzito Héroe',
    ref: 'hoodie',
    badge: 'Bestseller',
    mockupFront: '/shop-mockups/mockup-hoodie.webp',
    mockupBack: '/shop-mockups/mockup-hoodie-back.webp',
    sizes: [
      { label: 'S', gelatoCode: 's' },
      { label: 'M', gelatoCode: 'm' },
      { label: 'L', gelatoCode: 'l' },
      { label: 'XL', gelatoCode: 'xl' },
      { label: 'XXL', gelatoCode: '2xl' },
    ],
    colors: [
      { nameKey: 'shop.color.black', hex: '#1a1a1a', gelatoCode: 'black' },
      { nameKey: 'shop.color.navy', hex: '#1e3a5f', gelatoCode: 'navy' },
      { nameKey: 'shop.color.grey', hex: '#6b7280', gelatoCode: 'sport-grey' },
    ],
    gelatoUidTemplate: 'apparel_product_gca_hoodie_gsc_pullover_gcu_unisex_gqa_classic_gsi_{size}_gco_{color}_gpr_4-0',
  },
  {
    id: 'taza',
    nameKey: 'shop.prod.taza.name',
    descKey: 'shop.prod.taza.desc',
    phraseKey: 'shop.prod.taza.phrase',
    category: 'hogar',
    price: 18.99,
    trees: 1,
    mascot: 'quetzito-maestro',
    mascotLabel: 'Quetzito Maestro',
    ref: 'taza',
    mockupFront: '/shop-mockups/mockup-taza.webp',
    mockupBack: '/shop-mockups/mockup-taza.webp',
    sizes: [
      { label: '11oz', gelatoCode: '11-oz' },
    ],
    colors: [
      { nameKey: 'shop.color.white', hex: '#FFFFFF', gelatoCode: 'ceramic-white' },
    ],
    gelatoUidTemplate: 'mug_product_msz_{size}_mmat_{color}_cl_4-0',
  },
  {
    id: 'totebag',
    nameKey: 'shop.prod.totebag.name',
    descKey: 'shop.prod.totebag.desc',
    phraseKey: 'shop.prod.totebag.phrase',
    category: 'accesorios',
    price: 22.99,
    trees: 1,
    mascot: 'quetzito-aventurero',
    mascotLabel: 'Quetzito Aventurero',
    ref: 'totebag',
    badge: 'Eco',
    mockupFront: '/shop-mockups/mockup-totebag.webp',
    mockupBack: '/shop-mockups/mockup-totebag.webp',
    sizes: [
      { label: 'shop.size.oneSize', gelatoCode: 'std-t' },
    ],
    colors: [
      { nameKey: 'shop.color.natural', hex: '#F5F0E8', gelatoCode: 'natural' },
      { nameKey: 'shop.color.black', hex: '#1a1a1a', gelatoCode: 'black' },
    ],
    gelatoUidTemplate: 'bag_product_bsc_tote-bag_bqa_clc_bsi_{size}_bco_{color}_bpr_4-0',
  },
]

export function findProduct(id: unknown): Product | undefined {
  return typeof id === 'string' ? PRODUCTS.find((p) => p.id === id) : undefined
}
