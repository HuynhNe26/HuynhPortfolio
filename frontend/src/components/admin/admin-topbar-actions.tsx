'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export const ADMIN_TOPBAR_ACTIONS_ID = 'hh-admin-topbar-actions';

/**
 * Portals page-level Save / Undo / Preview buttons directly into the sticky
 * colored Admin topbar so the administrator can save from any scroll position.
 */
export function AdminTopbarActions({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const el = document.getElementById(ADMIN_TOPBAR_ACTIONS_ID);
    if (el) {
      setSlot(el);
    }
  }, []);

  if (!slot) return null;
  return createPortal(children, slot);
}
