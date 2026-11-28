// Public, browser-safe constants shared by every page.
//
// The app is a separate deployment (app.watchschedule.com). Every call to
// action on the marketing site sends people there rather than to an on-page form.
export const APP = "https://app.watchschedule.com";
export const SIGN_UP = `${APP}/signup`;
export const SIGN_IN = `${APP}/login`;

// The contact form posts to the WatchSchedule Supabase project through the
// `submit_contact_message` RPC (watchschedule-app migration
// 20261128010000_contact_messages.sql). This is the PUBLISHABLE key — the same
// one the app ships to browsers. The table itself is closed to it; only the
// validated, rate-limited RPC is callable.
export const SUPABASE_URL = "https://gvpyknochnntoqsetomk.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1MxRX1H18zMVw0EzpGw-Mg_N8aiQePC";

// Shown on the legal pages. Update here and both pages follow.
export const LEGAL_UPDATED = "28 November 2026";

// TODO before merging the legal pages: replace the bracketed values with the
// operating company's details. They render verbatim until then.
export const LEGAL_ENTITY = "[Company legal name]";
export const LEGAL_ADDRESS = "[Registered address]";
export const GOVERNING_LAW = "[Country]";
