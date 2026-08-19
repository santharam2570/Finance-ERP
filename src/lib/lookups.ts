import { BRANCHES, PRODUCTS, MEDIATORS, CUSTOMERS } from "./seed";

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
export const branchById = (id: string) => BRANCHES.find((b) => b.id === id);
export const mediatorById = (id: string) => MEDIATORS.find((m) => m.id === id);
export const customerById = (id: string) => CUSTOMERS.find((c) => c.id === id);
