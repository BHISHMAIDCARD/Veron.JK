import React, { useState } from 'react';
import { Database, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import {
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  useStore,
} from '../context/StoreContext';
import {
  ApparelCategory,
  ApparelSize,
  ApparelSubcategory,
  formatPrice,
  IMAGES,
} from '../data/products';
import { ResilientImage } from './ResilientImage';

const ALL_SIZES: ApparelSize[] = ['XS', 'S', 'M', 'L', 'XL'];
const SUBCATEGORIES: ApparelSubcategory[] = ['Outerwear', 'Tailoring', 'Knitwear', 'Trousers', 'Skirts'];

const OrderManageRow: React.FC<{ order: OrderRecord }> = ({ order }) => {
  const { adminUpdateOrder } = useStore();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateOrder(order.id, { status, paymentStatus, trackingNumber });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border border-[#E5E5E0] p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5C5C56]">
            <span className="font-medium text-[#111111] tabular-nums">{order.orderNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{order.customerName}</span>
            <span aria-hidden="true">·</span>
            <span>{order.customerEmail}</span>
          </div>
          <p className="text-xs text-[#5C5C56]">
            {order.shippingAddress}, {order.shippingCity} {order.shippingPostalCode}, {order.shippingCountry}
          </p>
        </div>

        <div className="text-right">
          <p className="text-base font-medium tabular-nums">{formatPrice(order.total)}</p>
          <p className="text-xs text-[#5C5C56] capitalize">
            {order.paymentMethod === 'razorpay'
              ? 'Razorpay Link'
              : order.paymentMethod.replace('_', ' ')}{' '}
            · {order.paymentStatus}
          </p>
          {order.paymentReference && (
            <p className="text-[11px] text-[#2D5F3F] tabular-nums">{order.paymentReference}</p>
          )}
        </div>
      </div>

      <ul className="text-xs text-[#111111] space-y-1 tabular-nums">
        {order.itemSummaries.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>

      {order.paymentReceiptUrl && (
        <div>
          <a
            href={order.paymentReceiptUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#2D5F3F] underline underline-offset-4"
          >
            <span>Inspect uploaded payment proof ({order.paymentReceiptName || 'Receipt'})</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </a>
        </div>
      )}

      <div className="pt-4 border-t border-[#E5E5E0] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] tracking-[0.08em] text-[#5C5C56] mb-1">
            FULFILLMENT STATUS
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
          >
            <option value="processing">Processing</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] tracking-[0.08em] text-[#5C5C56] mb-1">
            PAYMENT STATUS
          </label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
            className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
          >
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="paid">Paid</option>
            <option value="verified">Verified</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] tracking-[0.08em] text-[#5C5C56] mb-1">
            TRACKING NUMBER
          </label>
          <input
            type="text"
            maxLength={64}
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="DHL-9201847"
            className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs tabular-nums focus:outline-none focus:border-[#111111]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 px-4 bg-[#111111] text-white text-xs tracking-[0.12em] hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? 'SAVING...' : 'UPDATE ORDER'}
        </button>
      </div>
    </form>
  );
};

export const AdminStudioPanel: React.FC = () => {
  const {
    products,
    productsSource,
    seedCatalogToFirestore,
    saveProductToFirestore,
    deleteProductFromFirestore,
    uploadProductImage,
    allOrders,
    allOrdersLoading,
    refreshAllOrders,
  } = useStore();

  const [section, setSection] = useState<'products' | 'orders'>('products');
  const [seeding, setSeeding] = useState(false);

  // Add Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ApparelCategory>('women');
  const [subcategory, setSubcategory] = useState<ApparelSubcategory>('Outerwear');
  const [price, setPrice] = useState('340');
  const [stock, setStock] = useState('20');
  const [material, setMaterial] = useState('100% Double-Faced Virgin Wool');
  const [description, setDescription] = useState('');
  const [colorName, setColorName] = useState('Obsidian');
  const [colorHex, setColorHex] = useState('#141414');
  const [selectedSizes, setSelectedSizes] = useState<ApparelSize[]>(['S', 'M', 'L']);
  const [imageUrl, setImageUrl] = useState<string>(IMAGES.womenNoirTailoring);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    setFormError(null);
    try {
      await seedCatalogToFirestore();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not sync catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setUploadPct(0);
    setFormError(null);
    try {
      const tempId = name.trim() ? name : `garment_${Date.now()}`;
      const downloadUrl = await uploadProductImage(tempId, file, (pct) => setUploadPct(pct));
      setImageUrl(downloadUrl);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleSize = (size: ApparelSize) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (name.trim().length < 2) {
      setFormError('Enter a garment title (at least 2 characters).');
      return;
    }
    if (selectedSizes.length === 0) {
      setFormError('Select at least one available size.');
      return;
    }
    if (!imageUrl.trim()) {
      setFormError('Upload an image or provide an image URL.');
      return;
    }

    setPublishing(true);
    try {
      await saveProductToFirestore({
        name,
        category,
        subcategory,
        collection: 'Autumn / Winter 2026',
        price: Number(price) || 250,
        stock: Number(stock) || 15,
        isActive: true,
        isNewArrival: true,
        isFeatured: true,
        isTrending: true,
        tag: 'New Season',
        material,
        fit: 'Relaxed Architectural Fit',
        origin: 'Tailored in Porto, Portugal',
        description:
          description.trim() ||
          'Contemporary small-batch atelier piece cut from traceable natural fibers.',
        sizes: selectedSizes,
        colorName,
        colorHex,
        imageUrl,
      });
      setName('');
      setDescription('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save garment.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Admin Sub-Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E5E0]">
        <div className="flex items-center gap-2 p-1 bg-[#ECEBE6] self-start">
          <button
            type="button"
            onClick={() => setSection('products')}
            className={`px-4 py-2 text-xs tracking-[0.08em] cursor-pointer ${
              section === 'products' ? 'bg-white text-[#111111] font-medium' : 'text-[#5C5C56]'
            }`}
          >
            PRODUCT DATABASE ({products.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSection('orders');
              void refreshAllOrders();
            }}
            className={`px-4 py-2 text-xs tracking-[0.08em] cursor-pointer ${
              section === 'orders' ? 'bg-white text-[#111111] font-medium' : 'text-[#5C5C56]'
            }`}
          >
            ORDER MANAGEMENT ({allOrders.length})
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#5C5C56]">
          <span>
            Catalog Source:{' '}
            <strong className="text-[#111111] font-medium">
              {productsSource === 'firestore' ? 'Firestore Live' : 'Local Seed Ready'}
            </strong>
          </span>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-1.5 py-2 px-3.5 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{seeding ? 'SYNCING...' : 'SYNC CATALOG TO FIRESTORE'}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 bg-white border border-[#C74A3B]/50 text-xs text-[#9E2A1C]">
          {formError}
        </div>
      )}

      {section === 'products' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Publish New Garment Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-5 bg-white border border-[#E5E5E0] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium">Publish Garment</h2>
              <Plus className="w-4 h-4 text-[#5C5C56]" strokeWidth={1.5} />
            </div>

            <div>
              <label className="block text-xs text-[#5C5C56] mb-1.5">Garment Name *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Structured Cashmere Wrap Coat"
                className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ApparelCategory)}
                  className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
                >
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Subcategory</label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value as ApparelSubcategory)}
                  className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
                >
                  {SUBCATEGORIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Price (USD)</label>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-sm tabular-nums focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Inventory Stock</label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-sm tabular-nums focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Primary Color Name</label>
                <input
                  type="text"
                  maxLength={40}
                  value={colorName}
                  onChange={(e) => setColorName(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5C5C56] mb-1.5">Color Swatch</label>
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-full h-10 p-1 bg-[#F7F7F5] border border-[#D8D7D0] cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5C5C56] mb-1.5">Available Sizes</label>
              <div className="grid grid-cols-5 gap-1.5">
                {ALL_SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`h-9 text-xs border transition-colors cursor-pointer ${
                      selectedSizes.includes(s)
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#5C5C56] border-[#D8D7D0]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5C5C56] mb-1.5">Material</label>
              <input
                type="text"
                maxLength={160}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#5C5C56] mb-1.5">Description</label>
              <textarea
                rows={3}
                maxLength={800}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe cut, drape, and construction details..."
                className="w-full p-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            {/* Firebase Storage Product Image Upload */}
            <div className="space-y-2.5 pt-2 border-t border-[#E5E5E0]">
              <label className="block text-xs text-[#5C5C56]">
                Product Photography (Firebase Storage Upload or URL)
              </label>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="admin-product-image-upload"
                  className="inline-flex items-center gap-2 py-2 px-3.5 border border-[#111111] text-xs tracking-[0.08em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{uploadingImage ? `UPLOADING ${uploadPct}%` : 'UPLOAD TO STORAGE'}</span>
                </label>
                <input
                  id="admin-product-image-upload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => void handleImageFileChange(e)}
                />
              </div>
              <input
                type="text"
                maxLength={1000}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /src/assets/images/..."
                className="w-full h-9 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              disabled={publishing || uploadingImage}
              className="w-full py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {publishing ? 'PUBLISHING...' : 'SAVE TO FIRESTORE CATALOG'}
            </button>
          </form>

          {/* Existing Products List */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-editorial text-2xl font-medium">
              Active Catalog ({products.length})
            </h2>
            <div className="divide-y divide-[#E5E5E0] bg-white border border-[#E5E5E0]">
              {products.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-16 bg-[#ECEAE4] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.images[0]?.src || ''}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111111] truncate">{item.name}</p>
                      <p className="text-xs text-[#5C5C56] capitalize">
                        {item.category} · {item.subcategory} · {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>

                  {productsSource === 'firestore' && (
                    <button
                      type="button"
                      onClick={() => void deleteProductFromFirestore(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="h-9 px-3 border border-[#E5E5E0] text-xs text-[#5C5C56] hover:border-[#9E2A1C] hover:text-[#9E2A1C] inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : allOrdersLoading ? (
        <p className="py-12 text-sm text-[#5C5C56]">Loading all studio orders...</p>
      ) : allOrders.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E5E5E0] p-8 space-y-3">
          <p className="font-editorial text-2xl">No customer orders yet</p>
          <p className="text-xs text-[#5C5C56]">
            Orders placed at checkout will appear here for fulfillment status updates and tracking entry.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {allOrders.map((order) => (
            <OrderManageRow key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};
