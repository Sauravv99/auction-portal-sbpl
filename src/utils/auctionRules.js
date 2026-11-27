export const AUCTION_TEAMS = ["KKR", "SSS", "RCB", "NT"];
export const TEAM_PURSE = 50000000;
export const PLAYER_BASE_PRICE = 2000000;
export const SQUAD_SIZE = 7;

const isReserved = (player) =>
  player?.Reserved === true ||
  player?.Reserved === "Yes" ||
  player?.Reserved === "true";

const isSold = (player) => String(player?.Sold || "").toLowerCase() === "yes";

function getCommittedPrice(player) {
  const price = Number(player?.Price);
  return Number.isFinite(price) && price >= PLAYER_BASE_PRICE
    ? price
    : PLAYER_BASE_PRICE;
}

export function calculateMaxBid(remaining, playersBought) {
  const remainingSlots = Math.max(SQUAD_SIZE - playersBought, 0);
  if (remainingSlots === 0) return 0;

  const futureSlots = remainingSlots - 1;
  const maxBid = remaining - futureSlots * PLAYER_BASE_PRICE;
  return maxBid >= PLAYER_BASE_PRICE ? maxBid : 0;
}

export function calculateTeamStats(players = []) {
  return AUCTION_TEAMS.map((team) => {
    const teamPlayers = players.filter(
      (player) => player?.Team === team && isSold(player)
    );
    const spent = teamPlayers.reduce(
      (total, player) => total + getCommittedPrice(player),
      0
    );

    return {
      team,
      spent,
      remaining: TEAM_PURSE - spent,
      playersBought: teamPlayers.length,
    };
  });
}

export function validateAuctionUpdate(players, index, field, value) {
  const player = players?.[index];
  if (!player) {
    return { error: "Could not update this player. Reload the auction and try again." };
  }

  if (field === "Sold" && String(value).toLowerCase() === "yes") {
    if (isReserved(player)) {
      return { error: "Reserved players cannot be sold in the auction." };
    }
    if (!AUCTION_TEAMS.includes(player.Team)) {
      return { error: "Select one of the four auction teams before marking a player sold." };
    }

    const teamStats = calculateTeamStats(players).find(
      (stats) => stats.team === player.Team
    );
    const alreadySold = isSold(player);
    const playersBought = teamStats.playersBought - (alreadySold ? 1 : 0);
    const remaining = teamStats.remaining + (alreadySold ? getCommittedPrice(player) : 0);
    if (playersBought >= SQUAD_SIZE) {
      return { error: `${player.Team} has already completed its ${SQUAD_SIZE}-player squad.` };
    }

    const currentPrice = Number(player.Price);
    const price =
      Number.isSafeInteger(currentPrice) && currentPrice >= PLAYER_BASE_PRICE
        ? currentPrice
        : PLAYER_BASE_PRICE;
    const maxBid = calculateMaxBid(remaining, playersBought);
    if (price > maxBid) {
      return {
        error: `This bid exceeds ${player.Team}'s maximum bid of ${maxBid.toLocaleString("en-IN")} pts.`,
      };
    }

    return {
      player: { ...player, Price: price, Sold: "Yes" },
    };
  }

  if (field === "Sold" && String(value).toLowerCase() === "no") {
    return {
      player: { ...player, Sold: "No", Team: "Not Reserved" },
    };
  }

  if (field === "Price") {
    const price = Number(value);
    if (!Number.isSafeInteger(price) || price < PLAYER_BASE_PRICE) {
      return {
        error: `The minimum bid is ${PLAYER_BASE_PRICE.toLocaleString("en-IN")} pts.`,
      };
    }

    if (AUCTION_TEAMS.includes(player.Team)) {
      const otherPlayers = players.filter((_, playerIndex) => playerIndex !== index);
      const teamStats = calculateTeamStats(otherPlayers).find(
        (stats) => stats.team === player.Team
      );
      const maxBid = calculateMaxBid(teamStats.remaining, teamStats.playersBought);
      if (price > maxBid) {
        return {
          error: `This bid exceeds ${player.Team}'s maximum bid of ${maxBid.toLocaleString("en-IN")} pts.`,
        };
      }
    }
  }

  if (field === "Team" && isSold(player)) {
    return { error: "Mark this player unsold before changing their team." };
  }

  return { player: { ...player, [field]: value } };
}
