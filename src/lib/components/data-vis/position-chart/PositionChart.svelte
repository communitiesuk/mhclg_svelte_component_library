<script>
  import { scaleLinear } from "d3-scale";
  import { bin, range as d3range } from "d3-array";
  import chroma from "chroma-js";
  import PositionChartAxis from "./PositionChartAxis.svelte";
  import ValueLabel from "../line-chart/ValueLabel.svelte";
  import Button from "../../ui/Button.svelte";
  import InsetText from "../../content/InsetText.svelte";
  import Axis from "../axis/Axis.svelte";
  import { prepareWithSegments, layoutWithLines } from "@chenglou/pretext";
  let {
    value = undefined,
    min = undefined,
    max = undefined,
    label = undefined,
    showAxis = true,
    showArrows = false,
    arrowTextSize = "16px",
    showAverage = false,
    chartWidth = $bindable(500), // the 'chart' is the bar and the marker
    chartHeight = 24,
    color = "#CA357C",
    strokeColor = "#111",
    nSegments = 10,
    startColor = "#8EB8DC",
    endColor = "#0F385C",
    midColor = undefined,
    customColorScale = undefined,
    opacity = 1,
    annotation = undefined,
    annotationColor = "#111",
    showIcon = false,
    moreInfo = undefined,
    markerRadius = chartHeight / 2,
    numberOfTicks = undefined,
    options = [],
    rowData = [
      {
        value: value,
        color: color,
        opacity: opacity,
        annotation: annotation,
      },
    ],
    allData = [
      { rowData, label: label, chartHeight: chartHeight, moreInfo: moreInfo },
    ],
    markerStyles = { all: {} },
    hoveredMarker = $bindable(undefined),
    assignMarkerTier = (tier, el) => {
      if (tier === "hover") {
        return [hoveredMarker].includes(el.area_cd);
      }
      return true;
    },
    interactiveMarkers = true,
    labelText = "hello world",
    tooltipContent = undefined,
    container = undefined,
    yFunction = () => 10,
    x = 0,
    y = 0,
    currentMousePosition = undefined,
    markerRect = undefined,
    tooltipSnippet = undefined,
    onClickIcon = (label) => {
      openLabel = openLabel === label ? null : label;
    },
    onClickMarker = (event, marker, markerId) => {
      activeMarkerId = marker;
      currentMousePosition = [event.screenX, event.screenY];
    },
    onMouseEnterMarker = (event, marker, markerId, rect) => {
      activeMarkerId = marker;
      if (hoveredMarker !== marker) {
        hoveredMarker = marker;
      }
      if (container) {
        const bounds = container.getBoundingClientRect();
        currentMousePosition = [
          // option for moving tooltip
          event.clientX - bounds.left,
          event.clientY - bounds.top,
        ];
        markerRect = {
          // option for fixed tooltip
          x: rect.x - bounds.left + rect.width / 2,
          y: rect.y - bounds.top + rect.height / 2,
        };
      } else {
        currentMousePosition = [event.clientX, event.clientY];
        markerRect = rect;
      }
    },
    onMouseLeaveMarker = (event, marker, dataId) => {
      activeMarkerId = null;
      hoveredMarker = null;
    },
    activeMarkerId = $bindable(undefined),
    distribution = [],
    floor = undefined,
    ceiling = undefined,
    averageValue = undefined,
    polarity = "standard",
    skew = false,
    showTickMarks = true,
    showGridlines = false,
    labelFormatter = (tick, index, ticksArrayLength) => {
      return tick;
    },
    niceTicks = true,
    ticksDomain = $bindable([[]]),
    axisDomain = $bindable([[]]),
    annotationHeight = $bindable(),
    getChartDomain = undefined,
    tallAnnotation = undefined,
    ...rest
  } = $props();

  let xTickFirst = $derived(ticksDomain.length ? ticksDomain[0] : 0);
  let xTickLast = $derived(ticksDomain.length ? ticksDomain.at(-1) : 1);

  let domainMin = $derived(Math.min(...axisDomain));
  let domainMax = $derived(Math.max(...axisDomain));
  let chartDomain = $derived(
    polarity === "standard" ? [domainMin, domainMax] : [domainMax, domainMin],
  );

  $effect(() => {
    getChartDomain?.(chartDomain);
  });

  const segmentScale = $derived(
    scaleLinear().domain([0, nSegments]).range([domainMin, domainMax]),
  );

  const binThresholds = $derived(d3range(1, nSegments).map(segmentScale));

  const binner = $derived(
    bin().domain([domainMin, domainMax]).thresholds(binThresholds),
  );

  const bins = $derived(
    polarity === "reverse"
      ? binner(distribution).toReversed()
      : binner(distribution),
  );

  const proportionsInBins = $derived(
    bins.map((b) => b.length / distribution.length),
  );

  let proportionInExtremeBins = $derived([
    proportionsInBins[0],
    proportionsInBins.at(-1),
  ]);

  // base defaults that apply to every row
  const baseRow = $derived({
    value,
    color,
    strokeColor,
    opacity,
    annotation,
    annotationColor,
    markerRadius,
  });

  // base defaults that apply to every chart
  const baseChart = $derived({ label, chartHeight, min, max, showAxis });

  let topWidth = $state();

  let allDataNormalized = $derived(
    allData.map((chart) => {
      // create a container for tiered rowData
      const tieredRowData = {};

      chart.rowData.forEach((r, idx) => {
        // find the first matching tier
        const tier = Object.keys(markerStyles).find((t) =>
          assignMarkerTier(t, chart, r, idx),
        );

        // merge baseRow + tier style + original point
        const styledPoint = {
          ...baseRow,
          ...(tier ? markerStyles[tier] : {}),
          ...r,
        };

        // initialize array if needed
        if (!tieredRowData[tier]) tieredRowData[tier] = [];

        tieredRowData[tier].push(styledPoint);
      });

      return {
        ...baseChart,
        ...chart,
        rowData: tieredRowData,
      };
    }),
  );

  let moreInfoTogglesArray = $state(
    Array.from({ length: options.length }, () => false),
  );

  function updateMoreInfoTogglesArray(index) {
    moreInfoTogglesArray[index] = !moreInfoTogglesArray[index];
  }

  let showLabel = $derived(
    allDataNormalized.some((obj) => obj.label !== undefined),
  );
  let numberOfPositionCharts = $derived(allDataNormalized.length);
  let gridTemplateColumns = $derived(
    showLabel && showIcon
      ? "30% auto 1fr"
      : showLabel
        ? "30% 1fr"
        : showIcon
          ? "auto 1fr"
          : "1fr",
  );

  let divider = $derived(
    allDataNormalized.some((obj) => obj.divider !== undefined),
  );

  const range = $derived(Array.from({ length: nSegments }, (_, i) => i));

  function interpolateColors(
    startColor,
    endColor,
    nSegments,
    midColor = null,
    skew,
  ) {
    const colorArray = [startColor, midColor, endColor].filter(Boolean);

    let thresholdValue = rest.selectedThresholdValue
      ? (rest.MAD * rest.selectedThresholdValue) / (domainMax - domainMin)
      : 0;

    const thresholdColors = [
      chroma.scale([startColor, midColor])(0.9),
      chroma.scale([midColor, endColor])(0.1),
    ];

    const extremeColors = chroma
      .scale([
        startColor,
        thresholdColors[0],
        midColor,
        thresholdColors[1],
        endColor,
      ])
      .padding([proportionInExtremeBins[0] / 2, proportionInExtremeBins[1] / 2])
      .colors(2);

    const averageNormalised = skew
      ? (averageValue - chartDomain[0]) / (chartDomain[1] - chartDomain[0])
      : 0.5;

    let thresholds = [
      averageNormalised - thresholdValue,
      averageNormalised + thresholdValue,
    ];

    const lowClamped = thresholds[0] < 0;
    const highClamped = thresholds[1] > 1;
    const noThreshold = thresholdValue === 0;

    const stops = [
      !lowClamped && { color: extremeColors[0], value: 0 },
      { color: thresholdColors[0], value: Math.max(thresholds[0], 0) },
      { color: midColor, value: averageNormalised },
      { color: thresholdColors[1], value: Math.min(thresholds[1], 1) },
      !highClamped && { color: extremeColors[1], value: 1 },
    ].filter(Boolean);

    const binColors = noThreshold
      ? chroma
          .scale([extremeColors[0], midColor, extremeColors[1]])
          .domain([0, averageNormalised, 1])
          .colors(10)
      : chroma
          .scale(stops.map((s) => s.color))
          .domain(stops.map((s) => s.value))
          .colors(nSegments);

    const oldFirst = binColors[0];

    const oldLast = binColors.at(-1);

    const middleBinsOnly = binColors.slice(1, -1);

    const newFirst = chroma.scale([middleBinsOnly[0], startColor])(
      thresholds[0] * 3,
    );

    const newLast = chroma.scale([middleBinsOnly.at(-1), endColor])(
      (1 - thresholds[1]) * 3,
    );

    const newBinColors = [
      thresholds[0] < 0.15 && thresholds[0] > 0 ? newFirst : oldFirst,
      ...middleBinsOnly,
      thresholds[1] > 0.85 && thresholds[1] < 1 ? newLast : oldLast,
    ];

    return newBinColors;
  }

  let colorScale = $derived(
    customColorScale ??
      interpolateColors(startColor, endColor, nSegments, midColor, skew),
  );

  // the 'bar' is the 10 rectangles side by side
  let barWidth = $derived(chartWidth - markerRadius * 2);
  let barHeight = $derived((chartHeight * 5) / 6);

  function xFunction(chartDomain) {
    return scaleLinear().domain(chartDomain).range([0, barWidth]).clamp(true);
  }

  let annotations = $derived(
    Object.values(allDataNormalized?.[0].rowData)
      .flat()
      .filter(
        (d) => typeof d.annotation === "string" && d.annotation.length > 0,
      ),
  );

  let gridTemplateRows = $derived(
    allDataNormalized
      .map((item, i) => {
        const sizes = ["minmax(0,1fr)"];
        if (moreInfoTogglesArray[i]) sizes.push("minmax(0,auto)");
        if (item.divider === "true") sizes.push("minmax(0,auto)");
        return sizes.join(" "); // still fine because number of rows matches
      })
      .concat(showAxis ? ["minmax(0,auto)"] : [])
      .join(" "),
  );

  function segmentIndex(value) {
    return Math.max(
      0,
      Math.min(
        nSegments - 1,
        Math.floor(
          (nSegments * (value - chartDomain[0])) /
            (chartDomain[1] - chartDomain[0]),
        ),
      ),
    );
  }

  let totalHeight = $derived(
    chartHeight +
      (showAxis ? 25 : 0) +
      (showAverage ? 35 : 0) +
      (showArrows ? 25 : 0),
  );

  let svgHeight = $derived(
    chartHeight + (showAxis ? 25 : 0) + (showAverage ? 35 : 0),
  );

  let annotationTextSize = $derived(tallAnnotation ? "14pt" : "12pt");

  let lineHeight = $derived(tallAnnotation ? 22 : 16);

  let dimmedOpacity = $derived(activeMarkerId ? 0.2 : 1);
</script>

{#if annotations.length}
  {#each annotations as d (d.value)}
    {@const xPos = xFunction(chartDomain)(d.value)}
    {@const spaceRight = topWidth - xPos - markerRadius * 2}
    {@const availableAnnotationSpace = Math.max(spaceRight, xPos)}
    {@const annotationSide = spaceRight >= xPos ? "right" : "left"}
    {@const preparedText = prepareWithSegments(
      d.annotation,
      `${annotationTextSize} GDS Transport`,
    )}
    {@const annotationLines = layoutWithLines(
      preparedText,
      availableAnnotationSpace,
      lineHeight,
    )}
    {@const horizontalOffset = markerRadius + (topWidth - chartWidth)}
    {@const hDelta =
      annotationSide === "left" ? horizontalOffset : -horizontalOffset}
    {@const thisAnnotationColor = d.annotationColor
      ? d.annotationColor
      : !d.color || d.color === "inherit"
        ? "#333"
        : d.color}

    {@const histogramHeight = tallAnnotation ? 80 + 15 : 0}
    <div
      bind:clientWidth={topWidth}
      style={tallAnnotation
        ? `position: relative; height: 0; bottom: ${annotationLines.height + histogramHeight + 20 + 7}px; pointer-events: none;`
        : undefined}
    >
      <div bind:clientHeight={annotationHeight}>
        <svg
          width={topWidth}
          height={annotationLines.height + histogramHeight + 20 + 3}
        >
          <g>
            <text
              font-family="GDS Transport"
              id="label-${d.annotation}"
              y="0"
              fill={thisAnnotationColor}
              font-size={annotationTextSize}
              opacity={dimmedOpacity}
            >
              {#each annotationLines.lines as line, i}
                <tspan
                  x={annotationSide == "left"
                    ? xPos - line.width
                    : xPos + markerRadius * 2}
                  y={(tallAnnotation ? 26 : 18) + i * lineHeight}
                >
                  {line.text}
                </tspan>
              {/each}
            </text>
          </g>
          <defs>
            <marker
              id="arrow-down"
              markerWidth="10"
              markerHeight="10"
              refX="3"
              refY="3"
              orient="auto"
              markerUnits="strokeWidth"
              opacity={dimmedOpacity}
            >
              <path d="M 0 0 L 6 3 L 0 6 z" fill={thisAnnotationColor}></path>
            </marker>
          </defs>
          <path
            d="M {(annotationSide === 'left' ? 0 : markerRadius * 2) +
              xPos} {annotationLines.height - 2}
  h {hDelta} v {histogramHeight + 15}"
            fill="none"
            stroke={thisAnnotationColor}
            stroke-width={histogramHeight ? 2 : 1.2}
            marker-end="url(#arrow-down)"
            opacity={dimmedOpacity}
          ></path>
        </svg>
      </div>
    </div>
  {/each}
{/if}

<div
  class="grid-container"
  bind:this={container}
  bind:clientWidth={topWidth}
  style="
    position: relative;
    grid-template-columns: {gridTemplateColumns};
    grid-template-rows: {gridTemplateRows};
    height: {totalHeight}px;
  "
>
  {#each allDataNormalized as positionChart, i}
    {#if showLabel}
      <p
        class="govuk-body-s"
        style=" text-align: right;
    margin: 0;
    line-height: 1.05;"
      >
        {positionChart.label}
      </p>
    {/if}
    {#if showIcon}
      <div class="button-container">
        <Button
          textContent="i"
          buttonType="moreInfo"
          noPadding={true}
          onClickFunction={() => updateMoreInfoTogglesArray(i)}
        ></Button>
      </div>
    {/if}
    <div class="chart" bind:clientWidth={chartWidth}>
      <svg width={chartWidth} height={svgHeight} overflow="visible">
        {#each range as number}
          <g
            transform="translate({markerRadius +
              (barWidth * number) / nSegments},{(positionChart.chartHeight -
              barHeight) /
              2})"
            ><rect
              width={barWidth / nSegments}
              height={barHeight}
              fill={colorScale[number]}
            ></rect></g
          >{/each}
        {#if showAxis}
          <Axis
            bind:axisDomain
            bind:ticksArray={ticksDomain}
            {chartHeight}
            chartWidth={chartWidth - markerRadius * 2}
            orientation={{ axis: "x", position: "bottom" }}
            range={[markerRadius, chartWidth - markerRadius]}
            domain={[xTickFirst, xTickLast]}
            {min}
            {max}
            fontSize={14}
            {floor}
            {ceiling}
            {numberOfTicks}
            {polarity}
            {showTickMarks}
            {showGridlines}
            {labelFormatter}
            {niceTicks}
            {markerRadius}
            {distribution}
          ></Axis>
        {/if}
        {#each Object.entries(positionChart.rowData) as [tier, points]}
          {#each [...points, ...(hoveredMarker ? [hoveredMarker] : [])] as rowValue, i}
            {#if rowValue.value != null && !isNaN(Number(rowValue.value))}
              {@const markerId = "marker-" + rowValue.value}
              <g
                data-id={markerId}
                onclick={interactiveMarkers
                  ? (event) => onClickMarker(event, rowValue, markerId)
                  : null}
                onmouseenter={interactiveMarkers
                  ? (event) =>
                      onMouseEnterMarker(
                        event,
                        rowValue,
                        markerId,
                        event.currentTarget.getBoundingClientRect(),
                      )
                  : null}
                onmouseleave={interactiveMarkers
                  ? (event) => onMouseLeaveMarker(event, rowValue, markerId)
                  : null}
                role="button"
                tabindex="0"
                onkeydown={interactiveMarkers
                  ? (e) => e.key === "Enter" && onClickMarker(e, value)
                  : null}
                pointer-events={interactiveMarkers ? null : "none"}
                transform="translate({xFunction(chartDomain)(rowValue.value) +
                  markerRadius},{positionChart.chartHeight / 2})"
              >
                {#if rowValue.shape === "line"}
                  <line
                    x1={0}
                    x2={0}
                    y1={chartHeight / 1.5}
                    y2={-chartHeight / 1.5}
                    stroke={rowValue.color === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.color}
                    stroke-width={rowValue.markerRadius * 7}
                    opacity={0}
                    pointer-events={hoveredMarker === rowValue
                      ? "none"
                      : rowValue.pointerEvents}
                  ></line>
                  <line
                    x1={0}
                    x2={0}
                    y1={chartHeight / 2.4}
                    y2={-chartHeight / 2.4}
                    stroke={rowValue.color === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.color}
                    stroke-width={rowValue.markerRadius}
                    opacity={rowValue.opacity}
                    pointer-events="none"
                  ></line>
                {:else}
                  <circle
                    r={rowValue.markerRadius}
                    cx="0"
                    cy="0"
                    stroke="white"
                    fill={rowValue.color === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.color}
                    stroke-width={5}
                    opacity={rowValue.opacity}
                  ></circle>
                  <circle
                    r={rowValue.markerRadius * 0.9}
                    cx="0"
                    cy="0"
                    fill={rowValue.color === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.color}
                    stroke={rowValue.strokeColor === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.strokeColor}
                    stroke-width={3.5}
                    opacity={rowValue.opacity}
                  ></circle>
                  <circle
                    r={rowValue.markerRadius * 0.7}
                    cx="0"
                    cy="0"
                    fill={rowValue.color === "inherit"
                      ? colorScale[segmentIndex(rowValue.value)]
                      : rowValue.color}
                    stroke="white"
                    stroke-width={1}
                    opacity={rowValue.opacity}
                  ></circle>
                {/if}
              </g>
            {/if}
          {/each}
        {/each}

        {#if showAverage}
          <g
            transform="translate({xFunction(chartDomain)(averageValue) +
              markerRadius}, {chartHeight + (showAxis ? 20 : 0)})"
          >
            <text
              fill="#444"
              font-size={15}
              text-anchor="middle"
              font-weight="bold"
            >
              <tspan x="1" dy="15">▲</tspan>
              <tspan x="1" dy="4">|</tspan>

              <tspan font-family="GDS Transport" x="1" dy="15">Average</tspan>
            </text>
          </g>
        {/if}
      </svg>
      {#if showArrows}
        <div class="axis-container" style="margin: 0px {markerRadius}px">
          <PositionChartAxis
            textSize={arrowTextSize}
            axisLabels={["Worse than average", "Better than average"]}
          ></PositionChartAxis>
        </div>
      {/if}
    </div>
    {#if moreInfoTogglesArray[i]}
      <div class="accordion" style="grid-column:1 / -1">
        <InsetText content={positionChart.moreInfo} renderStringAsHTML={true}
        ></InsetText>
      </div>
    {/if}
    {#if positionChart.divider}
      <div style="grid-column:1 / -1">
        <svg width="100%" height="5">
          <line
            x1="0"
            y1="2.5"
            x2="100%"
            y2="2.55"
            stroke="grey"
            stroke-width="0.5"
          ></line>
        </svg>
      </div>{/if}
  {/each}

  {#if showAxis}
    {#if showIcon}
      <div class="empty"></div>
    {/if}
    {#if showLabel}
      <div class="empty"></div>
    {/if}
  {/if}
  {#if activeMarkerId}
    <ValueLabel
      {activeMarkerId}
      labelColor="darkgrey"
      labelTextColor="black"
      {labelText}
      {tooltipContent}
      {xFunction}
      {yFunction}
      {x}
      {y}
      {markerRect}
      {tooltipSnippet}
      containerWidth={topWidth}
    ></ValueLabel>
  {/if}
</div>

<div style="content-visibility: hidden;">
  {#if !showAxis}
    <Axis
      bind:axisDomain
      bind:ticksArray={ticksDomain}
      {chartHeight}
      chartWidth={chartWidth - markerRadius * 2}
      orientation={{ axis: "x", position: "bottom" }}
      range={[markerRadius, chartWidth - markerRadius]}
      domain={[xTickFirst, xTickLast]}
      {min}
      {max}
      fontSize={14}
      {floor}
      {ceiling}
      {numberOfTicks}
      {polarity}
      {showTickMarks}
      {showGridlines}
      {labelFormatter}
      {niceTicks}
      {markerRadius}
      {distribution}
    ></Axis>
  {/if}
</div>

<style>
  .grid-container {
    display: grid;
    align-items: center;
    column-gap: 2%;
    row-gap: 2%;
    overflow: visible;
  }
  .chart {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-width: 0;
    overflow: visible;
  }
</style>
