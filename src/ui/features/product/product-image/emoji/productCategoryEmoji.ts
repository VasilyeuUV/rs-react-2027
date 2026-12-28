const PRODUCT_CATEGORY_EMOJI: Readonly<Record<string, string>> = {
  electronics: '💻',
  jewelery: '💍',
  "men's clothing": '👔',
  "women's clothing": '👗',
};

const DEFAULT_PRODUCT_EMOJI = '📦';

export function getProductCategoryEmoji(category: string): string {
  return PRODUCT_CATEGORY_EMOJI[category] ?? DEFAULT_PRODUCT_EMOJI;
}
