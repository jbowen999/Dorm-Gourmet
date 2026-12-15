import { useEffect } from "react";

const SITE_NAME = "Dorm Gourmet";

/**
 * Sets the browser tab title for the current page, e.g. "Recipes · Dorm Gourmet".
 * Screen readers announce the title, so each page gets a distinct one.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  }, [title]);
}
