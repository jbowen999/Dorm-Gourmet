import { Link } from "react-router-dom";
import { useDocumentTitle } from "../utils/useDocumentTitle.js";
import "./NotFound.css";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page not found</h1>
      <p className="page-intro">
        That page doesn&apos;t exist. It may have been moved or deleted.
      </p>
      <div className="button-row">
        <Link to="/recipes" className="btn">
          Browse recipes
        </Link>
        <Link to="/" className="btn btn-secondary">
          Go to the home page
        </Link>
      </div>
    </section>
  );
}
