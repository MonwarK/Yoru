import { describe, expect, it } from "vitest";
import { detectAvatarType, safeAvatarUrl } from "./avatar";

const bytes = (...values: number[]) => new Uint8Array(values);

describe("detectAvatarType", () => {
  it("recognises PNG, JPEG and WebP by their signatures", () => {
    expect(detectAvatarType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0))).toBe("image/png");
    expect(detectAvatarType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(detectAvatarType(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50))).toBe("image/webp");
  });

  it("rejects anything else, including SVG, GIF and empty files", () => {
    expect(detectAvatarType(new TextEncoder().encode("<svg xmlns="))).toBeNull();
    expect(detectAvatarType(new TextEncoder().encode("GIF89a"))).toBeNull();
    expect(detectAvatarType(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x41, 0x56, 0x49, 0x20))).toBeNull(); // RIFF AVI
    expect(detectAvatarType(bytes())).toBeNull();
  });
});

describe("safeAvatarUrl", () => {
  const base = "https://abc.supabase.co";
  const good = `${base}/storage/v1/object/public/avatars/user_1/pic.webp`;

  it("keeps URLs in this project's avatars bucket", () => {
    expect(safeAvatarUrl(good, base)).toBe(good);
    expect(safeAvatarUrl(good, `${base}/`)).toBe(good);
  });

  it("drops other hosts, other buckets, traversal and empty values", () => {
    expect(safeAvatarUrl("https://evil.example/storage/v1/object/public/avatars/user_1/a.png", base)).toBeNull();
    expect(safeAvatarUrl(`${base}/storage/v1/object/public/other/user_1/a.png`, base)).toBeNull();
    expect(safeAvatarUrl(`${base}/storage/v1/object/public/avatars/../other/a.png`, base)).toBeNull();
    expect(safeAvatarUrl(null, base)).toBeNull();
    expect(safeAvatarUrl(good, undefined)).toBeNull();
  });
});
