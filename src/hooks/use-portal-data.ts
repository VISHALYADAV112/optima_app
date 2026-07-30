import { useCallback, useEffect, useState } from 'react';

import {
  loadCustomerPortal,
  loadSalesPortal,
  type CustomerPortalData,
  type SalesPortalData,
} from '@/lib/portal-data';
import type { AppRole } from '@/types/database';

export function usePortalData(userId: string | undefined, role: AppRole, preview = false) {
  const [customerData, setCustomerData] = useState<CustomerPortalData | null>(null);
  const [salesData, setSalesData] = useState<SalesPortalData | null>(null);
  const [loading, setLoading] = useState(!preview);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (preview || !userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (role === 'customer') setCustomerData(await loadCustomerPortal(userId));
      else setSalesData(await loadSalesPortal(userId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load portal data.');
    } finally {
      setLoading(false);
    }
  }, [preview, role, userId]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      refresh();
    }, 0);

    return () => clearTimeout(timeout);
  }, [refresh]);

  return { customerData, salesData, loading, error, refresh };
}
