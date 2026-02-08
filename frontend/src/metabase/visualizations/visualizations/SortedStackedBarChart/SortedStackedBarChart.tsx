import { t } from "ttag";

import {
  getDefaultSize,
  getMinSize,
} from "metabase/visualizations/shared/utils/sizes";
import { CartesianChart } from "metabase/visualizations/visualizations/CartesianChart";
import {
  COMBO_CHARTS_SETTINGS_DEFINITIONS,
  getCartesianChartDefinition,
} from "metabase/visualizations/visualizations/CartesianChart/chart-definition";

import type {
  VisualizationProps,
  VisualizationSettingsDefinitions,
} from "../../types";

const SORTED_STACK_SETTING_KEY = "graph.stack_sort_in_bar";

Object.assign(
  SortedStackedBarChart,
  getCartesianChartDefinition({
    getUiName: () => t`Bar (sorted stacks)`,
    identifier: "bar_sorted_stack",
    iconName: "bar",
    // eslint-disable-next-line ttag/no-module-declaration -- see metabase#55045
    noun: t`bar chart`,
    minSize: getMinSize("bar"),
    defaultSize: getDefaultSize("bar"),
    settings: {
      ...COMBO_CHARTS_SETTINGS_DEFINITIONS,
      [SORTED_STACK_SETTING_KEY]: {
        // Keep the setting internal. This chart type always enables it.
        getDefault: () => true,
        getHidden: () => true,
      },
    } as any as VisualizationSettingsDefinitions,
  }),
);

export function SortedStackedBarChart(props: VisualizationProps) {
  return <CartesianChart {...props} />;
}

