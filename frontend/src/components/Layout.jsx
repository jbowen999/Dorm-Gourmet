import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import NavBar from "./NavBar.jsx";
import "./Layout.css";

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef(null);
  const previousPath = useRef(pathname);
  const userHasInteracted = useRef(false);

  // Redirects that happen while the page first loads (e.g. RequireAuth
  // sending a logged-out visitor to /login) are not user-started, so they
  // shouldn't steal focus from the skip link. Wait for a click or key press.
  useEffect(() => {
    function markInteracted() {
      userHasInteracted.current = true;
    }
    document.addEventListener("pointerdown", markInteracted, { once: true });
    document.addEventListener("keydown", markInteracted, { once: true });
    return () => {
      document.removeEventListener("pointerdown", markInteracted);
      document.removeEventListener("keydown", markInteracted);
    };
  }, []);

  // On a new page (not just new filters in the query string): start at the
  // top, and move focus to the content so keyboard and screen reader users
  // start there instead of at the link they used. Back/forward (POP) keeps
  // the browser's scroll position.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (navigationType !== "POP") window.scrollTo(0, 0);
    if (userHasInteracted.current)
      mainRef.current?.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return (
    <div className="layout">
      <a className="layout-skip-link" href="#main">
        Skip to content
      </a>
      <NavBar />
      <main id="main" ref={mainRef} className="layout-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="layout-footer">
        <p>
          Dorm Gourmet · CS5610 Web Development, Northeastern University ·{" "}
          <a href="https://github.com/jbowen999/Dorm-Gourmet" rel="noreferrer">
            Source on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
