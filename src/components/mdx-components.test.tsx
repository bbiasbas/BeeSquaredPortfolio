import { describe, expect, it } from "vitest";
import { Chart } from "./mdx-components";

const props = { kind: "bar", x: "month", y: "orders", title: "t" };

describe("Chart", () => {
  it.each(["../package.json", "sub/file.json", "sub\\file.json"])("rejects data path %s", async (data) => {
    await expect(Chart({ ...props, data })).rejects.toThrow(/file name/);
  });

  it("splits a comma-separated y into series", async () => {
    const el = await Chart({ ...props, data: "placeholder-one-orders.json", y: "orders, returns" });
    expect(el.props.chart.y).toEqual(["orders", "returns"]);
  });
});
