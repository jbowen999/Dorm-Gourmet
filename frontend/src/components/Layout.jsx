import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./NavBar.jsx";
import "./Layout.css";

export default function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const previousPath = useRef(pathname);

  // After client-side navigation, move focus to the new page's content so
  // keyboard and screen reader users start there instead of at the old link.
  // Only the path counts: changing filters (the query string) keeps focus put,
  // and the first load leaves focus alone so the skip link comes first.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainRef.current?.focus();
  }, [pathname]);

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
