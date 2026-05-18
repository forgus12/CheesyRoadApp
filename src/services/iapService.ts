import { Alert } from 'react-native';
import {
  endConnection,
  fetchProducts,
  finishTransaction,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  restorePurchases as restoreStorePurchases,
  type ProductOrSubscription,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';
import { getProductById, IN_APP_PRODUCT_IDS } from '../config/iap';

type PurchaseResolver = {
  resolve: (purchase: Purchase) => void;
  reject: (error: Error) => void;
};

let connectionReady = false;
let purchaseSubscription: ReturnType<typeof purchaseUpdatedListener> | null = null;
let errorSubscription: ReturnType<typeof purchaseErrorListener> | null = null;
let pendingPurchase: PurchaseResolver | null = null;

async function ensureConnection(): Promise<void> {
  if (connectionReady) {
    return;
  }

  await initConnection();
  connectionReady = true;

  purchaseSubscription = purchaseUpdatedListener(async purchase => {
    try {
      await finishTransaction({ purchase, isConsumable: true });
      pendingPurchase?.resolve(purchase);
    } catch (error) {
      pendingPurchase?.reject(error instanceof Error ? error : new Error(String(error)));
    } finally {
      pendingPurchase = null;
    }
  });

  errorSubscription = purchaseErrorListener((error: PurchaseError) => {
    if (pendingPurchase) {
      pendingPurchase.reject(new Error(error.message || 'Purchase failed'));
      pendingPurchase = null;
    }
  });
}

export async function loadStoreProducts(): Promise<ProductOrSubscription[]> {
  await ensureConnection();
  const result = await fetchProducts({ skus: IN_APP_PRODUCT_IDS });
  return result ?? [];
}

export async function purchaseProduct(productId: string): Promise<Purchase> {
  const product = getProductById(productId);
  if (!product) {
    throw new Error(`Unknown product: ${productId}`);
  }

  await ensureConnection();

  return new Promise<Purchase>((resolve, reject) => {
    pendingPurchase = { resolve, reject };

    requestPurchase({
      request: {
        apple: { sku: productId },
        google: { skus: [productId] },
      },
      type: 'in-app',
    }).catch(error => {
      pendingPurchase = null;
      reject(error instanceof Error ? error : new Error(String(error)));
    });
  });
}

export async function restorePurchases(): Promise<Purchase[]> {
  await ensureConnection();
  await restoreStorePurchases();
  return [];
}

export function teardownIap(): void {
  purchaseSubscription?.remove();
  errorSubscription?.remove();
  purchaseSubscription = null;
  errorSubscription = null;
  pendingPurchase = null;

  if (connectionReady) {
    endConnection();
    connectionReady = false;
  }
}

export function showPurchaseError(error: unknown): void {
  const message = error instanceof Error ? error.message : 'Purchase could not be completed.';
  Alert.alert('Purchase failed', message);
}
