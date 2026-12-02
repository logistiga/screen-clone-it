import { describe, expect, it } from "vitest";
import { documentReadParams } from "./document-read";

describe("fresh document reads", () => {
  it.each(["devis", "ordres-travail", "factures"])("refreshes saved %s before printing", (resource) => {
    expect(documentReadParams("get", `/${resource}/77`, 100)).toEqual({ _document_read: 100 });
    expect(documentReadParams("get", `/${resource}/77`, 101)).toEqual({ _document_read: 101 });
  });
  it("does not change writes or list queries", () => {
    expect(documentReadParams("put", "/devis/77", 100)).toBeNull();
    expect(documentReadParams("get", "/devis", 100)).toBeNull();
    expect(documentReadParams("get", "/devis/77/duplicate", 100)).toBeNull();
  });
});