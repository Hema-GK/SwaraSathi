import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { getStrings, type LanguageCode } from '../data/strings';
import { CATALOG, type Product, type ProductComparison } from '../data/catalog';
import type { ScannedFormField, VisionDocumentResult } from '../lib/api';
import type { VoiceState } from '../lib/voice';
import type { BrainAppState } from '../../supabase/functions/brain/systemPrompt';

export type TaskTab = 'home' | 'form' | 'shopping' | 'document';
export type HelpTopic = 'voice' | 'form' | 'shopping';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface PensionFormValues {
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  aadhaarLast4: string;
  bankAccountLast4: string;
  address: string;
}

export const PENSION_FIELDS: Array<{
  id: keyof PensionFormValues;
  label: string;
  type: 'text' | 'phone' | 'email' | 'date' | 'number';
  hint: string;
}> = [
  { id: 'fullName', label: 'Full Name', type: 'text', hint: 'Name as per pension record' },
  { id: 'phone', label: 'Mobile Number', type: 'phone', hint: '10-digit Indian mobile number starting 6-9' },
  { id: 'email', label: 'Email Address', type: 'email', hint: 'Example: name@example.com' },
  { id: 'dob', label: 'Date of Birth', type: 'date', hint: 'Format: DD/MM/YYYY' },
  { id: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', type: 'number', hint: 'Only the last 4 digits (never full Aadhaar)' },
  { id: 'bankAccountLast4', label: 'Bank Account Last 4 Digits', type: 'number', hint: 'Only the last 4 digits' },
  { id: 'address', label: 'Residential Address', type: 'text', hint: 'House, street, city, PIN code' },
];

export interface CartItem {
  product: Product;
  qty: number;
}

export interface ScannedFormState {
  title: string;
  purpose: string;
  fields: ScannedFormField[];
  values: Record<string, string>;
}

export interface DocumentState extends VisionDocumentResult {
  fileName: string;
}

export interface ToastState {
  id: number;
  message: string;
  type: 'error' | 'info' | 'success';
}

export interface DemoOrderSummary {
  orderId: string;
  items: CartItem[];
  total: number;
}

const LEGACY_STORAGE_KEY = 'swarasaathi_state_v1';
const STORAGE_KEY = 'swarasaathi_state_v2';

interface PersistedSlice {
  language: LanguageCode | 'unknown';
  userName: string;
  task: TaskTab;
  largeText: boolean;
  pensionValues: PensionFormValues;
  formStage: 'filling' | 'confirming' | 'otp' | 'submitted';
  formRefNumber: string | null;
  cart: Array<{ productId: string; qty: number }>;
  lastSearchIds: string[];
  documentResult: DocumentState | null;
}

const EMPTY_PENSION: PensionFormValues = {
  fullName: '',
  phone: '',
  email: '',
  dob: '',
  aadhaarLast4: '',
  bankAccountLast4: '',
  address: '',
};

function loadPersisted(): Partial<PersistedSlice> {
  try {
    // Erase legacy v1 saved data so user starts completely fresh
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedSlice>;
  } catch {
    return {};
  }
}

export interface AppContextValue {
  hasStarted: boolean;
  setHasStarted: (v: boolean) => void;
  language: LanguageCode | 'unknown';
  setLanguage: (lang: LanguageCode | 'unknown') => void;
  userName: string;
  setUserName: (name: string) => void;
  task: TaskTab;
  setTask: (task: TaskTab) => void;
  voiceStatus: VoiceState;
  setVoiceStatus: (status: VoiceState) => void;
  micDenied: boolean;
  setMicDenied: (denied: boolean) => void;
  usingBackupVoice: boolean;
  setUsingBackupVoice: (backup: boolean) => void;
  largeText: boolean;
  setLargeText: React.Dispatch<React.SetStateAction<boolean>>;
  messages: ChatMessage[];
  addMessage: (role: 'user' | 'assistant', text: string) => void;
  clearMessages: () => void;
  pendingConfirmation: 'form' | 'order' | null;
  setPendingConfirmation: (pending: 'form' | 'order' | null) => void;
  toast: ToastState | null;
  showToast: (message: string, type?: 'error' | 'info' | 'success') => void;
  clearToast: () => void;
  helpMode: boolean;
  setHelpMode: (active: boolean) => void;
  helpTopic: HelpTopic;
  setHelpTopic: (topic: HelpTopic) => void;

  // Form
  activeFormMode: 'pension' | 'scanned';
  setActiveFormMode: (mode: 'pension' | 'scanned') => void;
  pensionValues: PensionFormValues;
  setPensionField: (field: keyof PensionFormValues, value: string) => void;
  formStage: 'filling' | 'confirming' | 'otp' | 'submitted';
  setFormStage: (stage: 'filling' | 'confirming' | 'otp' | 'submitted') => void;
  awaitingFormReady: boolean;
  setAwaitingFormReady: (ready: boolean) => void;
  demoOtp: string;
  generateDemoOtp: () => string;
  otpInput: string;
  setOtpInput: (v: string) => void;
  formRefNumber: string | null;
  setFormRefNumber: (ref: string | null) => void;
  resetPensionForm: () => void;

  // Scanned form
  scannedForm: ScannedFormState | null;
  setScannedForm: React.Dispatch<React.SetStateAction<ScannedFormState | null>>;
  scannedFormStage: 'filling' | 'confirming' | 'submitted';
  setScannedFormStage: (s: 'filling' | 'confirming' | 'submitted') => void;
  scannedFormRefNumber: string | null;
  setScannedFormRefNumber: (ref: string | null) => void;
  lastHighlightedField: string | null;
  highlightField: (fieldId: string) => void;

  // Shopping
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  lastSearchResults: Product[];
  setLastSearchResults: (items: Product[]) => void;
  comparedProducts: ProductComparison | null;
  setComparedProducts: (comp: ProductComparison | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => CartItem[];
  removeFromCart: (productId: string) => CartItem[];
  updateCartQty: (productId: string, delta: number) => CartItem[];
  clearCart: () => void;
  lastOrder: DemoOrderSummary | null;
  setLastOrder: (order: DemoOrderSummary | null) => void;

  // Document
  documentResult: DocumentState | null;
  setDocumentResult: (doc: DocumentState | null) => void;

  // UI refs / triggers
  textInputRef: React.RefObject<HTMLInputElement | null>;
  formUploadBtnRef: React.RefObject<HTMLButtonElement | null>;
  docUploadBtnRef: React.RefObject<HTMLButtonElement | null>;
  otpInputRef: React.RefObject<HTMLInputElement | null>;
  focusTextInput: () => void;
  focusUploadForKind: (kind: 'form' | 'document') => void;

  // Snapshot for brain
  buildBrainAppState: (overrides?: Partial<BrainAppState>) => BrainAppState;
  eraseAllSavedData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = useRef(loadPersisted()).current;

  const [hasStarted, setHasStarted] = useState(false);
  const [language, setLanguage] = useState<LanguageCode | 'unknown'>(
    initial.language || 'unknown'
  );
  const [userName, setUserName] = useState<string>(initial.userName || '');
  const [task, setTask] = useState<TaskTab>(initial.task || 'home');
  const [voiceStatus, setVoiceStatus] = useState<VoiceState>('idle');
  const [micDenied, setMicDenied] = useState(false);
  const [usingBackupVoice, setUsingBackupVoice] = useState(false);
  const [largeText, setLargeText] = useState<boolean>(Boolean(initial.largeText));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingConfirmation, setPendingConfirmation] = useState<'form' | 'order' | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [helpMode, setHelpMode] = useState(false);
  const [helpTopic, setHelpTopic] = useState<HelpTopic>('voice');

  // Pension form
  const [activeFormMode, setActiveFormMode] = useState<'pension' | 'scanned'>('pension');
  const [pensionValues, setPensionValues] = useState<PensionFormValues>({
    ...EMPTY_PENSION,
    ...(initial.pensionValues || {}),
  });
  const [formStage, setFormStage] = useState<'filling' | 'confirming' | 'otp' | 'submitted'>(
    initial.formStage === 'otp' ? 'confirming' : initial.formStage || 'filling'
  );
  const [awaitingFormReady, setAwaitingFormReady] = useState<boolean>(false);
  // OTP never stored in localStorage or chat history
  const [demoOtp, setDemoOtp] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [formRefNumber, setFormRefNumber] = useState<string | null>(initial.formRefNumber || null);

  // Scanned form
  const [scannedForm, setScannedForm] = useState<ScannedFormState | null>(null);
  const [scannedFormStage, setScannedFormStage] = useState<'filling' | 'confirming' | 'submitted'>(
    'filling'
  );
  const [scannedFormRefNumber, setScannedFormRefNumber] = useState<string | null>(null);
  const [lastHighlightedField, setLastHighlightedField] = useState<string | null>(null);

  // Shopping
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSearchResults, setLastSearchResults] = useState<Product[]>(() => {
    if (Array.isArray(initial.lastSearchIds) && initial.lastSearchIds.length > 0) {
      return initial.lastSearchIds
        .map((id) => CATALOG.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p));
    }
    return CATALOG.slice(0, 4);
  });
  const [comparedProducts, setComparedProducts] = useState<ProductComparison | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (!Array.isArray(initial.cart)) return [];
    return initial.cart
      .map((item) => {
        const product = CATALOG.find((p) => p.id === item.productId);
        return product && item.qty > 0 ? { product, qty: item.qty } : null;
      })
      .filter((x): x is CartItem => Boolean(x));
  });
  const [lastOrder, setLastOrder] = useState<DemoOrderSummary | null>(null);

  // Document
  const [documentResult, setDocumentResult] = useState<DocumentState | null>(
    initial.documentResult || null
  );

  const textInputRef = useRef<HTMLInputElement | null>(null);
  const formUploadBtnRef = useRef<HTMLButtonElement | null>(null);
  const docUploadBtnRef = useRef<HTMLButtonElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  // Large text class on <html>
  useEffect(() => {
    if (largeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [largeText]);

  // Persist non-sensitive state to localStorage (never OTP or sensitive scanned fields)
  useEffect(() => {
    try {
      const payload: PersistedSlice = {
        language,
        userName,
        task,
        largeText,
        pensionValues,
        formStage: formStage === 'otp' ? 'confirming' : formStage,
        formRefNumber,
        cart: cart.map((c) => ({ productId: c.product.id, qty: c.qty })),
        lastSearchIds: lastSearchResults.map((p) => p.id),
        documentResult,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    language,
    userName,
    task,
    largeText,
    pensionValues,
    formStage,
    formRefNumber,
    cart,
    lastSearchResults,
    documentResult,
  ]);

  const showToast = useCallback(
    (message: string, type: 'error' | 'info' | 'success' = 'info') => {
      const id = Date.now();
      setToast({ id, message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 5500);
    },
    []
  );

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const addMessage = useCallback((role: 'user' | 'assistant', text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [
      ...prev.slice(-19),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role,
        text: text.trim(),
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const highlightField = useCallback((fieldId: string) => {
    setLastHighlightedField(fieldId);
    window.setTimeout(() => {
      setLastHighlightedField((prev) => (prev === fieldId ? null : prev));
    }, 1800);
  }, []);

  const setPensionField = useCallback(
    (field: keyof PensionFormValues, value: string) => {
      setPensionValues((prev) => ({ ...prev, [field]: value }));
      highlightField(field);
    },
    [highlightField]
  );

  const generateDemoOtp = useCallback(() => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setDemoOtp(code);
    setOtpInput(code);
    return code;
  }, []);

  const resetPensionForm = useCallback(() => {
    setPensionValues(EMPTY_PENSION);
    setFormStage('filling');
    setAwaitingFormReady(false);
    setFormRefNumber(null);
    setDemoOtp('');
    setOtpInput('');
    setPendingConfirmation(null);
  }, []);

  const addToCart = useCallback((product: Product, qty = 1): CartItem[] => {
    const safeQty = Math.max(1, Math.round(qty));
    let updated: CartItem[] = [];
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        updated = prev.map((c) =>
          c.product.id === product.id ? { ...c, qty: c.qty + safeQty } : c
        );
      } else {
        updated = [...prev, { product, qty: safeQty }];
      }
      return updated;
    });
    return updated;
  }, []);

  const removeFromCart = useCallback((productId: string): CartItem[] => {
    let updated: CartItem[] = [];
    setCart((prev) => {
      updated = prev.filter((c) => c.product.id !== productId);
      return updated;
    });
    return updated;
  }, []);

  const updateCartQty = useCallback((productId: string, delta: number): CartItem[] => {
    let updated: CartItem[] = [];
    setCart((prev) => {
      updated = prev
        .map((c) =>
          c.product.id === productId ? { ...c, qty: c.qty + delta } : c
        )
        .filter((c) => c.qty > 0);
      return updated;
    });
    return updated;
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const focusTextInput = useCallback(() => {
    textInputRef.current?.focus();
  }, []);

  const focusUploadForKind = useCallback((kind: 'form' | 'document') => {
    window.setTimeout(() => {
      if (kind === 'form') {
        formUploadBtnRef.current?.focus();
      } else {
        docUploadBtnRef.current?.focus();
      }
    }, 80);
  }, []);

  const buildBrainAppState = useCallback(
    (overrides?: Partial<BrainAppState>): BrainAppState => {
      const isScanned = activeFormMode === 'scanned' && scannedForm !== null;

      let formPayload: BrainAppState['form'];
      if (isScanned && scannedForm) {
        // NEVER send sensitive scanned fields to the AI
        const safeFields = scannedForm.fields.filter((f) => !f.sensitive);
        const filled: Record<string, string> = {};
        const missingFields: Array<{ id: string; label: string; type: string }> = [];
        for (const f of safeFields) {
          const val = (scannedForm.values[f.id] || '').trim();
          if (val) {
            filled[f.id] = val;
          } else {
            missingFields.push({ id: f.id, label: f.label, type: f.type });
          }
        }
        formPayload = {
          mode: 'scanned',
          stage: scannedFormStage,
          awaitingReady: awaitingFormReady,
          title: scannedForm.title,
          purpose: scannedForm.purpose,
          filled,
          missingFields,
        };
      } else {
        const filled: Record<string, string> = {};
        const missingFields: Array<{ id: string; label: string; type: string }> = [];
        for (const f of PENSION_FIELDS) {
          const val = (pensionValues[f.id] || '').trim();
          if (val) {
            filled[f.id] = val;
          } else {
            missingFields.push({ id: f.id, label: f.label, type: f.type });
          }
        }
        formPayload = {
          mode: 'pension',
          stage: formStage,
          awaitingReady: awaitingFormReady,
          title: 'Pension Details Update (DEMO FORM)',
          purpose: 'Update contact, date of birth, last 4 digits of Aadhaar and bank account, and address.',
          filled,
          missingFields,
        };
      }

      const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

      let docSummary: string | null = null;
      if (documentResult) {
        const parts = [
          `Type: ${documentResult.docType}`,
          `Summary: ${documentResult.summary}`,
          documentResult.amounts.length > 0
            ? `Amounts: ${documentResult.amounts.map((a) => `${a.label}: ${a.value}`).join('; ')}`
            : '',
          documentResult.deadlines.length > 0
            ? `Deadlines: ${documentResult.deadlines.map((d) => `${d.label}: ${d.date}`).join('; ')}`
            : '',
          documentResult.keyFacts.length > 0
            ? `Key facts: ${documentResult.keyFacts.map((k) => `${k.label}: ${k.value}`).join('; ')}`
            : '',
          documentResult.actionsNeeded.length > 0
            ? `Actions: ${documentResult.actionsNeeded.join('; ')}`
            : '',
          documentResult.fullText ? `Extracted text: ${documentResult.fullText}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        docSummary = parts.slice(0, 6000);
      }

      return {
        language,
        userName: userName.trim() || null,
        task,
        pendingConfirmation,
        form: formPayload,
        cart: {
          items: cart.map((c) => ({
            id: c.product.id,
            name: c.product.name,
            brand: c.product.brand,
            size: c.product.size,
            price: c.product.price,
            qty: c.qty,
          })),
          total: cartTotal,
        },
        lastSearchResults: lastSearchResults.map((p) => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          size: p.size,
          price: p.price,
          deliveryEta: p.deliveryEta,
        })),
        documentSummary: docSummary,
        help: {
          active: helpMode,
          topic: helpTopic,
        },
        ...overrides,
      };
    },
    [
      activeFormMode,
      scannedForm,
      scannedFormStage,
      pensionValues,
      formStage,
      awaitingFormReady,
      cart,
      documentResult,
      language,
      userName,
      task,
      pendingConfirmation,
      lastSearchResults,
      helpMode,
      helpTopic,
    ]
  );

  const eraseAllSavedData = useCallback(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setUserName('');
    setLanguage('unknown');
    setTask('home');
    setLargeText(false);
    setMessages([]);
    setPendingConfirmation(null);
    setHelpMode(false);
    setHelpTopic('voice');
    setActiveFormMode('pension');
    setPensionValues(EMPTY_PENSION);
    setFormStage('filling');
    setAwaitingFormReady(false);
    setFormRefNumber(null);
    setDemoOtp('');
    setOtpInput('');
    setScannedForm(null);
    setScannedFormStage('filling');
    setScannedFormRefNumber(null);
    setSearchQuery('');
    setLastSearchResults(CATALOG.slice(0, 4));
    setComparedProducts(null);
    setCart([]);
    setLastOrder(null);
    setDocumentResult(null);
    setHasStarted(false);
  }, []);

  // Keep latest strings available for quick lookups if needed
  void getStrings;

  return (
    <AppContext.Provider
      value={{
        hasStarted,
        setHasStarted,
        language,
        setLanguage,
        userName,
        setUserName,
        task,
        setTask,
        voiceStatus,
        setVoiceStatus,
        micDenied,
        setMicDenied,
        usingBackupVoice,
        setUsingBackupVoice,
        largeText,
        setLargeText,
        messages,
        addMessage,
        clearMessages,
        pendingConfirmation,
        setPendingConfirmation,
        toast,
        showToast,
        clearToast,
        helpMode,
        setHelpMode,
        helpTopic,
        setHelpTopic,
        activeFormMode,
        setActiveFormMode,
        pensionValues,
        setPensionField,
        formStage,
        setFormStage,
        awaitingFormReady,
        setAwaitingFormReady,
        demoOtp,
        generateDemoOtp,
        otpInput,
        setOtpInput,
        formRefNumber,
        setFormRefNumber,
        resetPensionForm,
        scannedForm,
        setScannedForm,
        scannedFormStage,
        setScannedFormStage,
        scannedFormRefNumber,
        setScannedFormRefNumber,
        lastHighlightedField,
        highlightField,
        searchQuery,
        setSearchQuery,
        lastSearchResults,
        setLastSearchResults,
        comparedProducts,
        setComparedProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        lastOrder,
        setLastOrder,
        documentResult,
        setDocumentResult,
        textInputRef,
        formUploadBtnRef,
        docUploadBtnRef,
        otpInputRef,
        focusTextInput,
        focusUploadForKind,
        buildBrainAppState,
        eraseAllSavedData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
