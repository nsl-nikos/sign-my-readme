import { expect, test } from "vitest";
import { seal, unseal } from "../lib/session";
import { isLogin, safePath } from "../lib/site";

const user = { id: 5, login: "ana" };

test("a session opens again", () => {
  expect(unseal(seal(user))).toEqual(user);
});

test("a changed or old session doesnt", () => {
  const [text, signature] = seal(user).split(".");
  const changed = Buffer.from(JSON.stringify({ id: 1, login: "ana", until: Date.now() * 2 })).toString("base64url");
  expect(unseal(`${changed}.${signature}`)).toBeNull();
  expect(unseal(`${text}.`)).toBeNull();
  expect(unseal("junk")).toBeNull();
  expect(unseal(undefined)).toBeNull();
  expect(unseal(seal(user, Date.now() - 31 * 24 * 60 * 60 * 1000))).toBeNull();
});

test.each([
  ["/u/ana", "/u/ana"],
  ["/u/ana?x=1", "/u/ana?x=1"],
  ["//evil.com", "/me"],
  ["/\\evil.com", "/me"],
  ["https://evil.com", "/me"],
  ["javascript:alert(1)", "/me"],
  [null, "/me"],
])("after the login %s goes to %s", (next, path) => {
  expect(safePath(next)).toBe(path);
});

test("github names", () => {
  for (const good of ["a", "nsl-nikos", "A1", "a".repeat(39)]) expect(isLogin(good)).toBe(true);
  for (const bad of ["", "-a", "a b", "a/b", "a_b", "a".repeat(40), "<b>", 5, null]) expect(isLogin(bad)).toBe(false);
});
