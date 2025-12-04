import React, { useEffect, useRef } from "react";
import "./auctionCelebration.css";
import soldSound from "../assests/sound/sold-music.mp3"; // adjust path if needed

export function AuctionSaveCelebration({ open, onClose }) {
  const audioRef = useRef(null);

  // Play sound when modal opens
  useEffect(() => {
    if (!open || !audioRef.current) return;

    audioRef.current.currentTime = 0;
    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn("Could not play sold sound:", err);
      });
    }
  }, [open]);

  // Stop sound when modal closes
  useEffect(() => {
    if (open || !audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  }, [open]);

  // Auto close after 10s (optional)
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => onClose?.(), 10000);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="auction-celebration-overlay">
      {/* Hidden audio element */}
      <audio ref={audioRef} src={soldSound} preload="auto" />

      {/* Background confetti */}
      <div className="confetti-layer confetti-layer-1" />
      <div className="confetti-layer confetti-layer-2" />

      <div className="auction-celebration-modal">
        <div className="modal-glass" />

        {/* Gavel icon circle */}
        <div className="gavel-wrapper">
          <div className="gavel-circle">
            <span className="gavel-icon">🔨</span>
            <span className="gavel-ping" />
          </div>
          <span className="gavel-label">Bid Closed</span>
        </div>

        {/* Main SOLD text */}
        <div className="sold-title-wrapper">
          <span className="sold-label-pill">Players Saved</span>
          <h1 className="sold-heading">
            PLAYER <span className="sold-gradient">SOLD</span>
          </h1>
          <p className="sold-subtext">
            Your <strong>Auction Dashboard</strong> has been updated with the
            latest squad changes.
          </p>
        </div>

        {/* Status row */}
        <div className="status-row">
          <div className="status-item status-success">
            <div className="status-dot" />
            <div className="status-text">
              <span className="status-label">Auction State</span>
              <span className="status-value">Saved Successfully</span>
            </div>
          </div>

          <div className="status-divider" />

          <div className="status-item">
            <div className="status-dot muted" />
            <div className="status-text">
              <span className="status-label">Next</span>
              <span className="status-value">Ready for next player</span>
            </div>
          </div>
        </div>

        {/* Bottom ticker */}
        <div className="ticker">
          <div className="ticker-inner">
            <span>🔥 LIVE AUCTION • PLAYER SOLD • SQUAD UPDATED • SBPL 2026 • </span>
            <span>BASE PRICE MET • FINAL BID LOCKED • TEAM SHEET REFRESHED • </span>
          </div>
        </div>

        {/* CTA */}
        <button className="auction-cta-btn" onClick={onClose}>
          Continue Auction
        </button>
      </div>
    </div>
  );
}
