import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the API client singleton so the endpoint functions can be tested in
// isolation, asserting the exact request shape they send (mirrors the way
// auth.test.ts asserts request details).
const requestMock = vi.fn();
const postMock = vi.fn();

vi.mock("../src/api/client.js", () => ({
  getClient: () => ({ request: requestMock, post: postMock }),
}));

import { setChoreStars } from "../src/api/endpoints/chores.js";
import { addRewardPoints } from "../src/api/endpoints/rewards.js";
import { MAX_STARS, starsDelta } from "../src/utils/stars.js";

describe("stars", () => {
  beforeEach(() => {
    requestMock.mockReset();
    postMock.mockReset();
  });

  describe("starsDelta", () => {
    it("keeps the amount positive when granting", () => {
      expect(starsDelta(3, "grant")).toBe(3);
    });

    it("negates the amount when deducting", () => {
      expect(starsDelta(3, "deduct")).toBe(-3);
    });

    it("MAX_STARS is a positive integer bound", () => {
      expect(Number.isInteger(MAX_STARS)).toBe(true);
      expect(MAX_STARS).toBeGreaterThan(0);
    });
  });

  describe("setChoreStars", () => {
    it("PATCHes the chore with a flat reward_points body", async () => {
      requestMock.mockResolvedValue({
        data: { type: "chore", id: "42", attributes: { summary: "Dishes", reward_points: 5 } },
      });

      const chore = await setChoreStars("42", 5);

      expect(requestMock).toHaveBeenCalledWith("/api/frames/{frameId}/chores/42", {
        method: "PATCH",
        body: { reward_points: 5 },
      });
      expect(chore.attributes.reward_points).toBe(5);
    });

    it("sends 0 to clear the reward", async () => {
      requestMock.mockResolvedValue({
        data: { type: "chore", id: "42", attributes: { summary: "Dishes", reward_points: 0 } },
      });

      await setChoreStars("42", 0);

      expect(requestMock).toHaveBeenCalledWith("/api/frames/{frameId}/chores/42", {
        method: "PATCH",
        body: { reward_points: 0 },
      });
    });
  });

  describe("addRewardPoints", () => {
    it("POSTs category_ids and a positive points value when granting", async () => {
      postMock.mockResolvedValue([
        { category_id: 14, current_point_balance: 3, lifetime_points_earned: 3 },
      ]);

      await addRewardPoints(["14"], starsDelta(3, "grant"));

      expect(postMock).toHaveBeenCalledWith("/api/frames/{frameId}/reward_points", {
        category_ids: ["14"],
        points: 3,
      });
    });

    it("POSTs a negative points value when deducting", async () => {
      postMock.mockResolvedValue([
        { category_id: 14, current_point_balance: 0, lifetime_points_earned: 3 },
      ]);

      await addRewardPoints(["14"], starsDelta(2, "deduct"));

      expect(postMock).toHaveBeenCalledWith("/api/frames/{frameId}/reward_points", {
        category_ids: ["14"],
        points: -2,
      });
    });
  });
});
