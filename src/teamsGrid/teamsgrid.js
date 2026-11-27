import kkrLogo from "../assests/images/KKR-logo.jpg";
import cskLogo from "../assests/images/CSK-logo.jpg";
import rcbLogo from "../assests/images/RCB-logo.jpg";
import bwLogo from "../assests/images/Bombaywala 11-logo.jpg";
import sssLogo from "../assests/images/SSS-logo.jpg";
import swLogo from "../assests/images/Director King - Srimali Warriors-logo.jpg";
import ntLogo from "../assests/images/Nagpur Titans-logo.jpg";
import "./teamsgrid.css";
import { calculateMaxBid, PLAYER_BASE_PRICE, SQUAD_SIZE } from "../utils/auctionRules";

export function TeamSpendingGrid({ teamStats, purse, formatINR }) {
 const TEAM_LOGOS = {
    KKR: kkrLogo,
    RCB: rcbLogo,
    SSS: sssLogo,
    // "Bombaywala 11": bwLogo,
    // "Director King - Srimali Warriors": swLogo,
    "NT": ntLogo,
  };

  const TEAM_NAMES = {
    KKR: "Kalash Knight Riders",
    // CSK: "Central Super Kings",
    SSS: "Shrimali Super Strikers",
    RCB:"Royal Challengers Brahmin",
    // "Bombaywala 11": "Bombaywala 11",
    // "Director King - Srimali Warriors": "Director King - Srimali Warriors",
    "NT": "Nagpur Titans",
  };

  const WARNING_THRESHOLD = 5000000; // 50L

  return (
    <div className="team-spending-wrapper">
      <h3 className="team-spending-title">Team Purse Summary</h3>

      <div className="team-spending-grid">
        {teamStats.map(({ team, spent, remaining, playersBought }) => {
          const isSquadComplete = playersBought >= SQUAD_SIZE;

          const maxBid = calculateMaxBid(remaining, playersBought);

          const isCritical = maxBid === PLAYER_BASE_PRICE && !isSquadComplete; // 🔴
          const isLowPurse = maxBid > 0 && maxBid < WARNING_THRESHOLD;         // 🟡

          const cardClasses = [
            "team-card",
            isSquadComplete ? "team-card-complete" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const badgeClasses = [
            "team-count-badge",
            isSquadComplete ? "team-count-complete" : "",
            isCritical ? "team-count-critical" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const completionPercent = Math.min(
            (playersBought / SQUAD_SIZE) * 100,
            100
          );

          return (
            <div key={team} className={cardClasses} aria-disabled={isSquadComplete}>
              {/* 🔴/normal badge – players bought */}
              <div className="team-progress-bar top">
                <div
                  className="team-progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <div className={badgeClasses}>{playersBought}</div>

              <div className="team-card-left">
                <div className="team-logo-circle">
                  <img
                    className="team-logos"
                    src={TEAM_LOGOS[team]}
                    alt={team}
                  />
                </div>
                <div className="team-info">
                  <div className="team-name">{TEAM_NAMES[team] || team}</div>
                  {/* 📊 Squad completion small text */}
                  <div className="team-squad-text">
                    Squad: {playersBought}/{SQUAD_SIZE}
                  </div>
                </div>
              </div>

              <div className="team-card-right">
                <div className="team-metric spent">
                  <span>Spent</span>
                  <strong>{formatINR(spent)}</strong>
                </div>

                <div className="team-metric remaining">
                  <span>Remaining</span>
                  <strong className="remaining-purse">
                    {formatINR(Math.max(remaining, 0))}
                  </strong>
                </div>
              </div>

              {/* 📊 Progress bar for squad completion */}
              {/* <div className="team-progress-bar">
                <div
                  className="team-progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div> */}

              {/* Max bid section */}
              <div className="team-maxbid-wrapper">
                {isSquadComplete ? (
                  <div className="team-maxbid squad-complete-text">
                    Squad Complete • Bidding Closed
                  </div>
                ) : (
                  <>
                    <div
                      className={
                        "team-maxbid" +
                        (isLowPurse ? " team-maxbid-warning" : "")
                      }
                    >
                      <span className="team-maxbid-label">Max Bid</span>
                      <strong className="team-maxbid-amount">
                        {formatINR(maxBid)}
                      </strong>
                    </div>
                    {isLowPurse && (
                      <div className="team-maxbid-subtext">
                        Low purse • Bid carefully
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
