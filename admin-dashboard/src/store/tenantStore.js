import { create } from 'zustand';

export const useTenantStore = create((set) => ({
  tenant: JSON.parse(localStorage.getItem('tenant') || 'null'),
  tenantId: localStorage.getItem('tenantId'),
  
  setTenant: (tenant) => {
    localStorage.setItem('tenantId', tenant.id);
    localStorage.setItem('tenant', JSON.stringify(tenant));
    set({ tenant, tenantId: tenant.id });
  },
  
  clearTenant: () => {
    localStorage.removeItem('tenantId');
    localStorage.removeItem('tenant');
    set({ tenant: null, tenantId: null });
  },
}));
