import { useEffect, useRef } from 'react';

type Closer = () => void;

interface ModalStackEntry {
  id: string;
  close: Closer;
}

// Global modal stack tracking all open modals, sheets, drawers, and popups
const modalStack: ModalStackEntry[] = [];

// Flags indicating whether popstate is actively being processed or is an internal pop
let isPopStateProcessing = false;
let isInternalBackCall = false;

// Global popstate event handler callback for page/tab changes
let onPageBackNavigation: ((targetTab: string) => void) | null = null;
let isGlobalListenerAttached = false;

export function registerPageBackHandler(handler: (targetTab: string) => void) {
  onPageBackNavigation = handler;
}

/**
 * Initializes the global popstate listener for phone back buttons
 */
export function initBackButtonListener() {
  if (isGlobalListenerAttached || typeof window === 'undefined') return;
  isGlobalListenerAttached = true;

  // Set initial state if not present
  if (!window.history.state) {
    window.history.replaceState({ type: 'tab', tab: 'home' }, '');
  }

  window.addEventListener('popstate', (event) => {
    // If this popstate was triggered by our own programmatic back() call
    // (e.g. when user clicked "X" or backdrop to close a modal), skip it
    if (isInternalBackCall) {
      isInternalBackCall = false;
      return;
    }

    isPopStateProcessing = true;

    // 1. If any modal/drawer/sheet is open, close the most recently opened one
    if (modalStack.length > 0) {
      const topModal = modalStack.pop();
      if (topModal) {
        try {
          topModal.close();
        } catch (e) {
          console.error('Error closing modal on phone back press:', e);
        }
      }
      setTimeout(() => {
        isPopStateProcessing = false;
      }, 60);
      return;
    }

    // 2. No modal was open: this phone back button press is to close an open page/tab
    const state = event.state;
    const targetTab = (state && state.type === 'tab' && state.tab) ? state.tab : 'home';

    if (onPageBackNavigation) {
      onPageBackNavigation(targetTab);
    }

    setTimeout(() => {
      isPopStateProcessing = false;
    }, 60);
  });
}

/**
 * React hook to bind any modal, drawer, sheet, or popup to the phone's back button.
 *
 * - When `isOpen` is true: pushes a history state and registers the close callback.
 * - When the user presses the phone's physical or gesture back button: closes the modal.
 * - When the user closes the modal using on-screen controls ("X", Cancel, backdrop):
 *   pops the history entry cleanly without triggering ghost navigations.
 */
export function useModalBackHandler(isOpen: boolean, onClose: Closer, modalId: string) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    let wasClosedByPhoneBack = false;

    const modalEntry: ModalStackEntry = {
      id: modalId,
      close: () => {
        wasClosedByPhoneBack = true;
        onCloseRef.current();
      }
    };

    // Push an entry to browser history
    window.history.pushState({ type: 'modal', modalId }, '');
    modalStack.push(modalEntry);

    return () => {
      // Remove from stack
      const idx = modalStack.findIndex(m => m.id === modalId);
      if (idx !== -1) {
        modalStack.splice(idx, 1);
      }

      // If closed by UI click (not by phone back button / popstate):
      // Cleanly pop the history state we created
      if (!wasClosedByPhoneBack && !isPopStateProcessing) {
        isInternalBackCall = true;
        window.history.back();
      }
    };
  }, [isOpen, modalId]);
}
