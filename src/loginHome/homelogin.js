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
    <div className="auction-login-page">
      <main className="login-left-column">
        <section className="login-banner">
          <img
            src={sbplLogo}
            alt="SBPL Cricket Tournament 2027"
            className="login-banner-image"
          />
          <div className="login-banner-wash" />
          <div className="login-banner-copy">
            <span className="login-banner-kicker">Official tournament auction</span>
            <h1>Build your squad. Own the season.</h1>
            <p>SBPL 2027 Player Auction</p>
          </div>
          <div className="login-banner-stamp">
            <i className="bi bi-calendar-event" aria-hidden="true" />
            <span>02—03 JANUARY 2027</span>
          </div>
        </section>

        <section className="login-access-panel">
          <div className="login-access-kicker">
            <span className="login-live-dot" />
            ORGANIZER ACCESS
          </div>
          <h2>Enter the auction room</h2>
          <p className="login-access-description">
            Sign in to manage live bidding and build the teams for SBPL 2027.
          </p>

          <form className="split-login" onSubmit={handleSubmit}>
            <label className="login-password-label" htmlFor="auction-password">
              Auction password
            </label>
            <div className="login-password-field">
              <i className="bi bi-lock" aria-hidden="true" />
              <input
                id="auction-password"
                type="password"
                autoComplete="current-password"
                className={`login-input ${
                  error ? "input-error" : success ? "input-success" : ""
                }`}
                placeholder="Enter auction password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <div className="login-error">{error}</div>}
            {success && <div className="login-success">Access granted</div>}

            <button type="submit" className="login-btn">
              <span>Enter Live Auction</span>
              <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </button>
          </form>

          <div className="login-note">
            <i className="bi bi-shield-lock" aria-hidden="true" />
            Authorized access for organizing committee only.
          </div>
        </section>
      </main>

      <aside className="login-right-column">
        <section className="carousel-wrapper login-preview-panel">
          <div className="login-preview-heading">
            <div>
              <span className="login-section-kicker">TEAM WATCH</span>
              <h2 className="carousel-title">Reserved squads</h2>
              <p className="carousel-subtitle">
                Meet the team cores before live bidding begins.
              </p>
            </div>
            <span className="login-preview-icon">
              <i className="bi bi-shield" aria-hidden="true" />
            </span>
          </div>

          <ReservedTeamsCarousel
            players={players}
            carouselId="reservedTeamsCarousel"
          />
        </section>

        <section className="landing-meta home-landing-meta login-organizers">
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

          <div className="meta-organizers">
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
      </aside>
    </div>
  );
}

export default HomeLogin;
