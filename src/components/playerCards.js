// PlayerCard.jsx
import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./players.css";
import {
  AUCTION_TEAMS,
  PLAYER_BASE_PRICE,
} from "../utils/auctionRules";

function parseDOBString(dobStr) {
  // Accepts "DD-MM-YYYY" or "DD/MM/YYYY" or ISO "YYYY-MM-DD"
  if (!dobStr) return null;
  const dashParts = dobStr.split("-");
  const slashParts = dobStr.split("/");
  let day, month, year;

  if (dashParts.length === 3 && dashParts[0].length === 4) {
    // "YYYY-MM-DD"
    year = parseInt(dashParts[0], 10);
    month = parseInt(dashParts[1], 10);
    day = parseInt(dashParts[2], 10);
  } else if (dashParts.length === 3) {
    // "DD-MM-YYYY"
    day = parseInt(dashParts[0], 10);
    month = parseInt(dashParts[1], 10);
    year = parseInt(dashParts[2], 10);
  } else if (slashParts.length === 3) {
    // "DD/MM/YYYY"
    day = parseInt(slashParts[0], 10);
    month = parseInt(slashParts[1], 10);
    year = parseInt(slashParts[2], 10);
  } else {
    const d = new Date(dobStr);
    if (!isNaN(d)) {
      return d;
    }
    return null;
  }

  if ([day, month, year].some((v) => Number.isNaN(v))) return null;
  return new Date(year, month - 1, day);
}

function calculateAgeFromDOBString(dobStr) {
  const dob = parseDOBString(dobStr);
  if (!dob || Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function PlayerCard({
  player = {},
  index = 0,
  onChange,
  onRemove,
  viewMode,
  saveToGist,
}) {
  const TEAM_NAMES = {
    KKR: "Kalash Knight Riders",
    // CSK: "Central Super Kings",
    SSS: "Shrimali Super Strikers",
    RCB: "Royal Challengers Brahmin",
    // "Bombaywala 11": "Bombaywala 11",
    // "Director King - Srimali Warriors": "Director King - Srimali Warriors",
    NT: "Nagpur Titans",
    "Not Reserved": "Not Reserved",
  };

  const age = calculateAgeFromDOBString(player.DOB);

  const isReserved =
    player.Reserved === true ||
    player.Reserved === "Yes" ||
    player.Reserved === "true";

  const isSold = String(player.Sold || "").toLowerCase() === "yes";

  function soldPlayer(idx) {
    if (isReserved) return;
    if (isSold) {
      onChange(idx, "Sold", "No");
    } else {
      onChange(idx, "Sold", "Yes");
    }
  }

  function toLowerNoSpace(text) {
    if (typeof text !== "string") return "";
    return text.toLowerCase().replace(/\s+/g, "");
  }

  let playerImage;
  try {
    playerImage = player.Image
      ? require(`../assests/playerImages/image-${toLowerNoSpace(
          player.PlayerName
        )}.jpg`)
      : require(`../assests/images/default-img.png`);
  } catch (e) {
    playerImage = require(`../assests/images/default-img.png`);
  }

  const savedPrice = Number(player.Price);
  const currentPrice =
    Number.isSafeInteger(savedPrice) && savedPrice >= PLAYER_BASE_PRICE
      ? savedPrice
      : PLAYER_BASE_PRICE;

  const handlePriceChange = (val) => {
    const n = Number(val);
    if (!Number.isSafeInteger(n) || n < PLAYER_BASE_PRICE) {
      onChange(index, "Price", PLAYER_BASE_PRICE);
    } else {
      onChange(index, "Price", n);
    }
  };

  const adjustPrice = (delta) => {
    const next = currentPrice + delta;
    onChange(index, "Price", next);
  };

  // Status pill label + style
  const statusLabel = isReserved
    ? "Reserved"
    : isSold
    ? "Sold"
    : "In Auction";

  const statusClass = isReserved
    ? "status-pill-reserved"
    : isSold
    ? "status-pill-sold"
    : "status-pill-live";

  return (
    <div
      className={`player-card player-card-${viewMode} auction-card rounded-3 border`}
    >
      <div className="auction-card-layout">
        {/* LEFT: PLAYER INFO */}
        <div className="auction-player-info">
          <div className="auction-player-header d-md-flex">
            <div className="auction-avatar-wrapper">
              <img
                src={playerImage}
                alt={player.PlayerName}
                className="player-image"
              />
            </div>

            <div className="auction-player-text">
              <div className="auction-name-row">
                <h2 className="auction-player-name mb-0">
                  {player.PlayerName || "Unnamed Player"}
                </h2>
                {statusLabel != "In Auction" &&
                <span className={`status-pill ${statusClass}`}>
                    {statusLabel}
                  </span>
                }
              </div>
              <div className="auction-team-line">
                <span className="team-name-class">
                  {TEAM_NAMES[player.Team] || "—"}
                </span>
              </div>
              <div className="auction-meta-row">
                <span className="auction-meta-chip">
                  Age: {age !== null ? `${age} yrs` : "—"}
                </span>
                <span className="auction-meta-chip">
                  Role: {player.Speciality || "—"}
                </span>
              </div>

              <div className="auction-bio-grid">
                <div className="auction-field">
                  <label className="auction-label">Contact</label>
                  <div className="auction-field-value">
                    {player.Contact || "—"}
                  </div>
                </div>
                <div className="auction-field">
                  <label className="auction-label">Speciality</label>
                  <div className="auction-field-value address-field">
                    {player.Speciality || "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: LIVE AUCTION PANEL */}
        <div className="auction-bid-panel">
          <div className="auction-bid-header">
            <span className="auction-bid-label">Live Bid Panel</span>

            {/* Latest Bid chip with animation */}
            {!isReserved && (
              <div className="latest-bid-chip">
                Latest Bid: <span className="latest-bid-value">{currentPrice.toLocaleString("en-IN")}</span> pts
              </div>
            )}
          </div>

          {isReserved ? (
            <p className="not-available mt-2">
              This player is not available for auction as they are reserved by{" "}
              <strong>{TEAM_NAMES[player.Team] || player.Team}</strong>.
            </p>
          ) : (
            <>
              {/* Current bid display + quick increments */}
              <div className="auction-price-section">
                <div className="auction-price-display">
                  <span className="price-label">Current Bid</span>
                  <div className="price-value-row">
                    <span className="price-prefix">pts</span>
                    <input
                      type="number"
                      className="price-input"
                      min={PLAYER_BASE_PRICE}
                      step="1"
                      value={currentPrice}
                      onChange={(e) => handlePriceChange(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auction-quick-bids">
                  <span className="quick-bid-label">Quick Bids</span>
                  <div className="quick-bid-buttons">
                     <button
                      type="button"
                      className="quick-bid-btn"
                      onClick={() => adjustPrice(500000)}
                    >
                      +5L
                    </button>
                    <button
                      type="button"
                      className="quick-bid-btn"
                      onClick={() => adjustPrice(1000000)}
                    >
                      +10L
                    </button>
                    <button
                      type="button"
                      className="quick-bid-btn"
                        onClick={() => adjustPrice(PLAYER_BASE_PRICE)}
                    >
                      +20L
                    </button>
                    <button
                      type="button"
                      className="quick-bid-btn"
                      onClick={() => adjustPrice(5000000)}
                    >
                      +50L
                    </button>
                    <button
                      type="button"
                      className="quick-bid-btn"
                      onClick={() => adjustPrice(6000000)}
                    >
                      +60L
                    </button>
                    <button
                      type="button"
                      className="quick-bid-btn subtle"
                      onClick={() => handlePriceChange(PLAYER_BASE_PRICE)}
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* Team + Sold toggle */}
              <div className="auction-controls-row">
                <div className="auction-team-select-wrap">
                  <label className="auction-label">Team</label>
                  <select
                    className="form-select form-select-sm auction-team-select"
                    value={player.Team ?? ""}
                    onChange={(e) =>
                      onChange(index, "Team", e.target.value)
                    }
                  >
                    <option value="">Select Team</option>
                    <option value="Not Reserved">Not Reserved</option>
                    {/* <option value="Bombaywala 11">Bombaywala 11</option> */}
                    {/* <option value="CSK">Central Super Kings</option> */}
                    {AUCTION_TEAMS.map((team) => (
                      <option key={team} value={team}>
                        {TEAM_NAMES[team]}
                      </option>
                    ))}
                    {/* <option value="Director King - Srimali Warriors"> Director King - Srimali Warriors </option> */}
                  </select>
                </div>

                <div className="auction-sold-toggle-wrap">
                  <label className="auction-label">&nbsp;</label>
                  <button
                    type="button"
                    className={`sold-toggle-btn ${
                      isSold ? "sold-on" : "sold-off"
                    }`}
                    onClick={() => soldPlayer(index)}
                  >
                    {isSold ? "Mark Unsold" : "Mark as Sold"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
