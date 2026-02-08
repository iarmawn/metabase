import type { DataKey, Datum } from "metabase/visualizations/echarts/cartesian/model/types";

export type SortedStackRange = {
  start: number;
  end: number;
  value: number;
};

export type SortedStackRanges = {
  positiveOrder: DataKey[];
  negativeOrder: DataKey[];
  rangesByDataKey: Partial<Record<DataKey, SortedStackRange>>;
  positiveTotal: number;
  negativeTotal: number;
};

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

type NumericEntry = { dataKey: DataKey; value: number };
const isNumericEntry = (entry: {
  dataKey: DataKey;
  value: unknown;
}): entry is NumericEntry => isFiniteNumber(entry.value);

/**
 * Computes per-datum stack segment ranges for a set of series keys, using a
 * dynamic ordering based on each segment's value.
 *
 * - Positive values: sorted descending so the largest sits closest to baseline.
 * - Negative values: sorted by absolute value ascending so the most negative
 *   ends up farthest from baseline (bottom-most below the axis).
 */
export function getSortedStackRangesForDatum(
  datum: Datum,
  seriesKeys: DataKey[],
  order: "asc" | "desc" = "desc",
): SortedStackRanges {
  return getSortedStackRangesForDatumWithValues(datum, datum, seriesKeys, order);
}

/**
 * Computes stack ranges using separate values for ordering and for sizing.
 * This allows sorting by original metric values while sizing by transformed
 * values used for rendering (e.g. log/pow transforms).
 */
export function getSortedStackRangesForDatumWithValues(
  orderValues: Datum,
  rangeValues: Datum,
  seriesKeys: DataKey[],
  order: "asc" | "desc" = "desc",
): SortedStackRanges {
  const numericEntries = seriesKeys
    .map((dataKey) => ({
      dataKey,
      orderValue: orderValues[dataKey],
      rangeValue: rangeValues[dataKey],
    }))
    .filter(
      (
        entry,
      ): entry is {
        dataKey: DataKey;
        orderValue: number;
        rangeValue: number;
      } =>
        isFiniteNumber(entry.orderValue) && isFiniteNumber(entry.rangeValue),
    );

  const positives = numericEntries
    .filter((e) => e.rangeValue >= 0)
    .sort((a, b) =>
      order === "asc" ? a.orderValue - b.orderValue : b.orderValue - a.orderValue,
    );

  const negatives = numericEntries
    .filter((e) => e.rangeValue < 0)
    .sort((a, b) =>
      order === "asc"
        ? Math.abs(b.orderValue) - Math.abs(a.orderValue)
        : Math.abs(a.orderValue) - Math.abs(b.orderValue),
    );

  const rangesByDataKey: Partial<Record<DataKey, SortedStackRange>> = {};

  let positiveTotal = 0;
  for (const { dataKey, rangeValue } of positives) {
    const start = positiveTotal;
    const end = start + rangeValue;
    positiveTotal = end;
    rangesByDataKey[dataKey] = { start, end, value: rangeValue };
  }

  let negativeTotal = 0;
  for (const { dataKey, rangeValue } of negatives) {
    const start = negativeTotal;
    const end = start + rangeValue; // value is negative
    negativeTotal = end;
    rangesByDataKey[dataKey] = { start, end, value: rangeValue };
  }

  return {
    positiveOrder: positives.map((e) => e.dataKey),
    negativeOrder: negatives.map((e) => e.dataKey),
    rangesByDataKey,
    positiveTotal,
    negativeTotal,
  };
}

