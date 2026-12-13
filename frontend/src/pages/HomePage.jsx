import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import EquipmentBadge from "../components/EquipmentBadge.jsx";
import StarRating from "../components/StarRating.jsx";
import { EQUIPMENT } from "../constants/equipment.js";
import { useDocumentTitle } from "../utils/useDocumentTitle.js";
import "./HomePage.css";

const STEPS = [
  {
    title: "Pick your equipment",
    text: "Microwave, hot plate, mini-fridge, or nothing.",
  },
  { title: "Set time and budget", text: "Filter by max prep time and cost." },
  {
    title: "Check the reviews",
    text: "See if it worked for someone with your setup.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  // null until the first load finishes, so "No reviews yet" doesn't flash.
  const [recent, setRecent] = useState(null);
  const [recentError, setRecentError] = useState(false);
  useDocumentTitle("");

  useEffect(() => {
    const controller = new AbortController();
    api("/api/reviews?limit=3&sort=newest", { signal: controller.signal })
      .then((data) => setRecent(data.reviews))
      .catch((err) => {
        if (err.name !== "AbortError") setRecentError(true);
      });
    return () => controller.abort();
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/recipes?q=${encodeURIComponent(q)}` : "/recipes");
  }

  return (
    <div className="home">
      <section className="home-hero card" aria-labelledby="home-title">
        <p className="eyebrow">Cooking without a kitchen</p>
        <h1 id="home-title">
          Real recipes for a microwave, a hot plate, or a mini-fridge.
        </h1>
        <p className="page-intro">
          Every recipe lists the equipment it needs, how long it takes, and what
          it costs. Reviews tell you if it worked for someone with your setup.
        </p>

        <form className="home-search" role="search" onSubmit={handleSearch}>
          <label htmlFor="home-search-input" className="visually-hidden">
            Search recipes
          </label>
          <input
            id="home-search-input"
            type="search"
            placeholder="Search recipes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn">
            Search
          </button>
        </form>

        <h2 id="home-equipment-title" className="home-equipment-title">
          Or browse by what you have
        </h2>
        <ul className="home-equipment" aria-labelledby="home-equipment-title">
          {EQUIPMENT.map(({ value, label, icon }) => (
            <li key={value}>
              <Link
                className="home-equipment-link"
                to={`/recipes?equipment=${value}`}
              >
                <span aria-hidden="true">{icon}</span> {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-steps" aria-labelledby="home-steps-title">
        <h2 id="home-steps-title">How it works</h2>
        <ol>
          {STEPS.map(({ title, text }) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-recent" aria-labelledby="home-recent-title">
        <div className="home-recent-header">
          <h2 id="home-recent-title">Recently reviewed</h2>
          <Link to="/reviews">
            All reviews <span aria-hidden="true">›</span>
          </Link>
        </div>

        {recentError && (
          <p className="alert" role="alert">
            Couldn&apos;t load recent reviews.
          </p>
        )}

        {recent?.length === 0 && <p className="empty-state">No reviews yet.</p>}

        {recent?.length > 0 && (
          <ul>
            {recent.map((review) => (
              <li key={review._id} className="home-recent-card card">
                <h3 className="home-recent-title">
                  <Link to={`/reviews/${review._id}`}>
                    {review.recipeTitle}
                  </Link>
                </h3>
                <StarRating rating={review.rating} />
                <p className="home-recent-comment">“{review.comment}”</p>
                <div className="home-recent-meta">
                  {review.equipmentUsed.map((e) => (
                    <EquipmentBadge key={e} value={e} />
                  ))}
                  <span>by {review.authorName}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
