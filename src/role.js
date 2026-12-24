import { createContext, useContext } from 'react';

// Inspector: reviews Submitted inspections once and approves them.
// Super reviewer (about 10 people): can audit and override any inspection, but is never a required step.
export const ROLES = {
  inspector: { label: 'Inspector', blurb: 'Reviews and approves submitted inspections' },
  super: { label: 'Super reviewer', blurb: 'Audits and can override any inspection' },
};

export const RoleContext = createContext({ role: 'inspector', setRole: () => {} });
export const useRole = () => useContext(RoleContext);
