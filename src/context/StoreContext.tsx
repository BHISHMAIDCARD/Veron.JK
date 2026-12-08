import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  uploadToFirebaseStorage,
} from '../firebase';
import {
  ApparelCategory,
  ApparelSize,
  ApparelSubcategory,
  Product,
  PRODUCTS as DEFAULT_PRODUCTS,
  PROMO_CODES,
} from '../data/products';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  phone: string;
  defaultAddress: string;
  defaultCity: string;
  defaultPostalCode: string;
  defaultCountry: string;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  category: ApparelCategory;
  price: number;
  size: ApparelSize;
  color: string;
  image: string;
  quantity: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type OrderStatus = 'processing' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'razorpay' | 'card' | 'cod' | 'bank_transfer';
export type PaymentStatus = 'pending' | 'submitted' | 'paid' | 'verified';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  paymentReceiptUrl: string;
  paymentReceiptName: string;
  trackingNumber: string;
  itemSummaries: string[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  promoCode: string;
  status: OrderStatus;
  createdAtMs: number;
}

export interface CheckoutFormPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  paymentMethod: PaymentMethod;
  paymentReceiptFile?: File | null;
  onUploadProgress?: (percent: number) => void;
}

export interface AdminProductInput {
  id?: string;
  name: string;
  category: ApparelCategory;
  subcategory: ApparelSubcategory;
  collection: string;
  price: number;
  stock: number;
  isActive: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  tag: string;
  material: string;
  fit: string;
  origin: string;
  description: string;
  sizes: ApparelSize[];
  colorName: string;
  colorHex: string;
  imageUrl: string;
}

interface StoreContextValue {
  user: User | null;
  userProfile: UserProfileRecord | null;
  isAdmin: boolean;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (updates: Partial<Omit<UserProfileRecord, 'uid' | 'email' | 'photoURL'>>) => Promise<void>;

  products: Product[];
  productsLoading: boolean;
  productsSource: 'firestore' | 'local';
  refreshProducts: () => Promise<void>;
  seedCatalogToFirestore: () => Promise<number>;
  saveProductToFirestore: (input: AdminProductInput) => Promise<void>;
  deleteProductFromFirestore: (productId: string) => Promise<void>;
  uploadProductImage: (productId: string, file: File, onProgress?: (pct: number) => void) => Promise<string>;

  cartItems: CartItem[];
  wishlistIds: string[];
  orders: OrderRecord[];
  ordersLoading: boolean;
  allOrders: OrderRecord[];
  allOrdersLoading: boolean;
  lastPlacedOrder: OrderRecord | null;

  addToCart: (product: Product, size: ApparelSize, color: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  placeOrder: (form: CheckoutFormPayload) => Promise<OrderRecord>;
  getOrderById: (orderId: string) => Promise<OrderRecord | null>;
  completeRazorpayPayment: (orderId: string, paymentReference: string) => Promise<OrderRecord | null>;
  cancelOrder: (orderId: string) => Promise<void>;
  attachPaymentProof: (
    orderId: string,
    file: File,
    onProgress?: (pct: number) => void
  ) => Promise<void>;
  adminUpdateOrder: (
    orderId: string,
    updates: { status: OrderStatus; paymentStatus: PaymentStatus; trackingNumber: string }
  ) => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshAllOrders: () => Promise<void>;

  promoCode: string;
  promoLabel: string | null;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;

  totalItemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  freeShippingThreshold: number;

  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  toast: string | null;
  showToast: (message: string) => void;
}

const FREE_SHIPPING_THRESHOLD = 250;
const STANDARD_SHIPPING_FEE = 18;
const GUEST_CART_KEY = 'veron_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'veron_guest_wishlist_v1';
const GUEST_ORDERS_KEY = 'veron_guest_orders_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function sanitizeIdSegment(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function makeSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100) || `piece-${Date.now()}`
  );
}

function makeCartItemId(productId: string, size: ApparelSize, color: string): string {
  const cleanProduct = sanitizeIdSegment(productId).slice(0, 48);
  const cleanColor = sanitizeIdSegment(color).slice(0, 32) || 'default';
  return `${cleanProduct}_${size}_${cleanColor}`.slice(0, 128);
}

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function generateOrderNumber(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `VRN-${num}`;
}

function readGuestStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapFirestoreOrder(id: string, data: Record<string, unknown>): OrderRecord {
  const createdTs = data.createdAt as Timestamp | undefined;
  const rawMethod = String(data.paymentMethod || 'card');
  const paymentMethod: PaymentMethod =
    rawMethod === 'razorpay'
      ? 'razorpay'
      : rawMethod === 'cod'
        ? 'cod'
        : rawMethod === 'bank_transfer'
          ? 'bank_transfer'
          : 'card';
  const rawPayStatus = String(data.paymentStatus || 'pending');
  const paymentStatus: PaymentStatus =
    rawPayStatus === 'verified'
      ? 'verified'
      : rawPayStatus === 'paid'
        ? 'paid'
        : rawPayStatus === 'submitted'
          ? 'submitted'
          : 'pending';
  const rawStatus = String(data.status || 'processing');
  const status: OrderStatus =
    rawStatus === 'confirmed' ||
    rawStatus === 'shipped' ||
    rawStatus === 'delivered' ||
    rawStatus === 'cancelled'
      ? rawStatus
      : 'processing';

  return {
    id,
    orderNumber: String(data.orderNumber || ''),
    userId: String(data.userId || ''),
    customerName: String(data.customerName || ''),
    customerEmail: String(data.customerEmail || ''),
    customerPhone: String(data.customerPhone || ''),
    shippingAddress: String(data.shippingAddress || ''),
    shippingCity: String(data.shippingCity || ''),
    shippingPostalCode: String(data.shippingPostalCode || ''),
    shippingCountry: String(data.shippingCountry || ''),
    paymentMethod,
    paymentStatus,
    paymentReference: String(data.paymentReference || ''),
    paymentReceiptUrl: String(data.paymentReceiptUrl || ''),
    paymentReceiptName: String(data.paymentReceiptName || ''),
    trackingNumber: String(data.trackingNumber || ''),
    itemSummaries: Array.isArray(data.itemSummaries) ? data.itemSummaries.map((s) => String(s)) : [],
    itemCount: Number(data.itemCount || 0),
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    shippingFee: Number(data.shippingFee || 0),
    total: Number(data.total || 0),
    promoCode: String(data.promoCode || ''),
    status,
    createdAtMs: createdTs && typeof createdTs.toMillis === 'function' ? createdTs.toMillis() : Date.now(),
  };
}

function mapFirestoreProduct(id: string, data: Record<string, unknown>): Product {
  const colorNames = Array.isArray(data.colorNames) ? data.colorNames.map(String) : ['Obsidian'];
  const colorHexes = Array.isArray(data.colorHexes) ? data.colorHexes.map(String) : ['#141414'];
  const imageUrls = Array.isArray(data.imageUrls) ? data.imageUrls.map(String) : [];
  const fallbackMatch = DEFAULT_PRODUCTS.find((p) => p.id === id);

  return {
    id,
    slug: String(data.slug || makeSlug(String(data.name || id))),
    name: String(data.name || 'Untitled Garment'),
    category: data.category === 'men' ? 'men' : 'women',
    subcategory: (data.subcategory as ApparelSubcategory) || 'Outerwear',
    collection: String(data.collection || 'Autumn / Winter 2026'),
    price: Number(data.price || 0),
    isNewArrival: Boolean(data.isNewArrival),
    isFeatured: Boolean(data.isFeatured),
    isTrending: Boolean(data.isTrending),
    tag: data.tag ? String(data.tag) : undefined,
    material: String(data.material || '100% Virgin Wool'),
    fit: String(data.fit || 'Relaxed Fit'),
    origin: String(data.origin || 'Tailored in Europe'),
    description: String(data.description || ''),
    details: Array.isArray(data.details) ? data.details.map(String) : ['Tailored atelier finish'],
    care: Array.isArray(data.care) ? data.care.map(String) : ['Dry clean only'],
    sizes: Array.isArray(data.sizes) ? (data.sizes as ApparelSize[]) : ['S', 'M', 'L'],
    colors: colorNames.map((name, idx) => ({
      name,
      hex: colorHexes[idx] || '#141414',
    })),
    images:
      imageUrls.length > 0
        ? imageUrls.map((src, idx) => ({
            src,
            alt: `${String(data.name || 'Garment')} lookbook view ${idx + 1}`,
            position: fallbackMatch?.images[idx]?.position || 'object-top',
          }))
        : fallbackMatch?.images || [],
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsSource, setProductsSource] = useState<'firestore' | 'local'>('local');

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readGuestStorage<CartItem[]>(GUEST_CART_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readGuestStorage<string[]>(GUEST_WISHLIST_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [allOrders, setAllOrders] = useState<OrderRecord[]>([]);
  const [allOrdersLoading, setAllOrdersLoading] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<OrderRecord | null>(null);

  const [promoCode, setPromoCode] = useState('');
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist guest bag/wishlist in localStorage when unauthenticated
  useEffect(() => {
    if (authReady && !user) {
      try {
        window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
      } catch {
        // Ignore storage errors
      }
    }
  }, [authReady, user, cartItems]);

  useEffect(() => {
    if (authReady && !user) {
      try {
        window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistIds));
      } catch {
        // Ignore storage errors
      }
    }
  }, [authReady, user, wishlistIds]);

  // Load live catalog from Firestore `/products` (bounded read, fallback to curated catalog if empty)
  const refreshProducts = useCallback(async (): Promise<void> => {
    setProductsLoading(true);
    try {
      const q = query(collection(db, 'products'), where('isActive', '==', true), limit(50));
      const snap = await getDocs(q);
      if (snap.docs.length > 0) {
        const loaded = snap.docs.map((d) =>
          mapFirestoreProduct(d.id, d.data() as Record<string, unknown>)
        );
        setProducts(loaded);
        setProductsSource('firestore');
      } else {
        setProducts(DEFAULT_PRODUCTS);
        setProductsSource('local');
      }
    } catch (error) {
      // Keep storefront resilient if rules haven't propagated yet, while logging structured info
      console.warn('Products Firestore load fallback to curated catalog:', error);
      setProducts(DEFAULT_PRODUCTS);
      setProductsSource('local');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  const ensureUserProfile = useCallback(async (firebaseUser: User): Promise<void> => {
    const profilePath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);
    const displayName = clampString(firebaseUser.displayName || 'VÉRON Client', 100) || 'VÉRON Client';
    const email = clampString(firebaseUser.email || 'client@veron.example', 160);
    const photoURL = clampString(firebaseUser.photoURL || '', 500);

    try {
      const existingSnap = await getDoc(userRef);
      if (!existingSnap.exists()) {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          displayName,
          email,
          photoURL,
          phone: '',
          defaultAddress: '',
          defaultCity: '',
          defaultPostalCode: '',
          defaultCountry: 'United States',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setUserProfile({
          uid: firebaseUser.uid,
          displayName,
          email,
          photoURL,
          phone: '',
          defaultAddress: '',
          defaultCity: '',
          defaultPostalCode: '',
          defaultCountry: 'United States',
        });
      } else {
        const data = existingSnap.data();
        const profile: UserProfileRecord = {
          uid: firebaseUser.uid,
          displayName: String(data.displayName || displayName),
          email: String(data.email || email),
          photoURL: String(data.photoURL || photoURL),
          phone: String(data.phone || ''),
          defaultAddress: String(data.defaultAddress || ''),
          defaultCity: String(data.defaultCity || ''),
          defaultPostalCode: String(data.defaultPostalCode || ''),
          defaultCountry: String(data.defaultCountry || 'United States'),
        };
        setUserProfile(profile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }, []);

  const updateUserProfile = useCallback(
    async (updates: Partial<Omit<UserProfileRecord, 'uid' | 'email' | 'photoURL'>>) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !userProfile) return;
      const profilePath = `users/${uid}`;
      const next: UserProfileRecord = {
        ...userProfile,
        displayName: clampString(updates.displayName ?? userProfile.displayName, 100) || userProfile.displayName,
        phone: clampString(updates.phone ?? userProfile.phone, 32),
        defaultAddress: clampString(updates.defaultAddress ?? userProfile.defaultAddress, 200),
        defaultCity: clampString(updates.defaultCity ?? userProfile.defaultCity, 80),
        defaultPostalCode: clampString(updates.defaultPostalCode ?? userProfile.defaultPostalCode, 24),
        defaultCountry: clampString(updates.defaultCountry ?? userProfile.defaultCountry, 80) || 'United States',
      };

      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: next.displayName,
          phone: next.phone,
          defaultAddress: next.defaultAddress,
          defaultCity: next.defaultCity,
          defaultPostalCode: next.defaultPostalCode,
          defaultCountry: next.defaultCountry,
          updatedAt: serverTimestamp(),
        });
        setUserProfile(next);
        showToast('Profile details saved');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [userProfile, showToast]
  );

  const mergeGuestDataIntoFirestore = useCallback(async (uid: string): Promise<void> => {
    const guestCart = readGuestStorage<CartItem[]>(GUEST_CART_KEY, []);
    const guestWishlist = readGuestStorage<string[]>(GUEST_WISHLIST_KEY, []);

    if (guestCart.length > 0) {
      const batch = writeBatch(db);
      for (const item of guestCart.slice(0, 20)) {
        const itemId = makeCartItemId(item.productId, item.size, item.color);
        const ref = doc(db, 'users', uid, 'cartItems', itemId);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          const prevQty = Number(existingSnap.data().quantity || 1);
          const nextQty = Math.min(Math.max(Math.round(prevQty + item.quantity), 1), 20);
          batch.update(ref, {
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            id: itemId,
            userId: uid,
            productId: clampString(item.productId, 64),
            productName: clampString(item.productName, 120),
            category: item.category,
            price: Math.min(Math.max(Number(item.price), 1), 50000),
            size: item.size,
            color: clampString(item.color, 40),
            image: clampString(item.image, 1000),
            quantity: Math.min(Math.max(Math.round(item.quantity), 1), 20),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      try {
        await batch.commit();
        window.localStorage.removeItem(GUEST_CART_KEY);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cartItems`);
      }
    }

    if (guestWishlist.length > 0) {
      const batch = writeBatch(db);
      let hasNewWishlist = false;
      for (const productId of guestWishlist.slice(0, 20)) {
        const cleanId = clampString(productId, 64);
        if (!/^[a-zA-Z0-9_-]+$/.test(cleanId)) continue;
        const ref = doc(db, 'users', uid, 'wishlist', cleanId);
        const existingSnap = await getDoc(ref);
        if (!existingSnap.exists()) {
          batch.set(ref, {
            userId: uid,
            productId: cleanId,
            createdAt: serverTimestamp(),
          });
          hasNewWishlist = true;
        }
      }
      try {
        if (hasNewWishlist) {
          await batch.commit();
        }
        window.localStorage.removeItem(GUEST_WISHLIST_KEY);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/wishlist`);
      }
    }
  }, []);

  const refreshOrders = useCallback(async (): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    const path = 'orders';
    try {
      const q = query(collection(db, path), where('userId', '==', uid), limit(25));
      const snap = await getDocs(q);
      const loaded = snap.docs
        .map((d) => mapFirestoreOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setOrders(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const refreshAllOrders = useCallback(async (): Promise<void> => {
    const current = auth.currentUser;
    if (!current || current.email !== ADMIN_EMAIL || !current.emailVerified) {
      setAllOrders([]);
      return;
    }
    setAllOrdersLoading(true);
    const path = 'orders';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      const loaded = snap.docs
        .map((d) => mapFirestoreOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setAllOrders(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setAllOrdersLoading(false);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        setProfileReady(false);
        try {
          await ensureUserProfile(firebaseUser);
          setProfileReady(true);
          await mergeGuestDataIntoFirestore(firebaseUser.uid);
          await refreshOrders();
          if (firebaseUser.email === ADMIN_EMAIL && firebaseUser.emailVerified) {
            await refreshAllOrders();
          }
        } catch (err) {
          console.error('Failed to initialize user profile:', err);
          setProfileReady(false);
        }
      } else {
        setProfileReady(false);
        setUserProfile(null);
        setOrders([]);
        setAllOrders([]);
        setCartItems(readGuestStorage<CartItem[]>(GUEST_CART_KEY, []));
        setWishlistIds(readGuestStorage<string[]>(GUEST_WISHLIST_KEY, []));
      }
    });
    return unsubscribe;
  }, [ensureUserProfile, mergeGuestDataIntoFirestore, refreshOrders, refreshAllOrders]);

  // Live Firestore cart sync when authenticated & profile exists
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !profileReady) return;
    const path = `users/${uid}/cartItems`;
    const q = query(collection(db, 'users', uid, 'cartItems'), where('userId', '==', uid), limit(30));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CartItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId),
            productId: String(data.productId),
            productName: String(data.productName),
            category: data.category === 'men' ? 'men' : 'women',
            price: Number(data.price),
            size: data.size as ApparelSize,
            color: String(data.color),
            image: String(data.image),
            quantity: Number(data.quantity),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
          };
        });
        setCartItems(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid, profileReady]);

  // Live Firestore wishlist sync when authenticated & profile exists
  useEffect(() => {
    if (!authReady || !uid || !profileReady) return;
    const path = `users/${uid}/wishlist`;
    const q = query(collection(db, 'users', uid, 'wishlist'), where('userId', '==', uid), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setWishlistIds(snapshot.docs.map((d) => d.id));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid, profileReady]);

  // Admin: Seed curated catalog into Firestore `/products` (explicit action, <= 10 docs)
  const seedCatalogToFirestore = useCallback(async (): Promise<number> => {
    if (!isAdmin) throw new Error('Admin privileges required.');
    const batch = writeBatch(db);
    let count = 0;

    for (const item of DEFAULT_PRODUCTS.slice(0, 10)) {
      const ref = doc(db, 'products', item.id);
      const snap = await getDoc(ref);
      const payload = {
        id: item.id,
        slug: item.slug,
        name: clampString(item.name, 120),
        category: item.category,
        subcategory: item.subcategory,
        collection: clampString(item.collection, 80),
        price: item.price,
        stock: 24,
        isActive: true,
        isNewArrival: item.isNewArrival,
        isFeatured: item.isFeatured,
        isTrending: item.isTrending,
        tag: clampString(item.tag || '', 40),
        material: clampString(item.material, 160),
        fit: clampString(item.fit, 100),
        origin: clampString(item.origin, 100),
        description: clampString(item.description, 800),
        sizes: item.sizes,
        colorNames: item.colors.map((c) => clampString(c.name, 40)),
        colorHexes: item.colors.map((c) => clampString(c.hex, 16)),
        imageUrls: item.images.map((img) => clampString(img.src, 1000)),
        details: item.details.map((d) => clampString(d, 200)),
        care: item.care.map((c) => clampString(c, 200)),
      };

      if (snap.exists()) {
        batch.update(ref, {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      count += 1;
    }

    try {
      await batch.commit();
      await refreshProducts();
      showToast(`Synced ${count} products to Firestore`);
      return count;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isAdmin, refreshProducts, showToast]);

  const uploadProductImage = useCallback(
    async (productId: string, file: File, onProgress?: (pct: number) => void): Promise<string> => {
      if (!isAdmin) throw new Error('Admin privileges required to upload product imagery.');
      const cleanId = sanitizeIdSegment(productId) || `prod_${Date.now()}`;
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
      return uploadToFirebaseStorage(file, `products/${cleanId}/${Date.now()}_${safeName}`, onProgress);
    },
    [isAdmin]
  );

  const saveProductToFirestore = useCallback(
    async (input: AdminProductInput): Promise<void> => {
      if (!isAdmin) throw new Error('Admin privileges required.');
      const productId = input.id
        ? sanitizeIdSegment(input.id).slice(0, 64)
        : `vrn-${sanitizeIdSegment(input.name).slice(0, 36)}-${Date.now().toString(36).slice(-4)}`;
      const slug = makeSlug(input.name);
      const ref = doc(db, 'products', productId);
      const path = `products/${productId}`;

      const payload = {
        id: productId,
        slug,
        name: clampString(input.name, 120),
        category: input.category,
        subcategory: input.subcategory,
        collection: clampString(input.collection || 'Autumn / Winter 2026', 80),
        price: Math.min(Math.max(Number(input.price), 1), 50000),
        stock: Math.min(Math.max(Math.round(Number(input.stock)), 0), 10000),
        isActive: Boolean(input.isActive),
        isNewArrival: Boolean(input.isNewArrival),
        isFeatured: Boolean(input.isFeatured),
        isTrending: Boolean(input.isTrending),
        tag: clampString(input.tag, 40),
        material: clampString(input.material || '100% Virgin Wool', 160),
        fit: clampString(input.fit || 'Relaxed Architectural Fit', 100),
        origin: clampString(input.origin || 'Tailored in Porto, Portugal', 100),
        description: clampString(input.description || 'Contemporary atelier piece.', 800),
        sizes: input.sizes.length > 0 ? input.sizes : (['S', 'M', 'L'] as ApparelSize[]),
        colorNames: [clampString(input.colorName || 'Obsidian', 40)],
        colorHexes: [clampString(input.colorHex || '#141414', 16)],
        imageUrls: [clampString(input.imageUrl, 1000)],
        details: ['Atelier small-batch construction', 'Finished interior seams'],
        care: ['Dry clean only', 'Steam lightly to refresh'],
      };

      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
          showToast(`Updated ${payload.name}`);
        } else {
          await setDoc(ref, {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          showToast(`Published ${payload.name} to Firestore`);
        }
        await refreshProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshProducts, showToast]
  );

  const deleteProductFromFirestore = useCallback(
    async (productId: string): Promise<void> => {
      if (!isAdmin) throw new Error('Admin privileges required.');
      const path = `products/${productId}`;
      try {
        await deleteDoc(doc(db, 'products', productId));
        await refreshProducts();
        showToast('Removed product from Firestore catalog');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, refreshProducts, showToast]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setIsAuthModalOpen(false);
      showToast('Signed in with Google');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in could not be completed. Please allow popups and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      showToast('Signed out');
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const addToCart = useCallback(
    async (product: Product, size: ApparelSize, color: string, quantity = 1) => {
      const itemId = makeCartItemId(product.id, size, color);
      const qtyToAdd = Math.min(Math.max(Math.round(quantity), 1), 20);
      const existing = cartItems.find((i) => i.id === itemId);
      const nextQty = Math.min((existing?.quantity || 0) + qtyToAdd, 20);

      if (uid && profileReady) {
        const path = `users/${uid}/cartItems/${itemId}`;
        const ref = doc(db, 'users', uid, 'cartItems', itemId);
        try {
          if (existing) {
            await updateDoc(ref, {
              quantity: nextQty,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              id: itemId,
              userId: uid,
              productId: clampString(product.id, 64),
              productName: clampString(product.name, 120),
              category: product.category,
              price: product.price,
              size,
              color: clampString(color, 40),
              image: clampString(product.images[0]?.src || '', 1000),
              quantity: nextQty,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, existing ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        setCartItems((prev) => {
          const idx = prev.findIndex((i) => i.id === itemId);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], quantity: nextQty };
            return copy;
          }
          return [
            ...prev,
            {
              id: itemId,
              userId: 'guest',
              productId: product.id,
              productName: product.name,
              category: product.category,
              price: product.price,
              size,
              color,
              image: product.images[0]?.src || '',
              quantity: nextQty,
            },
          ];
        });
      }

      setIsCartDrawerOpen(true);
      showToast(`Added ${product.name} (${size}) to bag`);
    },
    [cartItems, uid, profileReady, showToast]
  );

  const updateCartQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      if (quantity <= 0) {
        if (uid && profileReady) {
          const path = `users/${uid}/cartItems/${cartItemId}`;
          try {
            await deleteDoc(doc(db, 'users', uid, 'cartItems', cartItemId));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, path);
          }
        } else {
          setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
        }
        return;
      }

      const clamped = Math.min(Math.max(Math.round(quantity), 1), 20);
      if (uid && profileReady) {
        const path = `users/${uid}/cartItems/${cartItemId}`;
        try {
          await updateDoc(doc(db, 'users', uid, 'cartItems', cartItemId), {
            quantity: clamped,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setCartItems((prev) =>
          prev.map((item) => (item.id === cartItemId ? { ...item, quantity: clamped } : item))
        );
      }
    },
    [uid, profileReady]
  );

  const removeFromCart = useCallback(
    async (cartItemId: string) => {
      if (uid && profileReady) {
        const path = `users/${uid}/cartItems/${cartItemId}`;
        try {
          await deleteDoc(doc(db, 'users', uid, 'cartItems', cartItemId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
      }
      showToast('Removed from bag');
    },
    [uid, profileReady, showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const cleanId = clampString(productId, 64);
      const isSaved = wishlistIds.includes(cleanId);

      if (uid && profileReady) {
        const path = `users/${uid}/wishlist/${cleanId}`;
        const ref = doc(db, 'users', uid, 'wishlist', cleanId);
        try {
          if (isSaved) {
            await deleteDoc(ref);
            showToast('Removed from saved pieces');
          } else {
            await setDoc(ref, {
              userId: uid,
              productId: cleanId,
              createdAt: serverTimestamp(),
            });
            showToast('Saved to wishlist');
          }
        } catch (error) {
          handleFirestoreError(error, isSaved ? OperationType.DELETE : OperationType.CREATE, path);
        }
      } else {
        setWishlistIds((prev) => {
          if (prev.includes(cleanId)) {
            showToast('Removed from saved pieces');
            return prev.filter((id) => id !== cleanId);
          }
          showToast('Saved to wishlist');
          return [...prev, cleanId];
        });
      }
    },
    [wishlistIds, uid, profileReady, showToast]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const activePromo = promoCode ? PROMO_CODES[promoCode] : undefined;
  const discountAmount = useMemo(
    () => (activePromo ? Math.round(subtotal * activePromo.discountRate) : 0),
    [subtotal, activePromo]
  );

  const shippingFee = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return subtotal - discountAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartItems.length, subtotal, discountAmount]);

  const total = Math.max(subtotal - discountAmount + shippingFee, 0);

  const applyPromoCode = useCallback((rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (PROMO_CODES[normalized]) {
      setPromoCode(normalized);
      return { ok: true, message: `${PROMO_CODES[normalized].label} applied.` };
    }
    return { ok: false, message: 'Code not recognized. Try VERON15 or WINTER10.' };
  }, []);

  const clearPromoCode = useCallback(() => {
    setPromoCode('');
  }, []);

  const placeOrder = useCallback(
    async (form: CheckoutFormPayload): Promise<OrderRecord> => {
      if (cartItems.length === 0) {
        throw new Error('Your shopping bag is empty.');
      }

      const orderNumber = generateOrderNumber();
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      let paymentReceiptUrl = '';
      let paymentReceiptName = '';
      let paymentStatus: PaymentStatus = form.paymentMethod === 'card' ? 'submitted' : 'pending';

      if (form.paymentReceiptFile) {
        if (!uid || !profileReady) {
          throw new Error('Please sign in with Google before uploading a payment receipt.');
        }
        const safeName = form.paymentReceiptFile.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
        paymentReceiptUrl = await uploadToFirebaseStorage(
          form.paymentReceiptFile,
          `payment-proofs/${uid}/${orderId}/${Date.now()}_${safeName}`,
          form.onUploadProgress
        );
        paymentReceiptName = clampString(form.paymentReceiptFile.name, 160);
        paymentStatus = 'submitted';
      }

      const itemSummaries = cartItems.slice(0, 20).map((item) =>
        clampString(
          `${item.productName} · ${item.size} · ${item.color} × ${item.quantity} — $${item.price * item.quantity}`,
          200
        )
      );
      const itemCount = Math.min(
        Math.max(
          cartItems.reduce((acc, i) => acc + i.quantity, 0),
          1
        ),
        100
      );

      const cleanPayload = {
        orderNumber,
        userId: uid || 'guest',
        customerName: clampString(form.customerName, 100),
        customerEmail: clampString(form.customerEmail, 160),
        customerPhone: clampString(form.customerPhone, 32),
        shippingAddress: clampString(form.shippingAddress, 200),
        shippingCity: clampString(form.shippingCity, 80),
        shippingPostalCode: clampString(form.shippingPostalCode, 24),
        shippingCountry: clampString(form.shippingCountry, 80),
        paymentMethod: form.paymentMethod,
        paymentStatus,
        paymentReference: '',
        paymentReceiptUrl: clampString(paymentReceiptUrl, 1000),
        paymentReceiptName,
        trackingNumber: '',
        itemSummaries,
        itemCount,
        subtotal,
        discount: discountAmount,
        shippingFee,
        total,
        promoCode: clampString(promoCode, 32),
        status: 'processing' as OrderStatus,
      };

      if (uid && profileReady) {
        const orderPath = `orders/${orderId}`;
        try {
          await setDoc(doc(db, 'orders', orderId), {
            ...cleanPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, orderPath);
        }

        const batch = writeBatch(db);
        for (const item of cartItems) {
          batch.delete(doc(db, 'users', uid, 'cartItems', item.id));
        }
        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cartItems`);
        }

        const record: OrderRecord = {
          id: orderId,
          ...cleanPayload,
          createdAtMs: Date.now(),
        };
        setLastPlacedOrder(record);
        setPromoCode('');
        setOrders((prev) => [record, ...prev]);
        if (isAdmin) {
          setAllOrders((prev) => [record, ...prev]);
        }
        return record;
      }

      const guestRecord: OrderRecord = {
        id: orderId,
        ...cleanPayload,
        createdAtMs: Date.now(),
      };
      try {
        const existingGuestOrders = readGuestStorage<OrderRecord[]>(GUEST_ORDERS_KEY, []);
        window.localStorage.setItem(
          GUEST_ORDERS_KEY,
          JSON.stringify([guestRecord, ...existingGuestOrders.slice(0, 9)])
        );
      } catch {
        // Ignore storage write errors
      }
      setCartItems([]);
      window.localStorage.removeItem(GUEST_CART_KEY);
      setPromoCode('');
      setLastPlacedOrder(guestRecord);
      return guestRecord;
    },
    [cartItems, uid, profileReady, subtotal, discountAmount, shippingFee, total, promoCode, isAdmin]
  );

  const getOrderById = useCallback(
    async (orderId: string): Promise<OrderRecord | null> => {
      if (!orderId) return null;
      const inState =
        orders.find((o) => o.id === orderId) ||
        allOrders.find((o) => o.id === orderId) ||
        (lastPlacedOrder?.id === orderId ? lastPlacedOrder : null);
      if (inState) return inState;

      if (uid) {
        const path = `orders/${orderId}`;
        try {
          const snap = await getDoc(doc(db, 'orders', orderId));
          if (snap.exists()) {
            return mapFirestoreOrder(snap.id, snap.data() as Record<string, unknown>);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, path);
        }
      }

      const guestOrders = readGuestStorage<OrderRecord[]>(GUEST_ORDERS_KEY, []);
      return guestOrders.find((o) => o.id === orderId) || null;
    },
    [orders, allOrders, lastPlacedOrder, uid]
  );

  const completeRazorpayPayment = useCallback(
    async (orderId: string, rawPaymentRef: string): Promise<OrderRecord | null> => {
      const cleanRef = rawPaymentRef.replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 80);
      const paymentReference = cleanRef.startsWith('pay_') ? cleanRef : `pay_${cleanRef || Date.now()}`;

      const target = await getOrderById(orderId);
      if (!target) return null;

      if (target.status === 'confirmed' && target.paymentStatus === 'paid') {
        return target;
      }

      const updatedRecord: OrderRecord = {
        ...target,
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentReference,
      };

      if (uid && target.userId === uid) {
        const path = `orders/${orderId}`;
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'confirmed',
            paymentStatus: 'paid',
            paymentReference,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        setOrders((prev) =>
          prev.some((o) => o.id === orderId)
            ? prev.map((o) => (o.id === orderId ? updatedRecord : o))
            : [updatedRecord, ...prev]
        );
        if (isAdmin) {
          setAllOrders((prev) =>
            prev.some((o) => o.id === orderId)
              ? prev.map((o) => (o.id === orderId ? updatedRecord : o))
              : [updatedRecord, ...prev]
          );
        }
      } else {
        try {
          const guestOrders = readGuestStorage<OrderRecord[]>(GUEST_ORDERS_KEY, []);
          const nextGuest = guestOrders.map((o) => (o.id === orderId ? updatedRecord : o));
          window.localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(nextGuest));
        } catch {
          // Ignore storage errors
        }
      }

      setLastPlacedOrder(updatedRecord);
      showToast(`Payment received — Order ${updatedRecord.orderNumber} confirmed`);
      return updatedRecord;
    },
    [getOrderById, uid, isAdmin, showToast]
  );

  const attachPaymentProof = useCallback(
    async (orderId: string, file: File, onProgress?: (pct: number) => void) => {
      if (!uid || !profileReady) {
        throw new Error('Sign in with Google to upload payment receipts.');
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
      const url = await uploadToFirebaseStorage(
        file,
        `payment-proofs/${uid}/${orderId}/${Date.now()}_${safeName}`,
        onProgress
      );
      const receiptName = clampString(file.name, 160);
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          paymentReceiptUrl: clampString(url, 1000),
          paymentReceiptName: receiptName,
          paymentStatus: 'submitted',
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, paymentReceiptUrl: url, paymentReceiptName: receiptName, paymentStatus: 'submitted' }
              : o
          )
        );
        if (isAdmin) {
          setAllOrders((prev) =>
            prev.map((o) =>
              o.id === orderId
                ? { ...o, paymentReceiptUrl: url, paymentReceiptName: receiptName, paymentStatus: 'submitted' }
                : o
            )
          );
        }
        showToast('Payment receipt uploaded');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [uid, profileReady, isAdmin, showToast]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      if (!uid || !profileReady) return;
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) =>
          prev.map((order) => (order.id === orderId ? { ...order, status: 'cancelled' } : order))
        );
        if (isAdmin) {
          setAllOrders((prev) =>
            prev.map((order) => (order.id === orderId ? { ...order, status: 'cancelled' } : order))
          );
        }
        showToast('Order cancelled');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [uid, profileReady, isAdmin, showToast]
  );

  const adminUpdateOrder = useCallback(
    async (
      orderId: string,
      updates: { status: OrderStatus; paymentStatus: PaymentStatus; trackingNumber: string }
    ) => {
      if (!isAdmin) throw new Error('Admin privileges required.');
      const path = `orders/${orderId}`;
      const cleanTracking = clampString(updates.trackingNumber, 64);
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: updates.status,
          paymentStatus: updates.paymentStatus,
          trackingNumber: cleanTracking,
          updatedAt: serverTimestamp(),
        });
        const patch = (o: OrderRecord) =>
          o.id === orderId
            ? {
                ...o,
                status: updates.status,
                paymentStatus: updates.paymentStatus,
                trackingNumber: cleanTracking,
              }
            : o;
        setAllOrders((prev) => prev.map(patch));
        setOrders((prev) => prev.map(patch));
        showToast('Order status updated');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, showToast]
  );

  const value: StoreContextValue = {
    user,
    userProfile,
    isAdmin,
    authReady,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    updateUserProfile,
    products,
    productsLoading,
    productsSource,
    refreshProducts,
    seedCatalogToFirestore,
    saveProductToFirestore,
    deleteProductFromFirestore,
    uploadProductImage,
    cartItems,
    wishlistIds,
    orders,
    ordersLoading,
    allOrders,
    allOrdersLoading,
    lastPlacedOrder,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    placeOrder,
    getOrderById,
    completeRazorpayPayment,
    cancelOrder,
    attachPaymentProof,
    adminUpdateOrder,
    refreshOrders,
    refreshAllOrders,
    promoCode,
    promoLabel: activePromo ? activePromo.label : null,
    applyPromoCode,
    clearPromoCode,
    totalItemCount,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    isCartDrawerOpen,
    openCartDrawer: () => setIsCartDrawerOpen(true),
    closeCartDrawer: () => setIsCartDrawerOpen(false),
    isAuthModalOpen,
    openAuthModal: () => {
      setAuthError(null);
      setIsAuthModalOpen(true);
    },
    closeAuthModal: () => setIsAuthModalOpen(false),
    isSearchOpen,
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
