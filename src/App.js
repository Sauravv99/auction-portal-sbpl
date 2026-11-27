// src/App.jsx
import React, { useEffect, useState, useCallback } from "react";
import { PlayerCard } from "./components/playerCards";
import PlayersCarousel from "./components/playerCarousel";
import "./App.css";
import PlayerGrid from "./components/playerGrid";
import HeaderComponent from "./header/header";
import { TeamSpendingGrid } from "./teamsGrid/teamsgrid";
import { HomeLogin } from "./loginHome/homelogin";
import AllTeamsComponent from "./allteams/allteamsComponent";
import FooterComponent from "./footer/footer";
import { PlayerSoldModal } from "./celebrations/auctionCelebration";

const LOGIN_KEY = "SBPL_LOGIN"; // ✅ localStorage key

export default function App() {
  const GIST_ID = process.env.REACT_APP_GIST_ID; // or read from env/server later
  const FILE_NAME = "players_list.json";
  // <script src="https://gist.github.com/Sauravv99/3aef8cf42a759ac222c3c4b7a13c90fb.js"></script>
  const GIST_API = `https://api.github.com/gists/${GIST_ID}`;
  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000"; // render URL in prod
  
  const [players, setPlayers] = useState(null); // parsed array
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(process.env.REACT_APP_GITHUB_TOKEN);
  const [viewMode, setViewMode] = useState("carousel");
  // const [showAuctionCelebration, setShowAuctionCelebration] = useState(false);

  const [lastSaveTime, setLastSaveTime] = useState(0);        // timestamp of last successful save
const [lastSoldPlayer, setLastSoldPlayer] = useState(null); // player to show in modal
const [showSoldModal, setShowSoldModal] = useState(false);


  // ✅ login state now synced with localStorage
  const [login, setLogin] = useState(false);

  const [showTeams, setshowTeams] = useState(false);
  const PURSE = 50000000;

  const TEAMS = [
    "KKR",
    // "CSK",
    "SSS",
    "RCB",
    // "Bombaywala 11",
    // "Director King - Srimali Warriors",
    "NT",
  ];

  const [teamStats, setTeamStats] = useState([]);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${GIST_API}?t=${Date.now()}`, {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
        }, // public read
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Gist fetch failed ${res.status}: ${txt}`);
      }
      const gist = await res.json();
      const file = gist.files && gist.files[FILE_NAME];
      if (!file) throw new Error(`${FILE_NAME} not found in gist`);
      const parsed = JSON.parse(file.content);
      const arr = Array.isArray(parsed) ? parsed : parsed.items ?? parsed;
      setPlayers(Array.isArray(arr) ? arr : []);
    } catch (err) {
      setError(err.message || String(err));
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, [GIST_API, FILE_NAME, token]);

  useEffect(() => {
    load();
  }, [load]);

  // ✅ on first mount, check localStorage for login
  useEffect(() => {
    const isLoggedIn = localStorage.getItem(LOGIN_KEY);
    if (isLoggedIn === "true") {
      setLogin(true);
    }
  }, []);

  // ✅ central login handler – always keeps state + localStorage in sync
  const handleLoginState = (value) => {
    if (value) {
      localStorage.setItem(LOGIN_KEY, "true");
      setLogin(true);
    } else {
      localStorage.removeItem(LOGIN_KEY);
      setLogin(false);
    }
  };

  // ✅ can be passed to a Logout button in HeaderComponent
  const handleLogout = () => {
    handleLoginState(false);
  };

 const formatINR = (value) =>
     `pts ${new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(value)}`;

  useEffect(() => {
    if (!players || players.length === 0) {
      const zeroStats = TEAMS.map((team) => ({
        team,
        spent: 0,
        remaining: PURSE,
        playersBought: 0,
      }));
      setTeamStats(zeroStats);
      return;
    }

    const spendMap = {};
    const countMap = {};

    TEAMS.forEach((team) => {
      spendMap[team] = 0;
      countMap[team] = 0;
    });

    players.forEach((player) => {
      if (player.Sold === "Yes" && spendMap.hasOwnProperty(player.Team)) {
        spendMap[player.Team] += Number(player.Price || 0);
        countMap[player.Team] += 1;
      }
    });

    const stats = TEAMS.map((team) => {
      const spent = spendMap[team] || 0;
      const bought = countMap[team] || 0;
      const remaining = PURSE - spent;

      return {
        team,
        spent,
        remaining,
        playersBought: bought,
      };
    });

    setTeamStats(stats);
  }, [players]);

function getLastUpdatedPlayerSinceLastSave(playersList, lastSaveTs) {
  const changedPlayers = (playersList || []).filter(
    (p) => p && p["last-updated"] && p["last-updated"] > lastSaveTs
  );

  if (changedPlayers.length === 0) return null;

  return changedPlayers.reduce((latest, curr) => {
    if (!latest) return curr;
    return curr["last-updated"] > latest["last-updated"] ? curr : latest;
  }, null);
}


  function updateItem(index, field, value) {
  setPlayers((prev) => {
    const copy = (prev || []).map((it) => ({ ...it }));

    if (copy[index]?.[field] !== value) {
      copy[index] = {
        ...copy[index],
        [field]: value,
        "last-updated": Date.now(),
      };
    }
    // console.log("copy",copy);
    return copy;
  });
}
// console.log("Renderinggggggggg")

  function addRow() {
    setPlayers((prev) => [
      ...(prev || []),
      {
        SrNo: (prev?.length ?? 0) + 1,
        Team: "",
        Submission: "",
        PlayerName: "",
        Address: "",
        DOB: "",
        Contact: "",
        Speciality: "",
        Fees: "",
      },
    ]);
  }

  function removeRow(index) {
    setPlayers((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((it, i) => ({ ...it, SrNo: i + 1 }))
    );
  }

  // save token locally (for local testing)
  // function saveTokenToLocal() {
  //   localStorage.setItem("GH_TOKEN", token);
  //   setToken(token);
  //   alert("Token saved to localStorage (demo only).");
  // }


  
async function mongoUpdatePlayers(playersArray) {
  const res = await fetch(`${API_BASE}/api/players`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(playersArray), // send whole array
  });

  if (!res.ok) throw new Error("Failed to update players");
  return res.json(); // updated array from backend
}

  // patch gist: update only the data file with new content
  // async function saveToGist() {
  //   setError(null);
  //   // validate items is JSON serializable
  //   let payload;
  //   try {
  //     payload = JSON.stringify(players, null, 2);
  //   } catch (err) {
  //     setError("Failed to serialize JSON: " + err.message);
  //     return;
  //   }

  //   if (!token) {
  //     setError(
  //       "Missing GH_TOKEN (store a PAT in localStorage or use a server endpoint)"
  //     );
  //     return;
  //   }

  //   setSaving(true);
  //   try {
  //     const patchBody = {
  //       files: {
  //         [FILE_NAME]: { content: payload },
  //       },
  //     };

  //     const res = await fetch(GIST_API, {
  //       method: "PATCH",
  //       headers: {
  //         Authorization: `token ${token}`,
  //         Accept: "application/vnd.github+json",
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(patchBody),
  //     });

  //     if (!res.ok) {
  //       const txt = await res.text();
  //       throw new Error(`Gist patch failed ${res.status}: ${txt}`);
  //     }

  //     const updated = await res.json();
  //     // read back the file content to refresh state (paranoid)
  //     const file = updated.files && updated.files[FILE_NAME];
  //     if (!file) throw new Error("Updated gist missing file in response");
  //     const parsedBack = JSON.parse(file.content);
  //     setPlayers(
  //       Array.isArray(parsedBack) ? parsedBack : parsedBack.items ?? parsedBack
  //     );
  //     alert("Saved to gist successfully.");
  //   } catch (err) {
  //     setError(err.message || String(err));
  //   } finally {

  //     try {
  //       setSaving(true);
  //       setError("");
  //       const updated = await mongoUpdatePlayers(players);
  //       setPlayers(updated); // refresh from backend (optional)
  //       alert("Players updated in MongoDB ✅");
  //     } catch (err) {
  //       console.error(err);
  //       setError("Failed to update players");
  //     } finally {
  //       setSaving(false);
  //     }
  
  //   }
  // }

  async function saveToGist() {
  setError(null);

  // validate items is JSON serializable
  let payload;
  try {
    payload = JSON.stringify(players, null, 2);
  } catch (err) {
    setError("Failed to serialize JSON: " + err.message);
    return;
  }

  if (!token) {
    setError(
      "Missing GH_TOKEN (store a PAT in localStorage or use a server endpoint)"
    );
    return;
  }

  let gistSaved = false;
  let mongoSaved = false;

  setSaving(true);
  // console.log("payload",payload);
  try {
    // ---------- Save to GitHub Gist ----------
    const patchBody = {
      files: {
        [FILE_NAME]: { content: payload },
      },
    };

    const res = await fetch(GIST_API, {
      method: "PATCH",
      headers: {
        Authorization: `token ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(patchBody),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Gist patch failed ${res.status}: ${txt}`);
    }

    const updated = await res.json();
    const file = updated.files && updated.files[FILE_NAME];
    if (!file) throw new Error("Updated gist missing file in response");

    const parsedBack = JSON.parse(file.content);
    setPlayers(
      Array.isArray(parsedBack) ? parsedBack : parsedBack.items ?? parsedBack
    );

    gistSaved = true;
  } catch (err) {
    setError(err.message || String(err));
  } finally {
    // ---------- Save to MongoDB ----------
    try {
      const updated = await mongoUpdatePlayers(players);
      setPlayers(updated); // refresh from backend
      mongoSaved = true;
    } catch (err) {
      console.error(err);
      setError("Failed to update players");
    } finally {
      setSaving(false);

      // ---------- Trigger celebration if BOTH saves succeeded ----------
     if (gistSaved && mongoSaved) {
        const player = getLastUpdatedPlayerSinceLastSave(players, lastSaveTime);
        // console.log("fetched updated player",player);
        // console.log(!(player?.Team == "Not Reserved"))
        if (player && !(player?.Team == "Not Reserved") ) {
          setLastSoldPlayer(player);
          setShowSoldModal(true);
        } else {
          // no changes since last save -> do NOT show modal
          console.log("No new updates since last save; skipping sold modal.");
        }

        setLastSaveTime(Date.now());
      }


    }
  }
}



  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;

  return (
    <div className={`app-container app-${viewMode}`}>
      {error && (
        <div style={{ color: "crimson", marginBottom: 12 }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {login ? (
        <>
          <HeaderComponent
            load={load}
            addRow={addRow}
            saveToGist={saveToGist}
            saving={saving}
            viewMode={viewMode}
            setViewMode={setViewMode}
            showTeams={showTeams}
            setshowTeams={setshowTeams}
            onLogout={handleLogout}
            players={players}
          />

          {!showTeams ? (
            <>
              {viewMode === "carousel" ? (
                <PlayersCarousel
                  players={players}
                  updateItem={updateItem}
                  removeRow={removeRow}
                  load={load}
                  addRow={addRow}
                  saveToGist={saveToGist}
                  saving={saving}
                  error={error}
                  viewMode={viewMode}
                  ChildComponent={PlayerCard}
                />
              ) : (
                <PlayerGrid
                  players={players}
                  updateItem={updateItem}
                  removeRow={removeRow}
                  load={load}
                  addRow={addRow}
                  saveToGist={saveToGist}
                  saving={saving}
                  error={error}
                  viewMode={viewMode}
                />
              )}
            </>
          ) : (
            <AllTeamsComponent players={players} />
          )}

          <div>
            <TeamSpendingGrid
              teamStats={teamStats}
              purse={PURSE}
              formatINR={formatINR}
            />
          </div>
        </>
      ) : (
        <>
          {players && (
            <HomeLogin
              players={players}
              setLogin={handleLoginState} // ✅ wrap setter so it updates storage too
            />
          )}
        </>
      )}
      {login ? <FooterComponent/> : ("")}
      <PlayerSoldModal
        open={showSoldModal}
        onClose={() => setShowSoldModal(false)}
        player={lastSoldPlayer}
      />
    </div>
  );
}

