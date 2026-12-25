import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import AboutPage from "./AboutPage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import FreelanceInvoiceGeneratorPage from "./FreelanceInvoiceGeneratorPage";
import InvoiceNumberGeneratorPage from "./InvoiceNumberGeneratorPage";
import OnlineInvoiceGeneratorFreePage from "./OnlineInvoiceGeneratorFreePage";
import PrivacyPage from "./PrivacyPage";
import ProformaInvoiceGeneratorPage from "./ProformaInvoiceGeneratorPage";
import TermsPage from "./TermsPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/about/": AboutPage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/freelance-invoice-generator/": FreelanceInvoiceGeneratorPage,
  "/invoice-number-generator/": InvoiceNumberGeneratorPage,
  "/online-invoice-generator-free/": OnlineInvoiceGeneratorFreePage,
  "/privacy/": PrivacyPage,
  "/proforma-invoice-generator/": ProformaInvoiceGeneratorPage,
  "/terms/": TermsPage,
};

