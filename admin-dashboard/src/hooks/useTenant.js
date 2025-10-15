import { useTenantStore } from '../store/tenantStore';

export const useTenant = () => {
  const { tenant, tenantId, setTenant, clearTenant } = useTenantStore();

  return {
    tenant,
    tenantId,
    setTenant,
    clearTenant,
  };
};
