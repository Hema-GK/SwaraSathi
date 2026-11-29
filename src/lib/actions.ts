import {
  CATALOG,
  compareCatalogProducts,
  formatRupeesForSpeech,
  searchCatalog,
} from '../data/catalog';
import { getStrings, SUPPORTED_LANGUAGES, type LanguageCode } from '../data/strings';
import type { BrainAction } from './api';
import { validateField } from './validators';
import {
  PENSION_FIELDS,
  type AppContextValue,
  type CartItem,
  type PensionFormValues,
  type TaskTab,
} from '../state/AppContext';

export interface DispatchResult {
  speechOverride?: string;
  shouldPauseVoice?: boolean;
  repeatLast?: boolean;
  effectiveLanguage: LanguageCode;
}

const VALID_LANG_CODES = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));

export function dispatchBrainActions(
  actions: BrainAction[],
  ctx: AppContextValue,
  currentCartSnapshot: CartItem[]
): DispatchResult {
  let effectiveLang: LanguageCode =
    ctx.language === 'unknown' ? 'en-IN' : ctx.language;
  let speechOverride: string | undefined;
  let shouldPauseVoice = false;
  let repeatLast = false;

  // Mutable snapshots across multiple actions in the same turn
  let workingCart: CartItem[] = [...currentCartSnapshot];
  let workingFormMode: 'pension' | 'scanned' = ctx.activeFormMode;
  let workingPending: 'form' | 'order' | null = ctx.pendingConfirmation;
  const workingPension: PensionFormValues = { ...ctx.pensionValues };
  const workingScanned: Record<string, string> = ctx.scannedForm
    ? { ...ctx.scannedForm.values }
    : {};

  const getPensionLabel = (id: keyof PensionFormValues, lang: LanguageCode): string => {
    const strings = getStrings(lang);
    return strings.pensionFieldLabels[id] || id;
  };

  const buildFullFormReview = (lang: LanguageCode): string => {
    const strings = getStrings(lang);
    if (workingFormMode === 'scanned' && ctx.scannedForm) {
      const summary = ctx.scannedForm.fields
        .filter((f) => !f.sensitive)
        .map((f) => `${f.label}: ${workingScanned[f.id]?.trim() || strings.formEmptyVal}`)
        .join(', ');
      return strings.formReviewSummary(summary);
    }
    const summary = PENSION_FIELDS.map(
      (f) => `${getPensionLabel(f.id, lang)}: ${workingPension[f.id]?.trim() || strings.formEmptyVal}`
    ).join(', ');
    return strings.formReviewSummary(summary);
  };

  const hasActionType = (type: string) => actions.some((a) => a?.type === type);

  // Pre-apply set_language so any speechOverride built by sibling actions uses the newly chosen language
  for (const action of actions) {
    if (action?.type === 'set_language' && typeof action.code === 'string' && VALID_LANG_CODES.has(action.code)) {
      effectiveLang = action.code as LanguageCode;
      ctx.setLanguage(effectiveLang);
    }
  }

  for (const action of actions) {
    if (!action || typeof action.type !== 'string') continue;

    switch (action.type) {
      case 'set_user_name': {
        const rawName = typeof action.name === 'string' ? action.name.trim() : '';
        if (rawName) {
          ctx.setUserName(rawName);
        }
        break;
      }

      case 'set_language': {
        break;
      }

      case 'switch_task': {
        const task = action.task;
        if (
          task === 'home' ||
          task === 'form' ||
          task === 'shopping' ||
          task === 'document'
        ) {
          const alreadyWaitingFormReady = ctx.task === 'form' && ctx.awaitingFormReady;
          ctx.setTask(task as TaskTab);
          if (
            task === 'form' &&
            !alreadyWaitingFormReady &&
            !hasActionType('start_form') &&
            !hasActionType('confirm_form_ready') &&
            !hasActionType('read_form') &&
            !hasActionType('fill_field') &&
            !hasActionType('request_upload') &&
            !hasActionType('request_form_submit') &&
            !hasActionType('confirm_form_submit')
          ) {
            const strings = getStrings(effectiveLang);
            if (workingFormMode === 'scanned' && ctx.scannedForm && ctx.scannedFormStage === 'filling') {
              const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
              const hasSensitive = ctx.scannedForm.fields.some((f) => f.sensitive);
              const missingIdx = safeFields.findIndex((f) => !workingScanned[f.id]?.trim());
              if (missingIdx >= 0) {
                ctx.setAwaitingFormReady(true);
                speechOverride = strings.scannedFormOpenedAskReady(
                  ctx.scannedForm.title,
                  ctx.scannedForm.purpose,
                  safeFields.length,
                  hasSensitive
                );
              } else if (safeFields.length > 0) {
                workingPending = 'form';
                ctx.setPendingConfirmation('form');
                ctx.setScannedFormStage('confirming');
                speechOverride = buildFullFormReview(effectiveLang);
              }
            } else if (workingFormMode === 'pension' && ctx.formStage === 'filling') {
              const missingIdx = PENSION_FIELDS.findIndex((f) => !workingPension[f.id]?.trim());
              if (missingIdx >= 0) {
                const fieldNamesList = PENSION_FIELDS.map((f) =>
                  getPensionLabel(f.id, effectiveLang)
                ).join(', ');
                ctx.setAwaitingFormReady(true);
                speechOverride = strings.formOpenedAskReady(
                  strings.formTitlePension,
                  PENSION_FIELDS.length,
                  fieldNamesList
                );
              } else {
                workingPending = 'form';
                ctx.setPendingConfirmation('form');
                ctx.setFormStage('confirming');
                speechOverride = buildFullFormReview(effectiveLang);
              }
            }
          }
        }
        break;
      }

      case 'enter_help': {
        ctx.setHelpMode(true);
        ctx.setHelpTopic('voice');
        break;
      }

      case 'set_help_topic': {
        const topic = action.topic;
        ctx.setHelpMode(true);
        if (topic === 'voice' || topic === 'form' || topic === 'shopping') {
          ctx.setHelpTopic(topic);
        }
        break;
      }

      case 'exit_help': {
        ctx.setHelpMode(false);
        break;
      }

      case 'start_form': {
        const wasWaitingReady = ctx.task === 'form' && ctx.awaitingFormReady;
        ctx.setTask('form');
        const keepScanned =
          workingFormMode === 'scanned' &&
          ctx.scannedForm !== null &&
          action.formId !== 'pension';
        if (!keepScanned) {
          ctx.setActiveFormMode('pension');
          workingFormMode = 'pension';
          ctx.setFormStage('filling');
        }
        ctx.setPendingConfirmation(null);
        workingPending = null;

        if (!hasActionType('fill_field') && !hasActionType('confirm_form_ready') && !hasActionType('read_form')) {
          const strings = getStrings(effectiveLang);
          if (keepScanned && ctx.scannedForm) {
            const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
            const hasSensitive = ctx.scannedForm.fields.some((f) => f.sensitive);
            const missingIdx = safeFields.findIndex((f) => !workingScanned[f.id]?.trim());
            if (missingIdx >= 0) {
              if (wasWaitingReady) {
                ctx.setAwaitingFormReady(false);
                speechOverride = strings.formStartStep(
                  missingIdx + 1,
                  safeFields.length,
                  safeFields[missingIdx].label
                );
              } else {
                ctx.setAwaitingFormReady(true);
                speechOverride = strings.scannedFormOpenedAskReady(
                  ctx.scannedForm.title,
                  ctx.scannedForm.purpose,
                  safeFields.length,
                  hasSensitive
                );
              }
            } else if (safeFields.length > 0) {
              ctx.setAwaitingFormReady(false);
              workingPending = 'form';
              ctx.setPendingConfirmation('form');
              ctx.setScannedFormStage('confirming');
              speechOverride = buildFullFormReview(effectiveLang);
            }
          } else {
            const missingIdx = PENSION_FIELDS.findIndex((f) => !workingPension[f.id]?.trim());
            if (missingIdx >= 0) {
              if (wasWaitingReady) {
                ctx.setAwaitingFormReady(false);
                speechOverride = strings.formStartStep(
                  missingIdx + 1,
                  PENSION_FIELDS.length,
                  getPensionLabel(PENSION_FIELDS[missingIdx].id, effectiveLang)
                );
              } else {
                const fieldNamesList = PENSION_FIELDS.map((f) =>
                  getPensionLabel(f.id, effectiveLang)
                ).join(', ');
                ctx.setAwaitingFormReady(true);
                speechOverride = strings.formOpenedAskReady(
                  strings.formTitlePension,
                  PENSION_FIELDS.length,
                  fieldNamesList
                );
              }
            } else {
              ctx.setAwaitingFormReady(false);
              workingPending = 'form';
              ctx.setPendingConfirmation('form');
              ctx.setFormStage('confirming');
              speechOverride = buildFullFormReview(effectiveLang);
            }
          }
        }
        break;
      }

      case 'confirm_form_ready': {
        ctx.setTask('form');
        ctx.setAwaitingFormReady(false);
        const strings = getStrings(effectiveLang);

        if (workingFormMode === 'scanned' && ctx.scannedForm) {
          const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
          const missingIdx = safeFields.findIndex((f) => !workingScanned[f.id]?.trim());
          if (missingIdx >= 0) {
            speechOverride = strings.formStartStep(
              missingIdx + 1,
              safeFields.length,
              safeFields[missingIdx].label
            );
          } else if (safeFields.length > 0) {
            workingPending = 'form';
            ctx.setPendingConfirmation('form');
            ctx.setScannedFormStage('confirming');
            speechOverride = buildFullFormReview(effectiveLang);
          } else {
            speechOverride = strings.sensitiveFieldSkip;
          }
        } else {
          const missingIdx = PENSION_FIELDS.findIndex((f) => !workingPension[f.id]?.trim());
          if (missingIdx >= 0) {
            const nextField = PENSION_FIELDS[missingIdx];
            speechOverride = strings.formStartStep(
              missingIdx + 1,
              PENSION_FIELDS.length,
              getPensionLabel(nextField.id, effectiveLang)
            );
          } else {
            workingPending = 'form';
            ctx.setPendingConfirmation('form');
            ctx.setFormStage('confirming');
            speechOverride = buildFullFormReview(effectiveLang);
          }
        }
        break;
      }

      case 'read_form': {
        ctx.setTask('form');
        const strings = getStrings(effectiveLang);
        if (workingFormMode === 'scanned' && ctx.scannedForm) {
          const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
          const remainingCount = safeFields.filter((f) => !workingScanned[f.id]?.trim()).length;
          const summary = ctx.scannedForm.fields
            .map((f, idx) =>
              f.sensitive
                ? `${idx + 1}: ${f.label} (${strings.sensitiveFieldSkip})`
                : `${idx + 1}: ${f.label}, ${workingScanned[f.id]?.trim() || strings.formEmptyVal}`
            )
            .join('. ');
          speechOverride = strings.formReadAloud(
            `${ctx.scannedForm.title}. ${ctx.scannedForm.purpose}`,
            summary,
            remainingCount
          );
        } else {
          const remainingCount = PENSION_FIELDS.filter((f) => !workingPension[f.id]?.trim()).length;
          const summary = PENSION_FIELDS.map(
            (f, idx) =>
              `${idx + 1}: ${getPensionLabel(f.id, effectiveLang)}, ${
                workingPension[f.id]?.trim() || strings.formEmptyVal
              }`
          ).join('. ');
          speechOverride = strings.formReadAloud(
            strings.formTitlePension,
            summary,
            remainingCount
          );
        }
        break;
      }

      case 'fill_field': {
        const fieldId = typeof action.field === 'string' ? action.field.trim() : '';
        const rawValue = typeof action.value === 'string' ? action.value.trim() : '';
        if (!fieldId || !rawValue) break;

        ctx.setAwaitingFormReady(false);
        const strings = getStrings(effectiveLang);

        if (workingFormMode === 'scanned' && ctx.scannedForm) {
          const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
          const fieldDef = ctx.scannedForm.fields.find((f) => f.id === fieldId);
          if (!fieldDef) break;
          // Never fill sensitive fields by voice
          if (fieldDef.sensitive) {
            speechOverride = strings.sensitiveFieldSkip;
            break;
          }
          const stepIndex = safeFields.findIndex((f) => f.id === fieldDef.id) + 1;
          const validation = validateField(fieldDef.id, fieldDef.type, rawValue);
          if (!validation.valid) {
            const errMsg =
              strings[validation.errorKey || 'invalidRequired'] || strings.invalidRequired;
            speechOverride = `${errMsg} ${strings.formStepAsk(
              Math.max(1, stepIndex),
              Math.max(1, safeFields.length),
              fieldDef.label
            )}`;
            break;
          }

          workingScanned[fieldDef.id] = validation.normalized;
          ctx.setScannedForm((prev) =>
            prev
              ? {
                  ...prev,
                  values: { ...prev.values, [fieldDef.id]: validation.normalized },
                }
              : prev
          );
          ctx.highlightField(fieldDef.id);

          const nextMissingIdx = safeFields.findIndex((f) => !workingScanned[f.id]?.trim());
          if (nextMissingIdx === -1) {
            workingPending = 'form';
            ctx.setPendingConfirmation('form');
            ctx.setScannedFormStage('confirming');
            speechOverride = buildFullFormReview(effectiveLang);
          } else {
            const nextField = safeFields[nextMissingIdx];
            speechOverride = strings.formSavedNext(
              fieldDef.label,
              validation.normalized,
              nextMissingIdx + 1,
              safeFields.length,
              nextField.label
            );
          }
        } else {
          const fieldIndex = PENSION_FIELDS.findIndex((f) => f.id === fieldId);
          const pensionDef = fieldIndex >= 0 ? PENSION_FIELDS[fieldIndex] : undefined;
          if (!pensionDef) break;

          const label = getPensionLabel(pensionDef.id, effectiveLang);
          const validation = validateField(pensionDef.id, pensionDef.type, rawValue);
          if (!validation.valid) {
            const errMsg =
              strings[validation.errorKey || 'invalidRequired'] || strings.invalidRequired;
            speechOverride = `${errMsg} ${strings.formStepAsk(
              fieldIndex + 1,
              PENSION_FIELDS.length,
              label
            )}`;
            break;
          }

          workingPension[pensionDef.id] = validation.normalized;
          ctx.setPensionField(pensionDef.id as keyof PensionFormValues, validation.normalized);

          const nextMissingIdx = PENSION_FIELDS.findIndex((f) => !workingPension[f.id]?.trim());
          if (nextMissingIdx === -1) {
            workingPending = 'form';
            ctx.setPendingConfirmation('form');
            ctx.setFormStage('confirming');
            speechOverride = buildFullFormReview(effectiveLang);
          } else {
            const nextField = PENSION_FIELDS[nextMissingIdx];
            speechOverride = strings.formSavedNext(
              label,
              validation.normalized,
              nextMissingIdx + 1,
              PENSION_FIELDS.length,
              getPensionLabel(nextField.id, effectiveLang)
            );
          }
        }
        break;
      }

      case 'request_form_submit': {
        ctx.setTask('form');
        workingPending = 'form';
        ctx.setPendingConfirmation('form');
        if (workingFormMode === 'scanned') {
          ctx.setScannedFormStage('confirming');
        } else {
          ctx.setFormStage('confirming');
        }
        speechOverride = buildFullFormReview(effectiveLang);
        break;
      }

      case 'confirm_form_submit': {
        // Client-side safety gate: ONLY execute if pendingConfirmation === 'form'
        if (workingPending !== 'form') {
          break;
        }
        workingPending = null;
        ctx.setPendingConfirmation(null);
        const strings = getStrings(effectiveLang);

        if (workingFormMode === 'scanned' && ctx.scannedForm) {
          const ref = `SWARA-SCAN-${Math.floor(100000 + Math.random() * 900000)}`;
          ctx.setScannedFormRefNumber(ref);
          ctx.setScannedFormStage('submitted');
          speechOverride = `${strings.scannedFormSubmitted} ${strings.referenceAnnounce(ref)}`;
        } else {
          // Move pension form to masked OTP step — never spoken or sent to AI
          ctx.generateDemoOtp();
          ctx.setFormStage('otp');
          speechOverride = strings.otpInstruction;
          window.setTimeout(() => {
            ctx.otpInputRef.current?.focus();
          }, 120);
        }
        break;
      }

      case 'cancel_pending': {
        workingPending = null;
        ctx.setPendingConfirmation(null);
        if (ctx.task === 'form') {
          if (workingFormMode === 'scanned') {
            ctx.setScannedFormStage('filling');
          } else if (ctx.formStage === 'confirming') {
            ctx.setFormStage('filling');
          }
        }
        break;
      }

      case 'request_upload': {
        const kind = action.kind === 'document' ? 'document' : 'form';
        const strings = getStrings(effectiveLang);
        ctx.setAwaitingFormReady(false);
        if (kind === 'form') {
          ctx.setTask('form');
          ctx.focusUploadForKind('form');
          speechOverride = strings.uploadFormInstruction;
        } else {
          ctx.setTask('document');
          ctx.focusUploadForKind('document');
          speechOverride = strings.uploadDocInstruction;
        }
        break;
      }

      case 'read_document': {
        ctx.setTask('document');
        const strings = getStrings(effectiveLang);
        if (!ctx.documentResult) {
          ctx.focusUploadForKind('document');
          speechOverride = strings.noDocumentLoaded;
        } else {
          const amountsText =
            ctx.documentResult.amounts.length > 0
              ? `${strings.docAmountsPrefix} ${ctx.documentResult.amounts
                  .map((a) => `${a.label} ${a.value}`)
                  .join(', ')}.`
              : '';
          const deadlinesText =
            ctx.documentResult.deadlines.length > 0
              ? `${strings.docDeadlinesPrefix} ${ctx.documentResult.deadlines
                  .map((d) => `${d.label} ${d.date}`)
                  .join(', ')}.`
              : '';
          speechOverride = strings.docScannedIntro(
            ctx.documentResult.docType,
            ctx.documentResult.summary,
            amountsText,
            deadlinesText
          );
        }
        break;
      }

      case 'search_products': {
        const query = typeof action.query === 'string' ? action.query : '';
        ctx.setTask('shopping');
        ctx.setSearchQuery(query);
        ctx.setComparedProducts(null);
        const results = searchCatalog(query);
        ctx.setLastSearchResults(results);
        const strings = getStrings(effectiveLang);

        if (results.length === 0) {
          speechOverride = strings.searchNoResults(query);
        } else {
          const spokenItems = results
            .map(
              (p, idx) =>
                `${idx + 1}: ${p.brand} ${p.name}, ${p.size}, ${formatRupeesForSpeech(
                  p.price,
                  effectiveLang
                )}, ${strings.deliveryLabel} ${p.deliveryEta}`
            )
            .join('. ');
          speechOverride = strings.searchFoundOptions(results.length, spokenItems);
        }
        break;
      }

      case 'add_to_cart': {
        const productId = typeof action.productId === 'string' ? action.productId : '';
        const qty = typeof action.qty === 'number' && action.qty > 0 ? Math.round(action.qty) : 1;
        const product =
          ctx.lastSearchResults.find((p) => p.id === productId) ||
          CATALOG.find((p) => p.id === productId);
        if (!product) break;

        ctx.setTask('shopping');
        const existing = workingCart.find((c) => c.product.id === product.id);
        if (existing) {
          workingCart = workingCart.map((c) =>
            c.product.id === product.id ? { ...c, qty: c.qty + qty } : c
          );
        } else {
          workingCart = [...workingCart, { product, qty }];
        }
        ctx.addToCart(product, qty);
        const newTotal = workingCart.reduce((s, c) => s + c.product.price * c.qty, 0);
        const strings = getStrings(effectiveLang);
        speechOverride = strings.addedToCartMsg(
          qty,
          `${product.brand} ${product.name} ${product.size}`,
          formatRupeesForSpeech(newTotal, effectiveLang)
        );
        break;
      }

      case 'remove_from_cart': {
        const productId = typeof action.productId === 'string' ? action.productId : '';
        const target = workingCart.find((c) => c.product.id === productId);
        if (!target) break;

        ctx.setTask('shopping');
        workingCart = workingCart.filter((c) => c.product.id !== productId);
        ctx.removeFromCart(productId);
        const newTotal = workingCart.reduce((s, c) => s + c.product.price * c.qty, 0);
        const strings = getStrings(effectiveLang);
        const itemLabel = `${target.product.brand} ${target.product.name}`;
        speechOverride =
          workingCart.length === 0
            ? strings.removedFromCartEmpty(itemLabel)
            : strings.removedFromCartTotal(
                itemLabel,
                formatRupeesForSpeech(newTotal, effectiveLang)
              );
        break;
      }

      case 'compare_products': {
        const ids = Array.isArray(action.productIds) ? action.productIds : [];
        const p1 =
          ctx.lastSearchResults.find((p) => p.id === ids[0]) ||
          CATALOG.find((p) => p.id === ids[0]) ||
          ctx.lastSearchResults[0];
        const p2 =
          ctx.lastSearchResults.find((p) => p.id === ids[1]) ||
          CATALOG.find((p) => p.id === ids[1]) ||
          ctx.lastSearchResults[1];

        if (p1 && p2) {
          ctx.setTask('shopping');
          const comp = compareCatalogProducts(p1, p2);
          ctx.setComparedProducts(comp);
          const cheaper = comp.cheaperId === p1.id ? p1 : p2;
          const strings = getStrings(effectiveLang);
          speechOverride = comp.sameUnit
            ? strings.compareSameUnit(
                `${p1.brand} ${p1.name}`,
                formatRupeesForSpeech(comp.firstPerUnit, effectiveLang),
                `${p2.brand} ${p2.name}`,
                formatRupeesForSpeech(comp.secondPerUnit, effectiveLang),
                p1.baseUnitLabel,
                `${cheaper.brand} ${cheaper.name}`
              )
            : strings.compareDiffUnit(
                `${p1.brand} ${p1.name}`,
                formatRupeesForSpeech(p1.price, effectiveLang),
                `${p2.brand} ${p2.name}`,
                formatRupeesForSpeech(p2.price, effectiveLang)
              );
        }
        break;
      }

      case 'read_cart': {
        ctx.setTask('shopping');
        const strings = getStrings(effectiveLang);
        if (workingCart.length === 0) {
          speechOverride = strings.cartEmpty;
        } else {
          const itemsStr = workingCart
            .map(
              (c) =>
                `${c.qty} ${c.product.brand} ${c.product.name} ${c.product.size} (${formatRupeesForSpeech(
                  c.product.price * c.qty,
                  effectiveLang
                )})`
            )
            .join(', ');
          const total = workingCart.reduce((s, c) => s + c.product.price * c.qty, 0);
          speechOverride = strings.cartSummaryMsg(
            itemsStr,
            formatRupeesForSpeech(total, effectiveLang)
          );
        }
        break;
      }

      case 'request_order': {
        ctx.setTask('shopping');
        const strings = getStrings(effectiveLang);
        if (workingCart.length === 0) {
          speechOverride = strings.cartEmpty;
        } else {
          workingPending = 'order';
          ctx.setPendingConfirmation('order');
          const total = workingCart.reduce((s, c) => s + c.product.price * c.qty, 0);
          const itemsStr = workingCart
            .map((c) => `${c.qty} ${c.product.brand} ${c.product.name}`)
            .join(', ');
          speechOverride = strings.orderConfirmPrompt(
            itemsStr,
            formatRupeesForSpeech(total, effectiveLang)
          );
        }
        break;
      }

      case 'confirm_order': {
        // Client-side safety gate: ONLY execute if pendingConfirmation === 'order'
        if (workingPending !== 'order') {
          break;
        }
        workingPending = null;
        ctx.setPendingConfirmation(null);
        const strings = getStrings(effectiveLang);
        if (workingCart.length === 0) {
          speechOverride = strings.cartEmpty;
          break;
        }
        const total = workingCart.reduce((s, c) => s + c.product.price * c.qty, 0);
        const orderId = `SWARA-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        ctx.setLastOrder({
          orderId,
          items: workingCart,
          total,
        });
        ctx.clearCart();
        speechOverride = `${strings.orderPlaced} ${strings.orderConfirmedMsg(
          orderId,
          formatRupeesForSpeech(total, effectiveLang)
        )}`;
        break;
      }

      case 'stop_listening': {
        shouldPauseVoice = true;
        break;
      }

      case 'repeat_last': {
        repeatLast = true;
        break;
      }

      default:
        break;
    }
  }

  return {
    speechOverride,
    shouldPauseVoice,
    repeatLast,
    effectiveLanguage: effectiveLang,
  };
}
