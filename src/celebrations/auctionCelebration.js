


    // PlayerSoldModal.jsx
import React, { useEffect, useRef } from "react";
import "./auctionCelebration.css";
import soldSound from "../assests/sound/sold-music.mp3"; // same sound file
import { PLAYER_BASE_PRICE } from "../utils/auctionRules";

export function PlayerSoldModal({ open, onClose, player }) {

  
  const TEAM_NAMES = {
    KKR: "Kalash Knight Riders",
    // CSK: "Central Super Kings",
    SSS: "Shrimali Super Strikers",
    RCB: "Royal Challengers Brahmin",
    // "Bombaywala 11": "Bombaywala 11",
    // "Director King - Srimali Warriors": "Director King - Srimali Warriors",
    "NT": "Nagpur Titans",
  };
  
  const audioRef = useRef(null);

  useEffect(() => {
    if (!open || !player || !audioRef.current) return;

    audioRef.current.currentTime = 0;
    const p = audioRef.current.play();
    if (p && p.catch) {
      p.catch((err) => console.warn("Audio play blocked:", err));
    }
  }, [open, player]);

  useEffect(() => {
    if (open || !audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  }, [open]);

  // (You disabled auto-close; leaving this hook to keep signature)
  useEffect(() => {
    if (!open) return;
    // const t = setTimeout(() => onClose?.(), 10000);
    // return () => clearTimeout(t);
  }, [open, onClose]);

  const formatINR = (value) =>
    `${new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(value)}`;

  function toLowerNoSpace(text) {
    if (typeof text !== "string") return "";
    return text.toLowerCase().replace(/\s+/g, "");
  }

  if (!open || !player) return null;

  const playerName = player.PlayerName || player.name || "Unknown Player";
  const teamName = TEAM_NAMES[player.Team] || TEAM_NAMES[player.Team]  || "Unknown Team";
  const basePrice = PLAYER_BASE_PRICE;
  const soldPrice = player.Price || player.FinalBid || player.finalBid || null;

  // safer image resolution
  let imageUrl = null;
  if (player.Image || player.PlayerName) {
    try {
      imageUrl = require(`../assests/playerImages/image-${toLowerNoSpace(
        player.PlayerName
      )}.jpg`);
    } catch (e) {
      imageUrl = null;
    }
  }

  const role = player.Speciality || player.role || "";

  return (
    <div className="ps-overlay">
      <audio ref={audioRef} src={soldSound} preload="auto" />

      <div className="ps-modal">
        <div className="ps-bg-blur" />

        {/* Header strip */}
        <div className="ps-header">
          <div className="ps-header-left">
            <span className="ps-league-pill">SBPL 2027</span>
            <span className="ps-header-title">Player's Deal Confirmed</span>
          </div>
          <button className="ps-close-icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="ps-divider" />

        {/* Main layout */}
        <div className="ps-content">
          {/* Left: Player card */}
          <div className="ps-player-card">
            <div className="ps-player-photo-wrapper">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={playerName}
                  className="ps-player-photo"
                />
              ) : (
                <div className="ps-player-placeholder">
                  <span>{playerName.charAt(0)}</span>
                </div>
              )}

              <div className="ps-sold-badge">
                <span>SOLD</span>
              </div>
            </div>

            <div className="ps-player-meta">
              <h2 className="ps-player-name">{playerName}</h2>
              {role && <span className="ps-player-role">{role}</span>}
            </div>
          </div>

          {/* Right: Transfer details */}
          <div className="ps-transfer-panel">
            <div className="ps-transfer-main">
              <span className="ps-transfer-label">Player Sold To</span>
              <h3 className="ps-team-name">{teamName}</h3>
              <p className="ps-transfer-sub">
                Latest bid locked in. Squad updated on your Auction Dashboard.
              </p>
            </div>

            <div className="ps-pricing-row">
              <div className="ps-price-box">
                <span className="ps-price-label">Base Price</span>
                <span className="ps-price-value">
                  {basePrice ? `${formatINR(basePrice)} pts` : "N/A"}
                </span>
              </div>
              <div className="ps-price-box ps-price-box-primary">
                <span className="ps-price-label">Final Bid</span>
                <span className="ps-price-value">
                  {soldPrice ? `${formatINR(soldPrice)} pts` : "Not disclosed"}
                </span>
              </div>
            </div>

            <div className="ps-meta-row">
              <div className="ps-meta-item">
                <span className="ps-meta-label">Auction</span>
                <span className="ps-meta-value">SBPL 2027</span>
              </div>
              <div className="ps-meta-item">
                <span className="ps-meta-label">Status</span>
                <span className="ps-meta-value ps-meta-success">
                  Confirmed
                </span>
              </div>
            </div>

            <div className="ps-ticker">
              <div className="ps-ticker-inner">
                <span>
                  LIVE AUCTION • PLAYER SOLD TO {teamName.toUpperCase()} • FINAL
                  BID LOCKED • SQUAD UPDATED •{" "}
                </span>
                <span>
                  SBPL 2027 • NEXT PLAYER ON THE BLOCK • LIVE BIDDING CONTINUES •{" "}
                </span>
              </div>
            </div>

            <button className="ps-cta-btn" onClick={onClose}>
              Back to Auction Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
