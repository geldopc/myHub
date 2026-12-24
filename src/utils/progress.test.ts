import { describe, expect, it } from "vitest";
import { getProgress } from "./progress";

describe("getProgress", () => {
  it("uses finished tasks while a project is in progress", () => {
    expect(getProgress("In Progress", 9, 36)).toBe(25);
  });

  it("treats a live project as finished", () => {
    expect(getProgress("Live", 0, 19)).toBe(100);
  });

  it("has no percentage when an active project has no tasks", () => {
    expect(getProgress("In Progress", 0, 0)).toBeNull();
  });

  it("starts planned projects at zero", () => {
    expect(getProgress("Planning", 0, 0)).toBe(0);
  });
});
