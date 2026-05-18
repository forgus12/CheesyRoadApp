export type InAppProduct = {
  productId: string;
  title: string;
  coins: number;
  priceUsd: number;
  description: string;
};

/** In-App Product IDs из ТЗ */
export const IN_APP_PRODUCTS: InAppProduct[] = [
  {
    productId: 'crml_coins_1k',
    title: 'Small Pack',
    coins: 1000,
    priceUsd: 1.99,
    description: '1,000 coins + 3 days 5% Win Boost\n+ 2 free spins',
  },
  {
    productId: 'crml_coins_2k5',
    title: 'Medium Pack',
    coins: 2500,
    priceUsd: 3.99,
    description: '2,500 coins + 3 days 10% Win Boost\n+ 4 free spins',
  },
  {
    productId: 'crml_coins_4k5',
    title: 'Large Pack',
    coins: 4500,
    priceUsd: 5.99,
    description: '4,500 coins + 3 days 15% Win Boost\n+ 6 free spins',
  },
  {
    productId: 'crml_coins_7k',
    title: 'Extra Pack',
    coins: 7000,
    priceUsd: 7.99,
    description: '7,000 coins + 7 days 20% Win Boost\n+ 8 free spins + priority withdrawal',
  },
  {
    productId: 'crml_coins_10k',
    title: 'Mega Pack',
    coins: 10000,
    priceUsd: 9.99,
    description: '10,000 coins + 7 days 25% Win Boost\n+ 10 free spins + priority withdrawal',
  },
];

export const IN_APP_PRODUCT_IDS = IN_APP_PRODUCTS.map(product => product.productId);

export function getProductById(productId: string): InAppProduct | undefined {
  return IN_APP_PRODUCTS.find(product => product.productId === productId);
}
