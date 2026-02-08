import { getSortedStackRangesForDatum } from "metabase/visualizations/echarts/cartesian/model/sorted-stack";

describe("getSortedStackRangesForDatum", () => {
  it("orders positives descending and accumulates from 0", () => {
    const datum: any = { a: 10, b: 30, c: 20 };
    const result = getSortedStackRangesForDatum(datum, ["a", "b", "c"], "desc");

    expect(result.positiveOrder).toEqual(["b", "c", "a"]);
    expect(result.positiveTotal).toBe(60);

    expect(result.rangesByDataKey.b).toEqual({ start: 0, end: 30, value: 30 });
    expect(result.rangesByDataKey.c).toEqual({ start: 30, end: 50, value: 20 });
    expect(result.rangesByDataKey.a).toEqual({ start: 50, end: 60, value: 10 });
  });

  it("orders negatives by abs ascending so the most negative is farthest from baseline", () => {
    const datum: any = { a: -10, b: -40, c: -20 };
    const result = getSortedStackRangesForDatum(datum, ["a", "b", "c"], "desc");

    expect(result.negativeOrder).toEqual(["a", "c", "b"]);
    expect(result.negativeTotal).toBe(-70);

    expect(result.rangesByDataKey.a).toEqual({ start: 0, end: -10, value: -10 });
    expect(result.rangesByDataKey.c).toEqual({
      start: -10,
      end: -30,
      value: -20,
    });
    expect(result.rangesByDataKey.b).toEqual({
      start: -30,
      end: -70,
      value: -40,
    });
  });

  it("handles mixed signs independently", () => {
    const datum: any = { a: 5, b: -10, c: 20, d: -2 };
    const result = getSortedStackRangesForDatum(
      datum,
      ["a", "b", "c", "d"],
      "desc",
    );

    expect(result.positiveOrder).toEqual(["c", "a"]);
    expect(result.negativeOrder).toEqual(["d", "b"]);
    expect(result.positiveTotal).toBe(25);
    expect(result.negativeTotal).toBe(-12);

    expect(result.rangesByDataKey.c).toEqual({ start: 0, end: 20, value: 20 });
    expect(result.rangesByDataKey.a).toEqual({ start: 20, end: 25, value: 5 });
    expect(result.rangesByDataKey.d).toEqual({ start: 0, end: -2, value: -2 });
    expect(result.rangesByDataKey.b).toEqual({ start: -2, end: -12, value: -10 });
  });

  it("orders positives ascending when requested", () => {
    const datum: any = { a: 10, b: 30, c: 20 };
    const result = getSortedStackRangesForDatum(datum, ["a", "b", "c"], "asc");

    expect(result.positiveOrder).toEqual(["a", "c", "b"]);
    expect(result.rangesByDataKey.a).toEqual({ start: 0, end: 10, value: 10 });
    expect(result.rangesByDataKey.c).toEqual({ start: 10, end: 30, value: 20 });
    expect(result.rangesByDataKey.b).toEqual({ start: 30, end: 60, value: 30 });
  });

  it("orders negatives by abs descending when ascending order requested", () => {
    const datum: any = { a: -10, b: -40, c: -20 };
    const result = getSortedStackRangesForDatum(datum, ["a", "b", "c"], "asc");

    expect(result.negativeOrder).toEqual(["b", "c", "a"]);
    expect(result.rangesByDataKey.b).toEqual({ start: 0, end: -40, value: -40 });
    expect(result.rangesByDataKey.c).toEqual({
      start: -40,
      end: -60,
      value: -20,
    });
    expect(result.rangesByDataKey.a).toEqual({
      start: -60,
      end: -70,
      value: -10,
    });
  });
});

