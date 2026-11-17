import { useState } from "react";
import sbplLogo from "../assests/images/sbpl-logo-1.jpg";
import sauravAvatar from "../assests/images/saurav.jpg"
import ReservedTeamsCarousel from "../reservedteams/reservedteamsCarousel";
import "./homelogin.css";

export function HomeLogin({ players, setLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const STATIC_PASSWORD = "sbplauction2027";

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!password.trim()) {
      setError("Please enter the password");
      setSuccess(false);
      return;
    }

    if (password === STATIC_PASSWORD) {
      setError("");
      setSuccess(true);
      setTimeout(() => setLogin(true), 400);
    } else {
      setError("Incorrect password. Please try again.");
      setSuccess(false);
    }
  };

  return (
    <div className="split-landing">
      {/* LEFT PANEL */}
      <section className="split-left">
        <img src={sbplLogo} alt="SBPL Logo" className="split-logo" />

        <div className="auction-heading">
          <span className="auction-badge">SBPL 2026</span>
          <h1 className="auction-title">
            SBPL <span>AUCTION DAY</span>
          </h1>
          <p className="auction-desc">
            The hammer is set and the war rooms are ready. Witness the SBPL 2026
            Player Auction unfold live as teams battle to build their squads.
          </p>
        </div>

        {/* LOGIN */}
        <form className="split-login" onSubmit={handleSubmit}>
          <input
            type="password"
            className={`login-input ${
              error ? "input-error" : success ? "input-success" : ""
            }`}
            placeholder="Enter auction password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <div className="login-error">{error}</div>}
          {success && <div className="login-success">Access granted ✅</div>}

          <button type="submit" className="login-btn">
            Enter Live Auction
          </button>
        </form>

        <div className="login-note">
          Authorized access for organizing committee only.
        </div>
      </section>

      {/* RIGHT PANEL */}
      <section className="split-right">
        <div className="carousel-wrapper">
          <h3 className="carousel-title">Reserved Squads Preview</h3>
          <p className="carousel-subtitle">
            A glimpse of team cores before the live bidding begins.
          </p>

          <ReservedTeamsCarousel
            players={players}
            carouselId="reservedTeamsCarousel"
          />
        </div>
        <div>

           <section className="landing-meta home-landing-meta mt-4">
        {/* Your credit block */}
        <div className="meta-designer-card">
          <div className="meta-designer-left">
            <div className="meta-avatar">
              <img src={sauravAvatar} alt="Saurav Nitin Trivedi" />
            </div>
            <div className="meta-text">
              <span className="meta-label">Designed &amp; Developed by</span>
              <span className="meta-name">Saurav Nitin Trivedi</span>
            </div>
          </div>
        </div>

        <div className="meta-divider mt-md-3 mt-1" />

        {/* Organizers */}
        <div className="meta-organizers mt-3">
          <div className="meta-title">Organizing Committee</div>
          <ul className="meta-list">
            <li className="organizer-pill">Umendra Trivedi</li>
            <li className="organizer-pill">Uday Vyas</li>
            <li className="organizer-pill">Nitin Trivedi</li>
            <li className="organizer-pill">Satish Dave</li>
            <li className="organizer-pill">Kishan Dave</li>
            <li className="organizer-pill">Dilip Trivedi</li>
            <li className="organizer-pill">Pankaj Trivedi</li>
            <li className="organizer-pill">Rahul Joshi</li>
          </ul>
        </div>
      </section>
        </div>
      </section>
    </div>
  );
}

export default HomeLogin;
