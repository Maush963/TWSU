import { describe, expect, it } from "vitest";
import { isJson, isSameOrigin } from "./request-guard";

const h = (init: Record<string, string>) => new Headers(init);

describe("isSameOrigin", () => {
  it("acepta el mismo host y rechaza otro", () => {
    expect(isSameOrigin(h({ origin: "https://a.com", host: "a.com" }))).toBe(true);
    expect(isSameOrigin(h({ origin: "https://evil.com", host: "a.com" }))).toBe(false);
  });
  it("usa x-forwarded-host si existe", () => {
    expect(isSameOrigin(h({ origin: "https://a.com", host: "internal", "x-forwarded-host": "a.com" }))).toBe(true);
  });
  it("rechaza un Origin inválido", () => {
    expect(isSameOrigin(h({ origin: "null", host: "a.com" }))).toBe(false);
  });
});

describe("isJson", () => {
  it("solo acepta application/json", () => {
    expect(isJson(h({ "content-type": "application/json; charset=utf-8" }))).toBe(true);
    expect(isJson(h({ "content-type": "text/plain" }))).toBe(false);
    expect(isJson(h({}))).toBe(false);
  });
});
