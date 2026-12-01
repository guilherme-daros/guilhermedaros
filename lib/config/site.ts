export const SITE_CONFIG = {
  name: "guilhermedaros.com.br",
  adminName: "guilhermedaros.admin",
  description:
    "Engineering products, software architecture, and technical systems.",
  contactEmail: "contato@guilhermedaros.com.br",
  defaultUrl: "https://www.guilhermedaros.com.br",
} as const;

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? SITE_CONFIG.defaultUrl;
}
