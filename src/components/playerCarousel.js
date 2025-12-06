import React, { useRef, useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./players.css";

export default function PlayersCarousel({
  players = [],
  updateItem,
  removeRow,
  viewMode,
  error,
  saveToGist,
  ChildComponent,
}) {
  const carouselId = "playersCarouselRC";
  const carouselRef = useRef(null);

  const [filter, setFilter] = useState("ALL"); // ALL | SOLD | UNSOLD | RESERVED
  const [search, setSearch] = useState("");

  // --- helpers to interpret status ---
  const isReservedTrue = (p) =>
    p?.Reserved === true ||
    p?.Reserved === "Yes" ||
    p?.Reserved === "true";

  const isReservedFalse = (p) => !isReservedTrue(p);

  const isSoldPlayer = (p) =>
    String(p?.Sold || "").toLowerCase() === "yes" && isReservedFalse(p);

  const isUnsoldPlayer = (p) =>
    String(p?.Sold || "").toLowerCase() === "no" && isReservedFalse(p);

  const isReservedPlayer = (p) => isReservedTrue(p);

  // --- derived filtered list WITHOUT mutating original players ---
  const filteredPlayersWithIndex = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return (players || [])
      .map((player, originalIndex) => ({ player, originalIndex }))
      .filter(({ player }) => {
        // filter by status
        if (filter === "SOLD" && !isSoldPlayer(player)) return false;
        if (filter === "UNSOLD" && !isUnsoldPlayer(player)) return false;
        if (filter === "RESERVED" && !isReservedPlayer(player)) return false;

        // search filter
        if (!normalizedSearch) return true;

        const haystack = `${player.PlayerName || ""} ${
          player.Team || ""
        } ${player.Speciality || ""} ${player["Sr No"] || ""}`
          .toLowerCase()
          .trim();

        return haystack.includes(normalizedSearch);
      });
  }, [players, filter, search]);

  // keep first item active whenever the filtered set changes
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const items = el.querySelectorAll(".carousel-item");
    items.forEach((it, i) => it.classList.toggle("active", i === 0));
  }, [filteredPlayersWithIndex.length]);

  const totalPlayers = players.length;
  const totalSold = players.filter(isSoldPlayer).length;
  const totalUnsold = players.filter(isUnsoldPlayer).length;
  const totalReserved = players.filter(isReservedPlayer).length;

  return (
    <div className="container p-4 players-carousel-wrapper">
      {error && <div className="alert alert-danger mb-3">{error}</div>}

      {/* Toolbar: filters + search */}
      <div className="carousel-toolbar mb-3 d-flex flex-column flex-md-row align-items-md-center gap-3">
        {/* Filter pills */}
        <div className="btn-group filter-pills" role="group">
          <button
            type="button"
            className={`btn btn-sm filter-pill ${
              filter === "ALL" ? "active" : ""
            }`}
            onClick={() => setFilter("ALL")}
          >
            All{" "}
            <span className="pill-count">{totalPlayers}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm filter-pill ${
              filter === "UNSOLD" ? "active" : ""
            }`}
            onClick={() => setFilter("UNSOLD")}
          >
            Unsold{" "}
            <span className="pill-count">{totalUnsold}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm filter-pill ${
              filter === "SOLD" ? "active" : ""
            }`}
            onClick={() => setFilter("SOLD")}
          >
            Sold{" "}
            <span className="pill-count">{totalSold}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm filter-pill ${
              filter === "RESERVED" ? "active" : ""
            }`}
            onClick={() => setFilter("RESERVED")}
          >
            Reserved{" "}
            <span className="pill-count">{totalReserved}</span>
          </button>
        </div>

        {/* Search */}
        <div className="flex-grow-1">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="search"
              className="form-control search-input-dark"
              placeholder="Search by player, team, or speciality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Carousel */}
      <div
        id={carouselId}
        className="carousel slide carousel-fade fancy-carousel"
        ref={carouselRef}
      >
        <div className="carousel-inner py-3">
          {totalPlayers === 0 && (
            <div className="text-center p-4 bg-dark-subtle rounded">
              No players. Click Add Row.
            </div>
          )}

          {totalPlayers > 0 && filteredPlayersWithIndex.length === 0 && (
            <div className="text-center p-4 empty-filter-msg rounded">
              No players match the selected filter/search.
            </div>
          )}

          {filteredPlayersWithIndex.map(({ player: p, originalIndex }, idx) => (
            <div
              key={p["Sr No"] ?? originalIndex}
              className={`carousel-item ${idx === 0 ? "active" : ""}`}
            >
              <div className="d-flex justify-content-center">
                <div style={{  width: "100%" }}>
                  {/* maxWidth: 900, */}
                  {/* IMPORTANT: pass originalIndex so updateItem still maps to the original players array */}
                  <ChildComponent
                    player={p}
                    index={originalIndex}
                    onChange={updateItem}
                    onRemove={removeRow}
                    viewMode={viewMode}
                    saveToGist={saveToGist}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPlayersWithIndex.length > 1 && (
          <>
            <button
              className="carousel-control-prev"
              type="button"
              data-bs-target={`#${carouselId}`}
              data-bs-slide="prev"
            >
              <span
                className="carousel-control-prev-icon bg-info rounded-circle p-2"
                aria-hidden="true"
              ></span>
              <span className="visually-hidden">Previous</span>
            </button>
            <button
              className="carousel-control-next"
              type="button"
              data-bs-target={`#${carouselId}`}
              data-bs-slide="next"
            >
              <span
                className="carousel-control-next-icon bg-info rounded-circle p-2"
                aria-hidden="true"
              ></span>
              <span className="visually-hidden">Next</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
