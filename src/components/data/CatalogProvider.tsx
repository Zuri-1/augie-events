"use client";

// Hands the groups, IMs and events loaded on the server (src/lib/catalog.ts)
// to the screens that run in the browser. Wraps every page in the
// (tabs) and (focus) layouts.

import { createContext, useContext } from "react";
import { EMPTY_CATALOG, type Catalog } from "@/lib/data";

const CatalogContext = createContext<Catalog>(EMPTY_CATALOG);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: React.ReactNode }) {
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

export const useCatalog = () => useContext(CatalogContext);
