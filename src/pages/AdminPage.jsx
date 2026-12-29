// src/pages/AdminPage.jsx
// Carats by Grace — Clean Showroom CMS & Full Product Upload Panel

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  CATEGORIES,
  COLLECTIONS,
  INITIAL_PRODUCTS,
  getAllProductsForAdmin,
  getStoredSettings,
  saveProducts,
  saveSettings,
} from '../data/products';
import styles from './AdminPage.module.css';

const OCCASION_OPTIONS = ['Everyday', 'Gifting', 'Bridal', 'Festive', 'Anniversary'];
const SUGGESTED_TAGS = [
  'Solitaire',
  'Halo',
  'Pavé',
  'Bespoke',
  'Minimalist',
  'Statement',
  'Cocktail',
  'Tennis',
  'Stackable',
  'Drop',
  'Studs',
  'Choker',
  'Heirloom',
];

const CATEGORY_OPTIONS = [
  ...CATEGORIES.map((c) => ({ value: c.slug, label: c.name })),
];

const COLLECTION_OPTIONS = [
  { value: 'signature-creations', label: 'Signature Creations' },
  { value: 'the-exclusive-collection', label: 'The Exclusive Collection' },
  ...COLLECTIONS.map((c) => ({ value: c.slug, label: c.name })),
].filter((item, index, arr) => arr.findIndex((x) => x.value === item.value) === index);

const KARAT_OPTIONS = ['14K', '9K', '18K', '22K', 'Platinum'];
const METAL_COLOR_OPTIONS = ['Yellow Gold', 'Rose Gold', 'White Gold', 'Platinum'];
const SHAPE_OPTIONS = [
  'Round Brilliant',
  'Oval Cut',
  'Marquise Cut',
  'Pear Cut',
  'Princess Cut',
  'Emerald Cut',
  'Cushion Cut',
  'Radiant Cut',
  'Asscher Cut',
];
const CLARITY_OPTIONS = ['VVS', 'VVS1', 'VVS2', 'VS1', 'VS2', 'IF', 'FL'];
const COLOUR_OPTIONS = ['EF', 'D-F', 'E-F', 'D', 'E', 'F', 'G'];

function isSafeImageUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getPasswordChecks(pw) {
  return [
    { label: 'At least 14 characters', ok: pw.length >= 14 },
    { label: 'Uppercase letter (A–Z)', ok: /[A-Z]/.test(pw) },
    { label: 'Lowercase letter (a–z)', ok: /[a-z]/.test(pw) },
    { label: 'Number (0–9)', ok: /[0-9]/.test(pw) },
    { label: 'Special character (!@#$...)', ok: /[^A-Za-z0-9]/.test(pw) },
  ];
}

function slugify(text) {
  return (text || '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function createEmptyProduct() {
  return {
    id: '',
    name: '',
    slug: '',
    category: 'rings',
    collection: 'signature-creations',
    itemNo: '',
    designNo: '',
    packingList: 'Atelier Release 2026',
    status: 'available',
    hidden: false,
    karat: '14K',
    metalColor: 'Yellow Gold',
    metal: '14K Yellow Gold',
    grossWeight: '',
    netWeight: '',
    diamondShape: 'Round Brilliant',
    caratWeight: '',
    diamondPcs: '',
    diamondPcsLabel: '',
    diamondDetails: '',
    stoneType: '',
    stonePcs: '',
    stoneWeight: '',
    clarity: 'VVS',
    colour: 'EF',
    cut: 'Super Ideal / Excellent',
    certification: 'IGI Certified · BIS Hallmarked Gold',
    igiCertNo: '',
    huid: '',
    specs: '',
    description: '',
    story: '',
    images: [],
    occ: ['Everyday', 'Gifting'],
    tags: [],
    isOneOfOne: false,
    isExclusiveCollection: false,
    isNewArrival: true,
    isNew: true,
    isStudioNew: false,
    isBestseller: false,
    featured: false,
  };
}

function normalizeProductForForm(product) {
  const base = createEmptyProduct();
  return {
    ...base,
    ...product,
    igiCertNo: product.igiCertNo || '',
    huid: product.huid || '',
    stoneType: product.stoneType || '',
    stonePcs: product.stonePcs || '',
    stoneWeight: product.stoneWeight || '',
    grossWeight: product.grossWeight ?? '',
    netWeight: product.netWeight ?? '',
    diamondPcs: product.diamondPcs ?? '',
    diamondPcsLabel: product.diamondPcsLabel || '',
    diamondDetails: product.diamondDetails || '',
    story: product.story || '',
    images: Array.isArray(product.images) ? [...product.images] : [],
    occ: Array.isArray(product.occ) ? [...product.occ] : ['Everyday', 'Gifting'],
    tags: Array.isArray(product.tags) ? [...product.tags] : [],
  };
}

function buildSpecsLine(item) {
  const parts = [];
  if (item.metal) parts.push(item.metal);
  if (item.caratWeight) parts.push(item.caratWeight);
  if (item.colour) parts.push(item.colour);
  if (item.clarity) parts.push(item.clarity);
  if (item.netWeight) parts.push(`${Number(item.netWeight).toFixed(3)}g Net Wt`);
  if (item.huid) parts.push(`HUID: ${item.huid}`);
  if (item.igiCertNo) parts.push(`IGI Certified: ${item.igiCertNo}`);
  else if (item.certification && item.certification.toLowerCase().includes('igi')) {
    parts.push('IGI Certified');
  }
  return parts.join(' · ');
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const maxSide = 1200;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  useDocumentTitle('Product Upload & Showroom CMS · Carats by Grace');

  // Server-enforced Admin Auth State
  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    expiresAt: null,
    configured: true,
    serverOffline: false,
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Password Rotation State
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwBusy, setPwBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'editor' | 'taxonomy' | 'settings'
  const [productsList, setProductsList] = useState([]);
  const [settings, setSettings] = useState(getStoredSettings());
  const [formData, setFormData] = useState(createEmptyProduct);
  const [autoSlug, setAutoSlug] = useState(true);
  const [autoMetal, setAutoMetal] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [banner, setBanner] = useState(null); // { type: 'success'|'error', text: string }

  const fileInputRef = useRef(null);
  const importInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/session', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Auth check failed');
        const data = await res.json();
        if (!active) return;
        setAuthState({
          loading: false,
          authenticated: Boolean(data.authenticated),
          expiresAt: data.expiresAt || null,
          configured: data.configured !== false,
          serverOffline: false,
        });
        if (data.rateLimit?.blocked) {
          setLockoutSeconds(data.rateLimit.retryAfterSeconds || 0);
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthState({
          loading: false,
          authenticated: false,
          expiresAt: null,
          configured: false,
          serverOffline: true,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined;
    const t = window.setInterval(() => {
      setLockoutSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [lockoutSeconds]);

  useEffect(() => {
    if (authState.authenticated) {
      setProductsList(getAllProductsForAdmin());
      setSettings(getStoredSettings());
    }
  }, [authState.authenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginPassword || loginBusy || lockoutSeconds > 0) return;
    setLoginBusy(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setLockoutSeconds(data.retryAfterSeconds || 900);
        setLoginError(data.error || 'Too many failed attempts. Please wait before retrying.');
        return;
      }
      if (!res.ok) {
        setLoginError(data.error || 'Invalid password.');
        return;
      }
      setLoginPassword('');
      setLockoutSeconds(0);
      setAuthState({
        loading: false,
        authenticated: true,
        expiresAt: data.expiresAt || null,
        configured: true,
        serverOffline: false,
      });
    } catch {
      setLoginError('Unable to reach the security server. Start the Node server (`npm start` or `npm run dev:server`).');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // ignore network error on logout
    }
    setAuthState((prev) => ({ ...prev, authenticated: false, expiresAt: null }));
    setProductsList([]);
    setLoginPassword('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      notify('New password and confirmation do not match.', 'error');
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && data.error === 'Authentication required.') {
        setAuthState((prev) => ({ ...prev, authenticated: false, expiresAt: null }));
        return;
      }
      if (!res.ok) {
        notify(data.error || 'Failed to update admin password.', 'error');
        return;
      }
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setAuthState((prev) => ({ ...prev, expiresAt: data.expiresAt || prev.expiresAt }));
      notify(data.message || 'Admin password updated successfully.');
    } catch {
      notify('Unable to reach security server.', 'error');
    } finally {
      setPwBusy(false);
    }
  };

  const notify = (text, type = 'success') => {
    setBanner({ text, type });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const persistProducts = (updated, successMessage) => {
    const res = saveProducts(updated);
    if (!res.ok) {
      notify(res.error || 'Could not save to browser storage.', 'error');
      return false;
    }
    setProductsList(updated);
    if (successMessage) notify(successMessage, 'success');
    return true;
  };

  // Stats
  const stats = useMemo(() => {
    const total = productsList.length;
    const available = productsList.filter((p) => p.status !== 'sold' && !p.hidden).length;
    const exclusive = productsList.filter((p) => p.isOneOfOne || p.isExclusiveCollection).length;
    const hidden = productsList.filter((p) => p.hidden).length;
    return { total, available, exclusive, hidden };
  }, [productsList]);

  // All categories & tags across catalog
  const taxonomyStats = useMemo(() => {
    const catCounts = new Map();
    const colCounts = new Map();
    const tagCounts = new Map();
    const occCounts = new Map();

    productsList.forEach((p) => {
      const cat = p.category || 'uncategorized';
      catCounts.set(cat, (catCounts.get(cat) || 0) + 1);

      const col = p.collection || 'signature-creations';
      colCounts.set(col, (colCounts.get(col) || 0) + 1);

      (Array.isArray(p.tags) ? p.tags : []).forEach((t) => {
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
      });

      (Array.isArray(p.occ) ? p.occ : []).forEach((o) => {
        occCounts.set(o, (occCounts.get(o) || 0) + 1);
      });
    });

    return {
      categories: [...catCounts.entries()].sort((a, b) => b[1] - a[1]),
      collections: [...colCounts.entries()].sort((a, b) => b[1] - a[1]),
      tags: [...tagCounts.entries()].sort((a, b) => b[1] - a[1]),
      occasions: [...occCounts.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [productsList]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return productsList.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (collectionFilter !== 'all' && p.collection !== collectionFilter) return false;
      if (statusFilter === 'available' && (p.status === 'sold' || p.hidden)) return false;
      if (statusFilter === 'sold' && p.status !== 'sold') return false;
      if (statusFilter === 'hidden' && !p.hidden) return false;
      if (tagFilter !== 'all') {
        const hasTag = (p.tags || []).includes(tagFilter) || (p.occ || []).includes(tagFilter);
        if (!hasTag) return false;
      }
      if (q) {
        const haystack = [
          p.name,
          p.itemNo,
          p.designNo,
          p.huid,
          p.igiCertNo,
          p.metal,
          p.specs,
          p.diamondShape,
          p.category,
          p.collection,
          ...(p.tags || []),
          ...(p.occ || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [productsList, searchTerm, categoryFilter, collectionFilter, statusFilter, tagFilter]);

  // Editor launchers
  const openNewProductForm = () => {
    setFormData(createEmptyProduct());
    setAutoSlug(true);
    setAutoMetal(true);
    setCustomCategoryMode(false);
    setImageUrlInput('');
    setCustomTagInput('');
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditProductForm = (product) => {
    const normalized = normalizeProductForForm(product);
    const knownCat = CATEGORY_OPTIONS.some((c) => c.value === normalized.category);
    setCustomCategoryMode(!knownCat && Boolean(normalized.category));
    setFormData(normalized);
    setAutoSlug(false);
    setAutoMetal(false);
    setImageUrlInput('');
    setCustomTagInput('');
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const duplicateProduct = (product) => {
    const copy = normalizeProductForForm(product);
    copy.id = '';
    copy.name = `${product.name} (Copy)`;
    copy.slug = slugify(copy.name);
    copy.itemNo = product.itemNo ? `${product.itemNo}-COPY` : '';
    setFormData(copy);
    setAutoSlug(true);
    setAutoMetal(false);
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Field update helpers
  const updateField = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'name' && autoSlug) {
        next.slug = slugify(value);
      }
      if ((field === 'karat' || field === 'metalColor') && autoMetal) {
        const k = field === 'karat' ? value : prev.karat;
        const mc = field === 'metalColor' ? value : prev.metalColor;
        next.metal = k === 'Platinum' || mc === 'Platinum' ? '950 Platinum' : `${k} ${mc}`.trim();
      }
      return next;
    });
  };

  const handleImageFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    try {
      const dataUrls = await Promise.all(files.map(compressImageFile));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...dataUrls],
      }));
      notify(`Added ${dataUrls.length} image${dataUrls.length > 1 ? 's' : ''} to gallery.`);
    } catch {
      notify('Could not process one or more selected images.', 'error');
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (!isSafeImageUrl(url)) {
      notify('Invalid image URL. Use an https:// URL, /assets/... path, or valid image file.', 'error');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, url],
    }));
    setImageUrlInput('');
  };

  const moveImage = (index, direction) => {
    setFormData((prev) => {
      const imgs = [...prev.images];
      const target = index + direction;
      if (target < 0 || target >= imgs.length) return prev;
      [imgs[index], imgs[target]] = [imgs[target], imgs[index]];
      return { ...prev, images: imgs };
    });
  };

  const makePrimaryImage = (index) => {
    if (index === 0) return;
    setFormData((prev) => {
      const imgs = [...prev.images];
      const [chosen] = imgs.splice(index, 1);
      return { ...prev, images: [chosen, ...imgs] };
    });
  };

  const removeImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const toggleOccasion = (occLabel) => {
    setFormData((prev) => {
      const current = prev.occ || [];
      const exists = current.includes(occLabel);
      return {
        ...prev,
        occ: exists ? current.filter((x) => x !== occLabel) : [...current, occLabel],
      };
    });
  };

  const addCustomTag = (tagValue) => {
    const clean = (tagValue ?? customTagInput).trim();
    if (!clean) return;
    setFormData((prev) => {
      const existing = prev.tags || [];
      if (existing.some((t) => t.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, tags: [...existing, clean] };
    });
    if (tagValue === undefined) setCustomTagInput('');
  };

  const removeCustomTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tagToRemove),
    }));
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      notify('Please enter a Design Title before saving.', 'error');
      return;
    }

    const cleanSlug = (formData.slug || slugify(formData.name)).trim();
    const isEditingExisting = Boolean(formData.id);
    const id = formData.id || `cg-${Date.now()}`;

    const cleanImages =
      formData.images.length > 0
        ? formData.images
        : [`/assets/categories/cat_${formData.category === 'engagement-rings' ? 'rings' : formData.category || 'rings'}.webp`];

    const record = {
      ...formData,
      id,
      slug: cleanSlug || id,
      name: formData.name.trim(),
      category: (formData.category || 'rings').trim().toLowerCase(),
      collection: formData.collection || 'signature-creations',
      igiCertNo: formData.igiCertNo.trim() || null,
      huid: formData.huid.trim() || null,
      stoneType: formData.stoneType.trim() || null,
      grossWeight: formData.grossWeight === '' ? 0 : Number(formData.grossWeight),
      netWeight: formData.netWeight === '' ? 0 : Number(formData.netWeight),
      diamondPcs: formData.diamondPcs === '' ? 0 : Number(formData.diamondPcs),
      stonePcs: formData.stonePcs === '' ? 0 : Number(formData.stonePcs),
      stoneWeight: formData.stoneWeight === '' ? 0 : Number(formData.stoneWeight),
      specs: formData.specs.trim() || buildSpecsLine(formData),
      images: cleanImages,
    };

    const updated = isEditingExisting
      ? productsList.map((p) => (p.id === id ? record : p))
      : [record, ...productsList];

    if (
      persistProducts(
        updated,
        isEditingExisting ? `Updated "${record.name}".` : `Uploaded "${record.name}" to the live catalogue.`
      )
    ) {
      setActiveTab('products');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Quick table actions
  const toggleStatus = (id) => {
    const updated = productsList.map((p) =>
      p.id === id ? { ...p, status: p.status === 'sold' ? 'available' : 'sold' } : p
    );
    persistProducts(updated, 'Availability status updated.');
  };

  const toggleOneOfOne = (id) => {
    const updated = productsList.map((p) =>
      p.id === id ? { ...p, isOneOfOne: !p.isOneOfOne } : p
    );
    persistProducts(updated, '1-of-1 exclusivity updated.');
  };

  const toggleHidden = (id) => {
    const updated = productsList.map((p) =>
      p.id === id ? { ...p, hidden: !p.hidden } : p
    );
    persistProducts(updated, 'Storefront visibility updated.');
  };

  const handleDelete = (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalogue?`)) return;
    const updated = productsList.filter((p) => p.id !== product.id);
    persistProducts(updated, `Removed "${product.name}".`);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    saveSettings(settings);
    notify('Showroom & contact settings saved.');
  };

  const handleResetCatalogue = () => {
    if (!window.confirm('Reset all catalogue items back to the built-in defaults? Any local uploads not exported will be lost.')) {
      return;
    }
    persistProducts(INITIAL_PRODUCTS, 'Catalogue restored to built-in defaults.');
  };

  const downloadJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(productsList, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `carats-by-grace-catalog-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(parsed)) {
          notify('Invalid JSON file: expected an array of products.', 'error');
          return;
        }
        const sanitized = parsed.map((item) => ({
          ...item,
          images: Array.isArray(item?.images) ? item.images.filter(isSafeImageUrl) : [],
        }));
        persistProducts(sanitized, `Imported ${sanitized.length} products from JSON.`);
      } catch {
        notify('Could not parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const jumpToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const previewSpecs = formData.specs.trim() || buildSpecsLine(formData);
  const previewPrimaryImg = formData.images[0] || '/assets/categories/cat_rings.webp';
  const pwChecks = getPasswordChecks(pwForm.newPassword);

  if (authState.loading) {
    return (
      <main className={styles.page}>
        <div className={styles.authWrap}>
          <div className={styles.authCard} style={{ textAlign: 'center' }}>
            <div className={styles.authIconWrap} style={{ marginInline: 'auto' }}>
              <ShieldCheck size={22} />
            </div>
            <h1 className={styles.authTitle}>Verifying Session</h1>
            <p className={styles.authSub} style={{ marginBottom: 0 }}>
              Checking encrypted showroom admin credentials...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!authState.authenticated) {
    return (
      <main className={styles.page}>
        <div className={styles.authWrap}>
          <section className={styles.authCard} aria-label="Admin authentication">
            <div className={styles.authIconWrap}>
              <Lock size={22} />
            </div>
            <span className={styles.eyebrow}>Protected Showroom CMS</span>
            <h1 className={styles.authTitle}>Admin Sign In</h1>
            <p className={styles.authSub}>
              Enter the showroom administrator password to upload products, manage categories &amp; tags, and update settings.
            </p>

            {authState.serverOffline && (
              <div className={styles.bannerError}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    Security API unreachable. Start the Express server (<code>npm start</code> or <code>npm run dev:server</code>) to authenticate.
                  </span>
                </div>
              </div>
            )}

            {!authState.serverOffline && !authState.configured && (
              <div className={styles.bannerError}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    Admin password is not configured on the server. Set <code>ADMIN_PASSWORD_HASH</code> in <code>.env</code> and restart.
                  </span>
                </div>
              </div>
            )}

            {loginError && (
              <div className={styles.bannerError} role="alert">
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="admin-password-input" className={styles.formLabel}>
                  <span>Administrator Password</span>
                </label>
                <div className={styles.pwInputWrap}>
                  <input
                    id="admin-password-input"
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    className={styles.formInput}
                    placeholder="Enter strong admin password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    disabled={loginBusy || lockoutSeconds > 0}
                  />
                  <button
                    type="button"
                    className={styles.pwToggleBtn}
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={styles.btnPrimary}
                style={{ width: '100%' }}
                disabled={loginBusy || lockoutSeconds > 0 || !loginPassword}
              >
                <KeyRound size={15} />
                {lockoutSeconds > 0
                  ? `Locked (${Math.floor(lockoutSeconds / 60)}m ${lockoutSeconds % 60}s)`
                  : loginBusy
                  ? 'Verifying...'
                  : 'Unlock Admin Panel'}
              </button>
            </form>

            <div className={styles.authMetaBox}>
              <strong style={{ display: 'block', marginBottom: 4 }}>Active Protections</strong>
              <span>
                Server-side scrypt verification, signed HttpOnly SameSite=Strict session cookies, CSRF origin enforcement, and brute-force rate limiting (5 attempts / 15 min).
              </span>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* Top Bar */}
        <header className={styles.topBar}>
          <div>
            <span className={styles.eyebrow}>Showroom CMS · Admin Workspace</span>
            <h1 className={styles.heading}>Carats by Grace Catalogue Manager</h1>
            <div className={styles.subHeading}>
              Upload designs, edit Product Page specifications, organize categories &amp; tags, and manage availability.
            </div>
          </div>

          <div className={styles.topActions}>
            <span className={styles.sessionBadge}>
              <ShieldCheck size={14} /> Session Active
            </span>
            <button type="button" className={styles.btnPrimary} onClick={openNewProductForm}>
              <Plus size={16} /> Upload Product
            </button>
            <button type="button" className={styles.btnOutline} onClick={downloadJson}>
              <Download size={15} /> Export JSON
            </button>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() => importInputRef.current?.click()}
            >
              <Upload size={15} /> Import JSON
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleImportJson}
            />
            <button type="button" className={styles.btnOutline} onClick={handleResetCatalogue}>
              <RotateCcw size={15} /> Reset
            </button>
            <button type="button" className={styles.btnOutline} onClick={handleLogout}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {banner && (
          <div className={banner.type === 'error' ? styles.bannerError : styles.bannerSuccess} role="status">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {banner.type === 'error' ? <X size={18} /> : <Check size={18} />}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <nav className={styles.tabNav} aria-label="Admin sections">
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'products' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <span>Catalogue</span>
            <span className={styles.tabCount}>{productsList.length}</span>
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'editor' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('editor')}
          >
            <Plus size={14} />
            <span>{formData.id ? 'Edit Product' : 'Upload Product'}</span>
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'taxonomy' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('taxonomy')}
          >
            <Tag size={14} />
            <span>Categories &amp; Tags</span>
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'settings' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span>Showroom Settings</span>
          </button>
        </nav>

        {/* ============================================================
            TAB 1: CATALOGUE LIST
            ============================================================ */}
        {activeTab === 'products' && (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Total Designs</div>
                <div className={styles.statValue}>{stats.total}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Live &amp; Available</div>
                <div className={styles.statValue}>{stats.available}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Exclusive / 1-of-1</div>
                <div className={styles.statValue}>{stats.exclusive}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Hidden Drafts</div>
                <div className={styles.statValue}>{stats.hidden}</div>
              </div>
            </div>

            <div className={styles.card}>
              {/* Search & Filters */}
              <div className={styles.filterBar}>
                <div className={styles.searchWrap}>
                  <Search size={16} className={styles.searchIcon} />
                  <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search by name, SKU, design code, HUID, metal, or tag..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select
                  className={styles.formSelect}
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All Categories</option>
                  {taxonomyStats.categories.map(([cat, count]) => (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  ))}
                </select>

                <select
                  className={styles.formSelect}
                  value={collectionFilter}
                  onChange={(e) => setCollectionFilter(e.target.value)}
                  aria-label="Filter by collection"
                >
                  <option value="all">All Collections</option>
                  {taxonomyStats.collections.map(([col, count]) => (
                    <option key={col} value={col}>
                      {col} ({count})
                    </option>
                  ))}
                </select>

                <select
                  className={styles.formSelect}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="available">Available Only</option>
                  <option value="sold">Sold / Archived</option>
                  <option value="hidden">Hidden Only</option>
                </select>

                {(searchTerm ||
                  categoryFilter !== 'all' ||
                  collectionFilter !== 'all' ||
                  statusFilter !== 'all' ||
                  tagFilter !== 'all') && (
                  <button
                    type="button"
                    className={styles.btnSmall}
                    onClick={() => {
                      setSearchTerm('');
                      setCategoryFilter('all');
                      setCollectionFilter('all');
                      setStatusFilter('all');
                      setTagFilter('all');
                    }}
                  >
                    <X size={13} /> Clear
                  </button>
                )}
              </div>

              {tagFilter !== 'all' && (
                <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.78rem', color: '#7A6F70' }}>Filtered by tag:</span>
                  <span className={styles.tagChip}>
                    {tagFilter}
                    <button
                      type="button"
                      className={styles.tagRemoveBtn}
                      onClick={() => setTagFilter('all')}
                      aria-label="Clear tag filter"
                    >
                      <X size={12} />
                    </button>
                  </span>
                </div>
              )}

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>Design, SKU &amp; Tags</th>
                      <th>Category</th>
                      <th>Collection</th>
                      <th>Exclusivity</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
                          <div className={styles.emptyState}>
                            No jewellery designs match the current filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => (
                        <tr key={p.id} style={p.hidden ? { opacity: 0.65 } : undefined}>
                          <td>
                            <img
                              src={p.images?.[0] || '/assets/categories/cat_rings.webp'}
                              alt={p.name}
                              className={styles.thumb}
                              loading="lazy"
                            />
                          </td>
                          <td>
                            <span className={styles.rowTitle}>{p.name}</span>
                            <div className={styles.rowMeta}>
                              {p.itemNo ? `${p.itemNo} · ` : ''}
                              {p.specs || `${p.metal || ''} · ${p.caratWeight || ''}`}
                            </div>
                            {((p.tags && p.tags.length > 0) || (p.occ && p.occ.length > 0) || p.hidden) && (
                              <div className={styles.miniTags}>
                                {p.hidden && (
                                  <span className={styles.miniTag} style={{ background: '#FCEAEA', color: '#9E1F1F' }}>
                                    Hidden
                                  </span>
                                )}
                                {(p.occ || []).slice(0, 3).map((o) => (
                                  <span key={o} className={styles.miniTag}>
                                    {o}
                                  </span>
                                ))}
                                {(p.tags || []).slice(0, 4).map((t) => (
                                  <span key={t} className={styles.miniTag}>
                                    #{t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{p.category}</td>
                          <td>{p.collection}</td>
                          <td>
                            <button
                              type="button"
                              className={styles.btnAction}
                              onClick={() => toggleOneOfOne(p.id)}
                              style={{
                                background: p.isOneOfOne ? 'var(--burgundy, #5D0A24)' : '#FAF6F1',
                                color: p.isOneOfOne ? '#FFF' : '#333',
                                fontWeight: 600,
                                fontSize: '0.68rem',
                                letterSpacing: '0.08em',
                              }}
                            >
                              {p.isOneOfOne ? 'ONE OF ONE' : 'Standard'}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`${styles.toggleBtn} ${
                                p.status === 'sold' ? styles.toggleSold : styles.toggleAvailable
                              }`}
                              onClick={() => toggleStatus(p.id)}
                            >
                              {p.status === 'sold' ? 'Sold' : 'Available'}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap' }}>
                              <button
                                type="button"
                                className={styles.btnAction}
                                onClick={() => openEditProductForm(p)}
                                title="Edit all details"
                              >
                                <Edit2 size={14} />
                              </button>
                              <Link
                                to={`/products/${p.slug || p.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.btnAction}
                                title="Open Product Page"
                              >
                                <ExternalLink size={14} />
                              </Link>
                              <button
                                type="button"
                                className={styles.btnAction}
                                onClick={() => toggleHidden(p.id)}
                                title={p.hidden ? 'Show on storefront' : 'Hide from storefront'}
                              >
                                {p.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button
                                type="button"
                                className={styles.btnAction}
                                onClick={() => duplicateProduct(p)}
                                title="Duplicate as new design"
                              >
                                <Copy size={14} />
                              </button>
                              <button
                                type="button"
                                className={styles.btnAction}
                                onClick={() => handleDelete(p)}
                                title="Delete design"
                                style={{ color: '#9E1F1F' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ============================================================
            TAB 2: UPLOAD / EDIT PRODUCT (FULL PRODUCT PAGE FIELDS)
            ============================================================ */}
        {activeTab === 'editor' && (
          <form onSubmit={handleSaveProduct}>
            <div className={styles.editorLayout}>
              {/* Left Column: Structured Form Sections */}
              <div>
                {/* Quick Section Jump Bar */}
                <div className={styles.sectionJumpBar} aria-label="Form sections">
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-basic')}>
                    1. Basic &amp; Category
                  </button>
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-media')}>
                    2. Photos
                  </button>
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-tags')}>
                    3. Tags &amp; Badges
                  </button>
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-metal')}>
                    4. Metal &amp; Weights
                  </button>
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-diamond')}>
                    5. Diamonds &amp; Stones
                  </button>
                  <button type="button" className={styles.jumpPill} onClick={() => jumpToSection('sec-desc')}>
                    6. Specs &amp; Description
                  </button>
                </div>

                {/* Section 1: Basic Info & Classification */}
                <section id="sec-basic" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Basic Info &amp; Classification</h2>
                    <span className={styles.formSectionStep}>Step 1 of 6</span>
                  </div>

                  <div className={styles.formGrid2}>
                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>Design Title *</span>
                        <span className={styles.labelHint}>Shown as H1 on Product Page</span>
                      </label>
                      <input
                        type="text"
                        required
                        className={styles.formInput}
                        placeholder="e.g. Aura Wishbone Chevron Solitaire Ring"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>URL Slug</span>
                        <button
                          type="button"
                          className={styles.btnSmall}
                          onClick={() => {
                            setAutoSlug(true);
                            setFormData((prev) => ({ ...prev, slug: slugify(prev.name) }));
                          }}
                        >
                          Auto-generate from title
                        </button>
                      </label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="aura-wishbone-chevron-solitaire-ring"
                        value={formData.slug}
                        onChange={(e) => {
                          setAutoSlug(false);
                          updateField('slug', e.target.value);
                        }}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        <span>Category *</span>
                        <button
                          type="button"
                          className={styles.btnSmall}
                          onClick={() => setCustomCategoryMode((v) => !v)}
                        >
                          {customCategoryMode ? 'Use preset' : 'Custom'}
                        </button>
                      </label>
                      {customCategoryMode ? (
                        <input
                          type="text"
                          className={styles.formInput}
                          placeholder="e.g. bangles"
                          value={formData.category}
                          onChange={(e) => updateField('category', e.target.value)}
                        />
                      ) : (
                        <select
                          className={styles.formSelect}
                          value={formData.category}
                          onChange={(e) => updateField('category', e.target.value)}
                        >
                          {CATEGORY_OPTIONS.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className={styles.formLabel}>Collection</label>
                      <select
                        className={styles.formSelect}
                        value={formData.collection}
                        onChange={(e) => updateField('collection', e.target.value)}
                      >
                        {COLLECTION_OPTIONS.map((col) => (
                          <option key={col.value} value={col.value}>
                            {col.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Item / SKU No</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. CBG-26-R01"
                        value={formData.itemNo}
                        onChange={(e) => updateField('itemNo', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Design Code</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. CBG-WISHBONE-01"
                        value={formData.designNo}
                        onChange={(e) => updateField('designNo', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Release / Packing List Ref</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. Atelier Release 2026"
                        value={formData.packingList}
                        onChange={(e) => updateField('packingList', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Availability Status</label>
                      <select
                        className={styles.formSelect}
                        value={formData.status}
                        onChange={(e) => updateField('status', e.target.value)}
                      >
                        <option value="available">Available for Acquisition</option>
                        <option value="sold">Sold / Retired to Archive</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Section 2: Product Photos & Gallery */}
                <section id="sec-media" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Product Photos &amp; Gallery</h2>
                    <span className={styles.formSectionStep}>Step 2 of 6</span>
                  </div>

                  <div
                    className={`${styles.dropzone} ${dragActive ? styles.dropzoneActive : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      handleImageFiles(e.dataTransfer.files);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                  >
                    <ImagePlus size={28} color="#5D0A24" />
                    <div className={styles.dropzoneTitle}>
                      Click to upload product photos or drag &amp; drop here
                    </div>
                    <div className={styles.dropzoneSub}>
                      Supports multiple angles (JPG, PNG, WebP). Images are optimized automatically for fast preview.
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        handleImageFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </div>

                  <div>
                    <label className={styles.formLabel}>Or add image path / external URL</label>
                    <div className={styles.inputWithBtn}>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                      />
                      <button type="button" className={styles.btnOutline} onClick={handleAddImageUrl}>
                        <Plus size={14} /> Add URL
                      </button>
                    </div>
                  </div>

                  {formData.images.length > 0 && (
                    <div className={styles.mediaGrid}>
                      {formData.images.map((src, idx) => (
                        <div key={`${src.slice(0, 32)}-${idx}`} className={styles.mediaItem}>
                          <div className={styles.mediaThumbWrap}>
                            <img src={src} alt={`Angle ${idx + 1}`} className={styles.mediaThumb} />
                            {idx === 0 && <span className={styles.primaryBadge}>Primary</span>}
                          </div>
                          <div className={styles.mediaControls}>
                            <div style={{ display: 'flex', gap: 3 }}>
                              <button
                                type="button"
                                className={styles.mediaIconBtn}
                                onClick={() => moveImage(idx, -1)}
                                disabled={idx === 0}
                                title="Move left"
                              >
                                <ArrowLeft size={12} />
                              </button>
                              <button
                                type="button"
                                className={styles.mediaIconBtn}
                                onClick={() => moveImage(idx, 1)}
                                disabled={idx === formData.images.length - 1}
                                title="Move right"
                              >
                                <ArrowRight size={12} />
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: 3 }}>
                              {idx !== 0 && (
                                <button
                                  type="button"
                                  className={styles.mediaIconBtn}
                                  onClick={() => makePrimaryImage(idx)}
                                  title="Set as primary photo"
                                >
                                  Cover
                                </button>
                              )}
                              <button
                                type="button"
                                className={styles.mediaIconBtn}
                                onClick={() => removeImage(idx)}
                                title="Remove photo"
                                style={{ color: '#9E1F1F' }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Section 3: Categories, Occasion Tags, Custom Tags & Flags */}
                <section id="sec-tags" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Tags, Occasions &amp; Placement</h2>
                    <span className={styles.formSectionStep}>Step 3 of 6</span>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label className={styles.formLabel}>
                      <span>Occasion Tags</span>
                      <span className={styles.labelHint}>Used for Collection Page occasion filters</span>
                    </label>
                    <div className={styles.pillGroup}>
                      {OCCASION_OPTIONS.map((occLabel) => {
                        const active = (formData.occ || []).includes(occLabel);
                        return (
                          <button
                            key={occLabel}
                            type="button"
                            className={`${styles.choicePill} ${active ? styles.choicePillActive : ''}`}
                            onClick={() => toggleOccasion(occLabel)}
                          >
                            {active && <Check size={13} />}
                            <span>{occLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label className={styles.formLabel}>
                      <span>Custom Search &amp; Style Tags</span>
                      <span className={styles.labelHint}>Press Enter or click Add</span>
                    </label>
                    <div className={styles.inputWithBtn} style={{ marginBottom: 10 }}>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. Solitaire, Halo, Bridal Ring, Minimalist..."
                        value={customTagInput}
                        onChange={(e) => setCustomTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomTag();
                          }
                        }}
                      />
                      <button type="button" className={styles.btnOutline} onClick={() => addCustomTag()}>
                        <Plus size={14} /> Add Tag
                      </button>
                    </div>

                    {(formData.tags || []).length > 0 && (
                      <div className={styles.pillGroup} style={{ marginBottom: 12 }}>
                        {formData.tags.map((tag) => (
                          <span key={tag} className={styles.tagChip}>
                            #{tag}
                            <button
                              type="button"
                              className={styles.tagRemoveBtn}
                              onClick={() => removeCustomTag(tag)}
                              aria-label={`Remove tag ${tag}`}
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ fontSize: '0.72rem', color: '#7A6F70', marginBottom: 6 }}>Quick add tags:</div>
                    <div className={styles.pillGroup}>
                      {SUGGESTED_TAGS.filter((t) => !(formData.tags || []).includes(t)).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className={styles.btnSmall}
                          onClick={() => addCustomTag(tag)}
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={styles.formLabel}>Storefront Placement &amp; Badges</label>
                    <div className={styles.flagGrid}>
                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.isOneOfOne)}
                          onChange={(e) => updateField('isOneOfOne', e.target.checked)}
                        />
                        <span>1-of-1 Exclusive Design</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.isExclusiveCollection)}
                          onChange={(e) => updateField('isExclusiveCollection', e.target.checked)}
                        />
                        <span>Exclusive Collection</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.isNewArrival)}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setFormData((prev) => ({ ...prev, isNewArrival: val, isNew: val }));
                          }}
                        />
                        <span>New Arrival</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.isStudioNew)}
                          onChange={(e) => updateField('isStudioNew', e.target.checked)}
                        />
                        <span>Home Page New Arrivals</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.isBestseller)}
                          onChange={(e) => updateField('isBestseller', e.target.checked)}
                        />
                        <span>Bestseller</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.featured)}
                          onChange={(e) => updateField('featured', e.target.checked)}
                        />
                        <span>Featured</span>
                      </label>

                      <label className={styles.flagLabel}>
                        <input
                          type="checkbox"
                          checked={Boolean(formData.hidden)}
                          onChange={(e) => updateField('hidden', e.target.checked)}
                        />
                        <span>Hide from Storefront</span>
                      </label>
                    </div>
                  </div>
                </section>

                {/* Section 4: Precious Metal & Weights */}
                <section id="sec-metal" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Precious Metal &amp; Weights</h2>
                    <span className={styles.formSectionStep}>Step 4 of 6</span>
                  </div>

                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>Gold Karat</label>
                      <select
                        className={styles.formSelect}
                        value={formData.karat}
                        onChange={(e) => updateField('karat', e.target.value)}
                      >
                        {KARAT_OPTIONS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Metal Colour</label>
                      <select
                        className={styles.formSelect}
                        value={formData.metalColor}
                        onChange={(e) => updateField('metalColor', e.target.value)}
                      >
                        {METAL_COLOR_OPTIONS.map((mc) => (
                          <option key={mc} value={mc}>
                            {mc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        <span>Precious Metal Label</span>
                        <span className={styles.labelHint}>Shown on Product Page</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. 14K Yellow Gold"
                        value={formData.metal}
                        onChange={(e) => {
                          setAutoMetal(false);
                          updateField('metal', e.target.value);
                        }}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Gold Net Weight (g)</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        className={styles.formInput}
                        placeholder="e.g. 1.699"
                        value={formData.netWeight}
                        onChange={(e) => updateField('netWeight', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Gross Weight (g)</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        className={styles.formInput}
                        placeholder="e.g. 1.821"
                        value={formData.grossWeight}
                        onChange={(e) => updateField('grossWeight', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                {/* Section 5: Diamond & Gemstone Specifications */}
                <section id="sec-diamond" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Diamond &amp; Gemstone Specifications</h2>
                    <span className={styles.formSectionStep}>Step 5 of 6</span>
                  </div>

                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>Diamond Shape &amp; Cut</label>
                      <input
                        type="text"
                        list="diamond-shape-options"
                        className={styles.formInput}
                        placeholder="e.g. Round Brilliant"
                        value={formData.diamondShape}
                        onChange={(e) => updateField('diamondShape', e.target.value)}
                      />
                      <datalist id="diamond-shape-options">
                        {SHAPE_OPTIONS.map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Diamond Weight</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. 0.61 ct (0.44 ct + 0.17 ct)"
                        value={formData.caratWeight}
                        onChange={(e) => updateField('caratWeight', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Diamond Pieces (Count)</label>
                      <input
                        type="number"
                        min="0"
                        className={styles.formInput}
                        placeholder="e.g. 28"
                        value={formData.diamondPcs}
                        onChange={(e) => updateField('diamondPcs', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Clarity Grade</label>
                      <input
                        type="text"
                        list="clarity-options"
                        className={styles.formInput}
                        placeholder="e.g. VVS"
                        value={formData.clarity}
                        onChange={(e) => updateField('clarity', e.target.value)}
                      />
                      <datalist id="clarity-options">
                        {CLARITY_OPTIONS.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Colour Grade</label>
                      <input
                        type="text"
                        list="colour-options"
                        className={styles.formInput}
                        placeholder="e.g. EF"
                        value={formData.colour}
                        onChange={(e) => updateField('colour', e.target.value)}
                      />
                      <datalist id="colour-options">
                        {COLOUR_OPTIONS.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Cut Grade</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. Super Ideal / Excellent"
                        value={formData.cut}
                        onChange={(e) => updateField('cut', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>Diamond Pieces Label (Optional Override)</span>
                        <span className={styles.labelHint}>Replaces numeric count on Product Page when set</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. Center Solitaire + Pavé Contour Band"
                        value={formData.diamondPcsLabel}
                        onChange={(e) => updateField('diamondPcsLabel', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>Diamond Breakdown / Setting Details</label>
                      <textarea
                        rows={2}
                        className={styles.formTextarea}
                        placeholder="e.g. Round brilliant solitaire cradled inside a double-bar micro-pavé wishbone silhouette"
                        value={formData.diamondDetails}
                        onChange={(e) => updateField('diamondDetails', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Colour Stone Type (Optional)</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. Emerald / Ruby / Sapphire"
                        value={formData.stoneType}
                        onChange={(e) => updateField('stoneType', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Colour Stone Pieces</label>
                      <input
                        type="number"
                        min="0"
                        className={styles.formInput}
                        placeholder="0"
                        value={formData.stonePcs}
                        onChange={(e) => updateField('stonePcs', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Colour Stone Weight (ct)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className={styles.formInput}
                        placeholder="0.00"
                        value={formData.stoneWeight}
                        onChange={(e) => updateField('stoneWeight', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                {/* Section 6: Certification, Specs & Editorial Descriptions */}
                <section id="sec-desc" className={styles.card}>
                  <div className={styles.formSectionHeader}>
                    <h2 className={styles.formSectionTitle}>Certification, Specs &amp; Descriptions</h2>
                    <span className={styles.formSectionStep}>Step 6 of 6</span>
                  </div>

                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>Certification</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="IGI Certified · BIS Hallmarked Gold"
                        value={formData.certification}
                        onChange={(e) => updateField('certification', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>IGI Certificate No</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. 68J7562726"
                        value={formData.igiCertNo}
                        onChange={(e) => updateField('igiCertNo', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>BIS Hallmark HUID</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="e.g. ZZPDF5"
                        value={formData.huid}
                        onChange={(e) => updateField('huid', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>Full Specifications Summary Line</span>
                        <button
                          type="button"
                          className={styles.btnSmall}
                          onClick={() => updateField('specs', buildSpecsLine(formData))}
                        >
                          <Sparkles size={12} /> Auto-generate
                        </button>
                      </label>
                      <input
                        type="text"
                        className={styles.formInput}
                        placeholder="14K Yellow Gold · 0.61 ct · EF · VVS · IGI Certified"
                        value={formData.specs}
                        onChange={(e) => updateField('specs', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>Editorial Description *</span>
                        <span className={styles.labelHint}>Shown under title &amp; Design Details on Product Page</span>
                      </label>
                      <textarea
                        rows={4}
                        className={styles.formTextarea}
                        placeholder="Describe the piece, diamond setting, gold alloy, and craftsmanship..."
                        value={formData.description}
                        onChange={(e) => updateField('description', e.target.value)}
                      />
                    </div>

                    <div className={styles.fullCol}>
                      <label className={styles.formLabel}>
                        <span>Design Story (Optional)</span>
                        <span className={styles.labelHint}>Additional craftsmanship narrative</span>
                      </label>
                      <textarea
                        rows={3}
                        className={styles.formTextarea}
                        placeholder="Share the inspiration, ergonomics, or styling notes..."
                        value={formData.story}
                        onChange={(e) => updateField('story', e.target.value)}
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Live Product Page Preview + Sticky Save */}
              <aside className={styles.previewSticky} aria-label="Live Product Page Preview">
                <div className={styles.previewCard}>
                  <div className={styles.previewImgBox}>
                    <img src={previewPrimaryImg} alt={formData.name || 'Product preview'} />
                    {formData.isOneOfOne && (
                      <span className={styles.primaryBadge} style={{ top: 10, left: 10 }}>
                        1-of-1 Exclusive
                      </span>
                    )}
                  </div>

                  <div className={styles.previewBody}>
                    <div className={styles.previewEyebrow}>
                      {formData.category || 'rings'} · {formData.collection || 'signature-creations'}
                    </div>
                    <h3 className={styles.previewTitle}>
                      {formData.name || 'Untitled Jewellery Design'}
                    </h3>
                    <p className={styles.previewDesc}>
                      {formData.description ||
                        'Your Product Page description will appear here as you type.'}
                    </p>

                    <div className={styles.previewSpecs}>
                      <div>
                        <span className={styles.previewSpecKey}>Precious Metal</span>
                        <span className={styles.previewSpecVal}>{formData.metal || '14K Gold'}</span>
                      </div>
                      <div>
                        <span className={styles.previewSpecKey}>Diamond Weight</span>
                        <span className={styles.previewSpecVal}>{formData.caratWeight || '—'}</span>
                      </div>
                      <div>
                        <span className={styles.previewSpecKey}>Gold Net Weight</span>
                        <span className={styles.previewSpecVal}>
                          {Number(formData.netWeight) > 0
                            ? `${Number(formData.netWeight).toFixed(3)} g`
                            : 'Crafted to Order'}
                        </span>
                      </div>
                      <div>
                        <span className={styles.previewSpecKey}>Clarity &amp; Colour</span>
                        <span className={styles.previewSpecVal}>
                          {formData.clarity || 'VVS'} · {formData.colour || 'EF'}
                        </span>
                      </div>
                      <div>
                        <span className={styles.previewSpecKey}>Shape &amp; Cut</span>
                        <span className={styles.previewSpecVal}>{formData.diamondShape || 'Round Brilliant'}</span>
                      </div>
                      <div>
                        <span className={styles.previewSpecKey}>Certification</span>
                        <span className={styles.previewSpecVal}>{formData.certification || 'IGI Certified'}</span>
                      </div>
                    </div>

                    {previewSpecs && (
                      <div style={{ marginTop: 12, fontSize: '0.74rem', color: '#7A6F70', lineHeight: 1.45 }}>
                        {previewSpecs}
                      </div>
                    )}

                    {((formData.occ || []).length > 0 || (formData.tags || []).length > 0) && (
                      <div className={styles.miniTags} style={{ marginTop: 12 }}>
                        {(formData.occ || []).map((o) => (
                          <span key={o} className={styles.miniTag}>
                            {o}
                          </span>
                        ))}
                        {(formData.tags || []).map((t) => (
                          <span key={t} className={styles.miniTag}>
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className={styles.previewActions}>
                      <button type="submit" className={styles.btnPrimary}>
                        <Save size={15} />
                        {formData.id ? 'Save Changes' : 'Publish Product'}
                      </button>
                      <button
                        type="button"
                        className={styles.btnOutline}
                        onClick={() => setActiveTab('products')}
                      >
                        Cancel &amp; Return to Catalogue
                      </button>
                      {formData.slug && formData.id && (
                        <Link
                          to={`/products/${formData.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.btnOutline}
                        >
                          <ExternalLink size={14} /> View Live Product Page
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        )}

        {/* ============================================================
            TAB 3: CATEGORIES & TAGS OVERVIEW
            ============================================================ */}
        {activeTab === 'taxonomy' && (
          <div className={styles.overviewGrid}>
            <div className={styles.card}>
              <div className={styles.formSectionHeader}>
                <h2 className={styles.formSectionTitle}>Categories ({taxonomyStats.categories.length})</h2>
                <FolderOpen size={18} color="#8F6D2E" />
              </div>
              <div className={styles.taxonomyList}>
                {taxonomyStats.categories.map(([cat, count]) => (
                  <button
                    key={cat}
                    type="button"
                    className={styles.taxonomyRow}
                    onClick={() => {
                      setCategoryFilter(cat);
                      setActiveTab('products');
                    }}
                  >
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{cat}</span>
                    <span className={styles.tabCount}>{count} designs</span>
                  </button>
                ))}
              </div>

              <div className={styles.formSectionHeader} style={{ marginTop: 28 }}>
                <h2 className={styles.formSectionTitle}>Collections ({taxonomyStats.collections.length})</h2>
              </div>
              <div className={styles.taxonomyList}>
                {taxonomyStats.collections.map(([col, count]) => (
                  <button
                    key={col}
                    type="button"
                    className={styles.taxonomyRow}
                    onClick={() => {
                      setCollectionFilter(col);
                      setActiveTab('products');
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{col}</span>
                    <span className={styles.tabCount}>{count} designs</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.formSectionHeader}>
                <h2 className={styles.formSectionTitle}>Occasion &amp; Custom Tags</h2>
                <Tag size={18} color="#8F6D2E" />
              </div>

              <h3 className={styles.formLabel} style={{ marginBottom: 10 }}>Occasion Tags</h3>
              <div className={styles.pillGroup} style={{ marginBottom: 24 }}>
                {OCCASION_OPTIONS.map((occ) => {
                  const count = taxonomyStats.occasions.find(([name]) => name === occ)?.[1] || 0;
                  return (
                    <button
                      key={occ}
                      type="button"
                      className={styles.choicePill}
                      onClick={() => {
                        setTagFilter(occ);
                        setActiveTab('products');
                      }}
                    >
                      <span>{occ}</span>
                      <span className={styles.tabCount}>{count}</span>
                    </button>
                  );
                })}
              </div>

              <h3 className={styles.formLabel} style={{ marginBottom: 10 }}>
                Custom Product Tags ({taxonomyStats.tags.length})
              </h3>
              {taxonomyStats.tags.length === 0 ? (
                <p style={{ fontSize: '0.86rem', color: '#7A6F70' }}>
                  No custom tags assigned yet. Add custom tags while uploading or editing any product to filter and search them here.
                </p>
              ) : (
                <div className={styles.pillGroup}>
                  {taxonomyStats.tags.map(([tag, count]) => (
                    <button
                      key={tag}
                      type="button"
                      className={styles.choicePill}
                      onClick={() => {
                        setTagFilter(tag);
                        setActiveTab('products');
                      }}
                    >
                      <span>#{tag}</span>
                      <span className={styles.tabCount}>{count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 4: SHOWROOM & CONTACT SETTINGS
            ============================================================ */}
        {activeTab === 'settings' && (
          <>
          <div className={styles.card}>
            <div className={styles.formSectionHeader}>
              <h2 className={styles.formSectionTitle}>Showroom &amp; Contact Details</h2>
              <span className={styles.formSectionStep}>Storefront Settings</span>
            </div>

            <form onSubmit={handleSaveSettings} style={{ maxWidth: 680 }}>
              <div className={styles.formGrid2}>
                <div className={styles.fullCol}>
                  <label className={styles.formLabel}>Showroom Address</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={settings.location}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>WhatsApp Number (with country code)</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Telephone / Mobile Call Line</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  />
                </div>

                <div className={styles.fullCol}>
                  <label className={styles.formLabel}>Google Maps Link</label>
                  <input
                    type="url"
                    className={styles.formInput}
                    value={settings.mapsUrl}
                    onChange={(e) => setSettings({ ...settings, mapsUrl: e.target.value })}
                  />
                </div>

                <div className={styles.fullCol}>
                  <label className={styles.formLabel}>Instagram Link</label>
                  <input
                    type="url"
                    className={styles.formInput}
                    value={settings.instagram}
                    onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                  />
                </div>

                <div className={styles.fullCol}>
                  <label className={styles.formLabel}>Showroom Visiting Hours</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={settings.hours}
                    onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <button type="submit" className={styles.btnPrimary}>
                  <Save size={16} /> Save Settings
                </button>
              </div>
            </form>
          </div>

          <div className={styles.card}>
            <div className={styles.formSectionHeader}>
              <h2 className={styles.formSectionTitle}>Admin Password &amp; Security</h2>
              <span className={styles.formSectionStep}>Scrypt + Rate Limited</span>
            </div>

            <form onSubmit={handleChangePassword} style={{ maxWidth: 580 }}>
              <div className={styles.formGrid2}>
                <div className={styles.fullCol}>
                  <label className={styles.formLabel}>Current Admin Password</label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    className={styles.formInput}
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>New Strong Password</label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    className={styles.formInput}
                    placeholder="14+ chars, upper, lower, number, symbol"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    className={styles.formInput}
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.strengthList}>
                {pwChecks.map((item) => (
                  <div
                    key={item.label}
                    className={`${styles.strengthItem} ${item.ok ? styles.strengthItemOk : ''}`}
                  >
                    <Check size={13} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={pwBusy || pwChecks.some((c) => !c.ok)}
              >
                <KeyRound size={15} /> {pwBusy ? 'Updating...' : 'Rotate Admin Password'}
              </button>
            </form>
          </div>
          </>
        )}
      </div>
    </main>
  );
}
