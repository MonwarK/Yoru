import { describe, expect, it } from "vitest";
import { safeRedirect, suggestHandle, validateProfile } from "./profile-fields";

describe("safeRedirect", () => {
  it("keeps same-site paths", () => {
    expect(safeRedirect("/watchlist?genre=Action")).toBe("/watchlist?genre=Action");
    expect(safeRedirect("http://localhost:3000/friends", "/", "http://localhost:3000")).toBe("/friends");
  });

  it("refuses other sites and protocol-relative URLs", () => {
    expect(safeRedirect("https://evil.example/phish")).toBe("/");
    expect(safeRedirect("//evil.example/phish")).toBe("/");
    expect(safeRedirect("javascript:alert(1)")).toBe("/");
    expect(safeRedirect(null, "/home")).toBe("/home");
  });
});

describe("validateProfile", () => {
  it("normalises the handle and checks lengths", () => {
    const result = validateProfile({ handle: " @Aki.AfterDark ", displayName: "Aki", favoriteGenre: "Fantasy" });
    expect(result).toEqual({ ok: true, value: { handle: "aki.afterdark", displayName: "Aki", favoriteGenre: "Fantasy" } });
    expect(validateProfile({ handle: "no spaces", displayName: "" }).ok).toBe(false);
  });

  it("drops unknown genres", () => {
    const result = validateProfile({ handle: "aki", displayName: "Aki", favoriteGenre: "<script>" });
    expect(result.ok && result.value.favoriteGenre).toBeNull();
  });
});

describe("suggestHandle", () => {
  it("builds a valid handle from a name or email", () => {
    expect(suggestHandle("Aki Tanaka")).toBe("aki.tanaka");
    expect(suggestHandle("zoë@example.com")).toBe("zoe");
    expect(suggestHandle("!!")).toBe("");
  });
});
