export const APPSUMO_PRICE_USD = 49;
export const DIRECT_PRICE_USD = 59;
export const DIRECT_CHECKOUT_URL = "/api/polar/checkout";
export const POLAR_CUSTOMER_PORTAL_URL = "/api/polar/portal";

const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
export const APPSUMO_LISTING_URL = env?.VITE_APPSUMO_LISTING_URL || "https://appsumo.com/products/unpacking-the-world/";
export const APPSUMO_PRODUCTS_URL = "https://appsumo.com/account/products/";
