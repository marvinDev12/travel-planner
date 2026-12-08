import { expect, it } from "vitest";

import { webSources } from "./source-url";

it("keeps only web pages", () => {
  const urls = ["https://a.example/x", "javascript:alert(1)", "data:text/html,x", "http://b.example", "/relative", "nonsense"];
  expect(webSources(urls)).toEqual(["https://a.example/x", "http://b.example"]);
});

it("is empty without sources", () => {
  expect(webSources(undefined)).toEqual([]);
});
