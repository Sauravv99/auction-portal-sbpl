import {
  AUCTION_TEAMS,
  calculateMaxBid,
  calculateTeamStats,
  PLAYER_BASE_PRICE,
  SQUAD_SIZE,
  TEAM_PURSE,
  validateAuctionUpdate,
} from "./auctionRules";

describe("auction rules", () => {
  test("uses four teams, a 5cr purse, a 20L base price, and seven-player squads", () => {
    expect(AUCTION_TEAMS).toEqual(["KKR", "SSS", "RCB", "NT"]);
    expect(TEAM_PURSE).toBe(50000000);
    expect(PLAYER_BASE_PRICE).toBe(2000000);
    expect(SQUAD_SIZE).toBe(7);
    expect(calculateMaxBid(TEAM_PURSE, 0)).toBe(38000000);
    expect(calculateMaxBid(TEAM_PURSE - 6 * PLAYER_BASE_PRICE, 6)).toBe(
      TEAM_PURSE - 6 * PLAYER_BASE_PRICE
    );
    expect(calculateMaxBid(TEAM_PURSE, 7)).toBe(0);
    expect(calculateMaxBid(3000000, 5)).toBe(0);
  });

  test("marks a player sold at base price when no bid has been entered", () => {
    const players = [{ Team: "KKR", Price: 0, Sold: "No" }];

    expect(validateAuctionUpdate(players, 0, "Sold", "Yes")).toEqual({
      player: { Team: "KKR", Price: PLAYER_BASE_PRICE, Sold: "Yes" },
    });
    expect(calculateTeamStats([{ Team: "KKR", Price: 0, Sold: "Yes" }])[0]).toMatchObject({
      spent: PLAYER_BASE_PRICE,
      remaining: TEAM_PURSE - PLAYER_BASE_PRICE,
      playersBought: 1,
    });
  });

  test("clears the team assignment when a sold player is marked unsold", () => {
    const players = [{ Team: "KKR", Price: 5000000, Sold: "Yes" }];

    expect(validateAuctionUpdate(players, 0, "Sold", "No")).toEqual({
      player: { Team: "Not Reserved", Price: 5000000, Sold: "No" },
    });
  });

  test("rejects bids below base price, over the protected max bid, and sales without an eligible team", () => {
    const player = { Team: "KKR", Price: PLAYER_BASE_PRICE, Sold: "No" };
    const fullSquad = Array.from({ length: SQUAD_SIZE }, () => ({
      Team: "KKR",
      Price: PLAYER_BASE_PRICE,
      Sold: "Yes",
    }));

    expect(validateAuctionUpdate([player], 0, "Price", 1000000).error).toMatch(/minimum bid/i);
    expect(
      validateAuctionUpdate([{ ...player, Price: 38000001 }], 0, "Sold", "Yes").error
    ).toMatch(/maximum bid/i);
    expect(validateAuctionUpdate([{ ...player, Team: "" }], 0, "Sold", "Yes").error).toMatch(
      /select one of the four/i
    );
    expect(
      validateAuctionUpdate([...fullSquad, player], SQUAD_SIZE, "Sold", "Yes").error
    ).toMatch(/completed its 7-player squad/i);
  });
});
