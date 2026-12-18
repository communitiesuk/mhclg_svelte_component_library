<script module>
  import BaseNameAndStatus from "$lib/package-wrapping/BaseNameAndStatus.svelte";
  import BaseInformation from "$lib/package-wrapping/BaseInformation.svelte";
  export { WrapperNameAndStatus, WrapperInformation };

  /**
   * !  More documentation is provided on the component library's user guide page.
   */

  /**
   * ! STEP 1 - Adding component metadata
   * CUSTOMISETHIS  Update the status for this component.
   * && 	statusObject.progress determines which pill is shown against the component's name.
   * ?  progress must be one of:
   * ?  1. 'To be developed' - This is the inital status, when the component files have been generated but the work to actually build out the code for the component has not started.
   * ?  2. 'In progress' - This is the status while the component is being built. This lets developers know that the full fuctionality of the component has not been completed and that it may change in the future.
   * ?  3. 'Baseline completed' - This means the core functionality of the component has been completed and it is ready for use. However, small changes to the component may still occur in the future.
   * ?  4. 'In use' - This means the component is completed and being using in products. Therefore, developers need to be mindful of its existing uses when making any changes.
   * &&   statusObject.statusRow determines the sets of ticks/crosses shown below the component name.
   * &&   The ticks/crosses are separated into rows with one row for each entry of the statusRows array.
   * &&   Any entries can be included, but by default the following are provided, initally all set to false:
   * ?  Accessible - The component has been developed with reference to the WCAG guidelines. The component has been checked against our accessibility checklist, including testing it on screen readers.
   * ?  Responsive - The component has been checked against our mobile design checklist. The component has been tested on multiple mobile devices.
   * ?  Prog. enhanced - Potential progressive enhancements have been considered, and if appropriate, implemented for this component.
   * ?  Reviewed - The component requirements, functionality and code have been reviewed and approved.
   * ?  Tested - The component's use within products or prototyping (i.e. in a real-use example, using real props) has been tested and approved.
   */
  let statusObject = {
    progress: "To be developed",
    statusRows: [
      {
        obj: { Accessible: false, Responsive: true, "Prog. enhanced": false },
        visibleOnHompepage: false,
      },
      {
        obj: { Reviewed: false, Tested: false },
        visibleOnHomepage: false,
      },
    ],
  };

  /**
   * CUSTOMISETHIS  Update detailsArray to provide description of what this component does and when it should be used.
   * &&   By default the detailsArray includes description and context. The description is intended to explain what the component does, the context is intended to explain when the component will be used.
   * ?  Within the array, each object has an optional markdown (default = false) parameter. When set to true, it uses the @html tag to render the content (e.g. this can be used for including links to other pages).
   * ?  You can add other categories to the detailsArray or, if you need a more flexible solution, edit the WrapperInformation snippet directly.
   *
   */
  let descriptionArray = [
    "This component renders a horizontal bar with a marker to visually represent a single value within a defined range. The bar has ten color-coded segments, each representing a decile, but the marker is plotted on a continuous scale using a linear function. The user can include an axis or label.",
  ];

  let contextArray = [
    "Use this component to show where a value sits within a range. Use the stacked version of the component when you want to compare values.",
  ];

  let detailsArray = [
    {
      label: "Description",
      arr: descriptionArray,
      visibleOnHomepage: true,
      markdown: true,
    },
    {
      label: "Context",
      arr: contextArray,
      visibleOnHomepage: false,
      markdown: true,
    },
  ];

  /**
   * CUSTOMISETHIS  Update connectedComponentsArray to provide links to any children, parent or related components.
   */
  let connectedComponentsArray = [];
</script>

<script>
  //@ts-nocheck
  import { page } from "$app/state";
  import { browser } from "$app/environment";

  import WrapperDetailsUpdate from "$lib/package-wrapping/WrapperDetailsUpdate.svelte";
  import ParsingErrorToastsContainer from "$lib/package-wrapping/ParsingErrorToastsContainer.svelte";
  import ComponentDemo from "$lib/package-wrapping/ComponentDemo.svelte";

  import { kebabToPascalCase } from "$lib/utils/text-string-conversion/textStringConversion.js";
  import { addIndexAndInitalValue } from "$lib/utils/package-wrapping-specific/addIndexAndInitialValue.js";
  import { createParametersObject } from "$lib/utils/package-wrapping-specific/createParametersObject.js";
  import { trackVisibleParameters } from "$lib/utils/package-wrapping-specific/trackVisibleParameters.js";
  import { createBindableParametersValuesArray } from "$lib/utils/package-wrapping-specific/createBindableParametersValuesArray.js";
  import { getValueFromParametersArray } from "$lib/utils/data-transformations/getValueFromParametersArray.js";

  import { defaultScreenWidthBreakpoints } from "$lib/config.js";

  import PositionChart from "$lib/components/data-vis/position-chart/PositionChart.svelte";
  import Examples from "./position-chart/Examples.svelte";

  let { data } = $props();

  /**
   * DONOTTOUCH *
   * ? 		uses the page url to identify the name of the component and the folder it belongs to (folder is only used by snippets exported to the homepage to link back to this page).
   */
  let pageInfo = page.url.pathname.split("/");
  let pageName = kebabToPascalCase(pageInfo[pageInfo.length - 1]);

  /**
   * DONOTTOUCH *
   * ? 		demoScreenWidth is a reactive variable which tracks which screen size the user has selected for demoing the component
   */
  let demoScreenWidth = $state(defaultScreenWidthBreakpoints.md);

  /**
   * ! Step 2 - Adding binded props
   * CUSTOMISETHIS  Define any binded props
   * && 		Any props which are updated inside the component but accessed outside should be declared here using the $state() rune. They can then be added to the parameterSourceArray below.
   * &&     Also note that they must also be passed to component using the bind: directive (e.g. <ExampleComponent bind:exampleBindableProp>)
   */
  let chartWidth = $state(500);
  let activeMarkerId = $state();
  let ticksDomain = $state([[]]);
  let axisDomain = $state([[]]);
  let annotationHeight = $state();

  // Persistent state for tracking how many times marker event handlers fire (see functionElements below)
  let onClickMarkerFunctionElementsData = $state({ counter: 0 });
  let onMouseEnterMarkerFunctionElementsData = $state({ counter: 0 });
  let onMouseLeaveMarkerFunctionElementsData = $state({ counter: 0 });

  /**
   * ! Step 3 - Add your props
   * CUSTOMISETHIS  Add your parameters to the array.
   * && 		parametersSourceArray is where you define any props for the component. All props should be listed in the parametersSourceArray.
   * &&     Initial values should be provided for all props which either (i) are binded, or (ii) can be modified using the demo UI.
   * &&     Values should also be provided for functions and svelte snippets - which cannot be modified by the user to prevent security issues.
   * &&     Some props may be derived from other props. These should still be listed in the parametersSourceArray, but their value should be left empty. Their value can then be defined further down the page.
   * ?      For each prop, the following fields are available:
   * ? 		  <name> (required, must be unique) -  Name of the parameter which is passed to the component. The name can also be referenced in the calculation of derived parameters which depend on this value.
   * ?      <category> - (required) - Used for separating parameters into different groups.
   *
   * ?      <isBinded> - (optional, default = false) - Should be set to true, if the prop is utilising the bind:directive. Note that for bind to work, the prop must also be defined in step 1 using the $state() rune and passed to the component separately as bindable (e.g. bind:thisProp).
   *
   *
   * ?      <options> - (required for $state() props which can be modified using dropwdown or radio inputs). <options> should contain an array of strings. If <value> is null or absent, the initial value will be taken from the first entry in the options array.
   * ?      <value> - (Should be null or absent for derived props. For all others props it's required, unless there is an options field). Used to set the initial value of the prop.
   *
   * ?      <propType> - (optional) - Has two use cases:
   * ?      (i) set to 'fixed' to prevent users editing the value.
   * ?      (i) set to 'radio' to have options selectable via the radio input (uses dropdown by default).
   *
   * ?      <visible> - (optional, default = true). Hides prop in the UI if certain conditions are not met. Specify an object with a name - the parameter that you want to check against and a value - the value that the named parameters need to equal for this input to be visible.
   * ?      The Line component provides an example of the <visible> field in action, showing and hiding props based on <includeMarkers>
   * ?      If you want the form to be visible only if multiple conditions are met, you can provide an array of conditional objects instead.
   *
   * ?      <rows> - (optional, default = 1, only use with $state() where typeof value === "string"). Sets the numbers of rows used by the textArea input.
   *
   * ?      <functionElements> - (optional, only used where typeof value === "function") - <functionElements> can have three optional properties:
   * ?      (i) 'functionAsString': Should be set as a string copy of the function itself. Used to display the function in the demo UI.
   * ?      (ii) 'counter': For use with event handler functions. Should be set to 0. Then putting 'this.functionElements.counter += 1;' in the function body will cause the counter to update each time the function is triggered.
   * ?      (iii) 'dataset': For use with event handler fuctions. Should be an object - then putting 'Object.keys(this.functionElements.dataset).forEach((el) => { this.functionElements.dataset[el] = event.currentTarget.dataset[el]; });' in the function body will cause the object to update each time the function is triggered.
   *
   * ?      <description> - (optional, but strongly encouraged). Describes what the parameter does and best practice uses for it. The description can be a string, an object with a markdown field (true or false) and arr field, or a svelte snippet.
   *
   * ?      <isProp> - (optional, default = true) - Should be set to false for paramters which are not actually passed to the component.
   * ?      <isRequired> - (optional, default = false) - Should be set to true for any props which the component will not functionally properly without (e.g. props with no default value, props which will cause erros if undefined).
   *
   */
  let parametersSourceArray = $derived(
    addIndexAndInitalValue([
      {
        name: "showAxis",
        category: "Display",
        value: true,
        description: "Whether to display an axis. Boolean.",
      },
      {
        name: "showArrows",
        category: "Display",
        value: true,
        description:
          "Whether to display an arrows explaining chart direction. Boolean.",
      },
      {
        name: "arrowTextSize",
        category: "Display",
        value: "16px",
        visible: { name: "showArrows", value: true },
        description:
          "Font size (including units, e.g. '16px') used for the 'Worse than average'/'Better than average' arrow labels shown when `showArrows` is true.",
      },
      {
        name: "showAverage",
        category: "Display",
        value: false,
        description:
          "Whether to display a marker and label indicating the average value (uses `averageValue`).",
      },
      {
        name: "value",
        category: "Data",
        value: 3,
        description:
          "The numerical value to be plotted. This accepts a numerical value and must only be used for a single position chart. To create multiple position charts, use the allData prop.",
      },
      {
        name: "min",
        category: "Data",
        value: 0,
        description: "The minimum value for the scale.",
      },
      {
        name: "max",
        category: "Data",
        value: 10,
        description: "The maximum value for the scale.",
      },
      {
        name: "label",
        category: "Display",
        value: "Label",
        description:
          "Text label to display alongside the chart. If specified, the component uses a grid container, otherwise it uses a flex container.",
      },
      {
        name: "chartWidth",
        category: "Display",
        isBinded: true,
        value: chartWidth,
        description:
          "The width of the chart (the bar and the marker). This is bindable - the component measures and updates it from the rendered container's width (via `bind:clientWidth`), so any initial value provided here will be overwritten once the component mounts.",
      },
      {
        name: "chartHeight",
        category: "Display",
        value: 24,
        description:
          "The height of the chart (which is made up of the bar and the marker)",
      },
      {
        name: "nSegments",
        category: "Display",
        value: 10,
        description: "The number of segments to display in the chart.",
      },
      {
        name: "color",
        category: "Colours",
        value: "#CA357C",
        description:
          "Default marker colour applied to the single value's row data (used to build the default `rowData`/`allData` when those are not supplied directly).",
      },
      {
        name: "strokeColor",
        category: "Colours",
        value: "#111",
        description:
          "Default marker stroke/outline colour applied to the single value's row data (used to build the default `rowData` when it is not supplied directly).",
      },
      {
        name: "opacity",
        category: "Colours",
        value: 1,
        description:
          "Default marker opacity (0-1) applied to the single value's row data (used to build the default `rowData` when it is not supplied directly).",
      },
      {
        name: "startColor",
        category: "Colours",
        value: "#8EB8DC",
        description:
          "Use this prop if you want only want to set a start, end (and optional mid) color for your colour scale. The component will interpolate colours for intermediate segments. You must leave customColorScale undefined to use this colouring method. Otherwise, supply an array of every colour, using `customColorScale`.",
      },
      {
        name: "endColor",
        category: "Colours",
        value: "#0F385C",
        description:
          "Use this prop if you want only want to set a start, end (and optional mid) color for your colour scale. The component will interpolate colours for intermediate segments. You must leave customColorScale undefined to use this colouring method. Otherwise, supply an array of every colour, using `customColorScale`",
      },
      {
        name: "midColor",
        category: "Colours",
        value: "",
        description:
          "Use this prop if you want only want to set a start, end (and optional mid) color for your colour scale. The component will interpolate colours for intermediate segments. You must leave customColorScale undefined to use this colouring method. Otherwise, supply an array of every colour, using `customColorScale`",
      },
      {
        name: "customColorScale",
        category: "Colours",
        value: "",
        description:
          "Use this prop if you want to specify every colour in the chart. Optional array of colours to apply to segments. Length must be greater than or equal to `nSegments`. Leave this empty/undefined to instead supply `startColor`, `endColor` (and optionally `midColor`), and intervening colours will be calculated for you.",
      },
      {
        name: "annotation",
        category: "Annotations",
        value: "",
        description:
          "Annotation text shown alongside the single value's marker (used to build the default `rowData` when it is not supplied directly). Only rendered when it is a non-empty string.",
      },
      {
        name: "annotationColor",
        category: "Annotations",
        value: "#111",
        description:
          "Colour of the annotation text/line, used when the row's own colour is unavailable or set to 'inherit'.",
      },
      {
        name: "tallAnnotation",
        category: "Annotations",
        value: false,
        description:
          "Whether to render annotations in a taller style, using a larger font size and adding a small histogram-style gap above the chart for the annotation line to run through.",
      },
      {
        name: "annotationHeight",
        category: "Annotations",
        isBinded: true,
        value: annotationHeight,
        description:
          "Bindable value reporting the measured height (in pixels) of the rendered annotation markup, via `bind:clientHeight`.",
      },
      {
        name: "showIcon",
        category: "Display",
        value: false,
        description:
          "Whether to show an 'i' info button alongside each chart, which toggles display of that chart's `moreInfo` content.",
      },
      {
        name: "moreInfo",
        category: "Display",
        value: "Additional information shown in the accordion.",
        visible: { name: "showIcon", value: true },
        rows: 3,
        description:
          "HTML/text content shown in an accordion when the 'i' info button (`showIcon`) is clicked, for the single chart case (used to build the default `allData` entry when `allData` is not supplied directly).",
      },
      {
        name: "markerRadius",
        category: "Display",
        value: 12,
        description:
          "Radius (in pixels) of the circular marker. Defaults to half of `chartHeight` if not supplied.",
      },
      {
        name: "numberOfTicks",
        category: "Axis",
        value: 5,
        visible: { name: "showAxis", value: true },
        description:
          "The approximate number of ticks to display along the axis, passed through to the internal `Axis` component.",
      },
      {
        name: "floor",
        category: "Axis",
        value: 0,
        visible: { name: "showAxis", value: true },
        description:
          "Passed through to the internal `Axis` component to constrain the lowest 'nice' tick value.",
      },
      {
        name: "ceiling",
        category: "Axis",
        value: 10,
        visible: { name: "showAxis", value: true },
        description:
          "Passed through to the internal `Axis` component to constrain the highest 'nice' tick value.",
      },
      {
        name: "polarity",
        category: "Axis",
        options: ["standard", "reverse"],
        description:
          "Set to 'reverse' to flip the chart's domain (and the order the colour-scale bins are applied in).",
      },
      {
        name: "skew",
        category: "Colours",
        value: false,
        description:
          "Whether the colour scale should be skewed so its midpoint sits at `averageValue` rather than the midpoint of the domain.",
      },
      {
        name: "showTickMarks",
        category: "Axis",
        value: true,
        visible: { name: "showAxis", value: true },
        description:
          "Passed through to the internal `Axis` component. Set to true to show short tick marks at each tick.",
      },
      {
        name: "showGridlines",
        category: "Axis",
        value: false,
        visible: { name: "showAxis", value: true },
        description:
          "Passed through to the internal `Axis` component. Set to true to show gridlines extending from each tick.",
      },
      {
        name: "niceTicks",
        category: "Axis",
        value: true,
        visible: { name: "showAxis", value: true },
        description:
          "Passed through to the internal `Axis` component. Set to true to let it choose 'nice' rounded tick values.",
      },
      {
        name: "labelFormatter",
        category: "Axis",
        value: function (tick, index, ticksArrayLength) {
          return tick;
        },
        functionElements: {
          functionAsString: `function labelFormatter(tick, index, ticksArrayLength) { return tick; }`,
        },
        visible: { name: "showAxis", value: true },
        description:
          "Optional function: (tick, index, ticksArrayLength) => string | number, passed through to the internal `Axis` component to format each tick label.",
      },
      {
        name: "ticksDomain",
        category: "Axis",
        isBinded: true,
        value: ticksDomain,
        description:
          "Bindable array, populated by the internal `Axis` component with the calculated tick values.",
      },
      {
        name: "axisDomain",
        category: "Axis",
        isBinded: true,
        value: axisDomain,
        description:
          "Bindable array, updated by the internal `Axis` component with the full domain (including any padding) once calculated.",
      },
      {
        name: "getChartDomain",
        category: "Event Handlers",
        functionElements: {
          functionAsString: `function (chartDomain) {
  // Called whenever the computed [min, max] chart domain changes.
}`,
        },
        value: function (chartDomain) {},
        description:
          "Optional callback: (chartDomain: [number, number]) => void, called whenever the component's internally computed chart domain changes.",
      },
      {
        name: "distribution",
        category: "Data",
        value: [1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 8, 9],
        description:
          "Array of numbers used to compute the decile/segment bin boundaries and (when `tallAnnotation` is true) the small histogram drawn above an annotation.",
      },
      {
        name: "averageValue",
        category: "Data",
        value: 5,
        visible: { name: "showAverage", value: true },
        description:
          "The value used to position the 'Average' marker/label (shown when `showAverage` is true) and, when `skew` is true, to skew the colour scale.",
      },
      {
        name: "options",
        category: "Advanced",
        value: ["Pikachu", "Charmander", "Bulbasaur", "Charazard"],
        description: {
          markdown: true,
          arr: [
            `Only this array's <code>length</code> is used internally - it sizes the array that tracks which charts' 'more info' accordions (see <code>showIcon</code>/<code>moreInfo</code>) are currently open. Keep its length in sync with the number of entries in <code>allData</code>.`,
          ],
        },
      },
      {
        name: "rowData",
        category: "Data",
        isProp: false,
        description: {
          markdown: true,
          arr: [
            `Array of per-marker data for a single chart (e.g. <code>[{ value, color, opacity, annotation }]</code>). Defaults to a single row built from <code>value</code>, <code>color</code>, <code>opacity</code> and <code>annotation</code>. This demo exercises that default via the simpler scalar props above rather than overriding <code>rowData</code> directly; it is only needed when a single chart requires several independently-styled markers.`,
          ],
        },
      },
      {
        name: "allData",
        category: "Data",
        value: [
          {
            label: "Pikachu",
            rowData: [{ value: 5 }],
            moreInfo: "Electric-type Pokémon.",
          },
          {
            label: "Charmander",
            rowData: [{ value: 4 }],
            moreInfo: "Fire-type Pokémon.",
          },
          {
            label: "Bulbasaur",
            rowData: [{ value: 2 }],
            moreInfo: "Grass/Poison-type Pokémon.",
          },
          {
            label: "Charazard",
            rowData: [{ value: 3 }],
            moreInfo: "Fire/Flying-type Pokémon.",
          },
        ],
        description:
          "Use this prop to create multiple position charts. Provide an array of objects, each with a `rowData` array (containing at least a `value` key) and optionally `label`, `chartHeight` and `moreInfo` keys. Overrides the single-chart demo built from `value`/`min`/`max`/`label`.",
      },
      {
        name: "markerStyles",
        category: "Advanced",
        value: { all: {} },
        description: {
          markdown: true,
          arr: [
            `An object mapping 'tier' names to style overrides (e.g. <code>color</code>, <code>opacity</code>) which are merged onto rows assigned to that tier by <code>assignMarkerTier</code>.`,
          ],
        },
      },
      {
        name: "assignMarkerTier",
        category: "Advanced",
        functionElements: {
          functionAsString: `function (tier, el) { return true; }`,
        },
        value: function (tier, el) {
          return true;
        },
        description:
          "Function: (tier, chart) => boolean, used to decide which `markerStyles` tier each row belongs to. Returning true for the first checked tier assigns the row to it.",
      },
      {
        name: "interactiveMarkers",
        category: "Markers",
        value: true,
        description:
          "Whether markers respond to click/hover/keyboard interaction (showing the tooltip and firing the onClick/onMouseEnter/onMouseLeave marker events).",
      },
      {
        name: "labelText",
        category: "Markers",
        value: "hello world",
        description:
          "Text label passed through to the tooltip (`ValueLabel`) shown when a marker is active.",
      },
      {
        name: "tooltipContent",
        category: "Markers",
        value: "",
        description:
          "Content passed through to the tooltip (`ValueLabel`) shown when a marker is active.",
      },
      {
        name: "tooltipSnippet",
        category: "Markers",
        isProp: false,
        description:
          "Optional Svelte snippet passed through to the tooltip (`ValueLabel`) for fully custom tooltip content. Cannot be set via this demo UI.",
      },
      {
        name: "container",
        category: "Advanced",
        isProp: false,
        description: {
          markdown: true,
          arr: [
            `A reference to a containing DOM element, used to calculate tooltip positioning relative to it. In practice the component immediately overwrites this with its own root element via <code>bind:this</code>, so it cannot be meaningfully set from outside.`,
          ],
        },
      },
      {
        name: "x",
        category: "Markers",
        value: 0,
        description: "Passed through to the tooltip (`ValueLabel`) component.",
      },
      {
        name: "y",
        category: "Markers",
        value: 0,
        description: "Passed through to the tooltip (`ValueLabel`) component.",
      },
      {
        name: "yFunction",
        category: "Markers",
        functionElements: {
          functionAsString: `function () { return 10; }`,
        },
        value: function () {
          return 10;
        },
        description:
          "Function passed through to the tooltip (`ValueLabel`) component.",
      },
      {
        name: "currentMousePosition",
        category: "Markers",
        isProp: false,
        description:
          "Tracks the mouse position ([x, y]) when a marker is hovered/clicked, used by the tooltip (`ValueLabel`). Updated internally by `onMouseEnterMarker`/`onClickMarker`; not editable from this demo UI.",
      },
      {
        name: "markerRect",
        category: "Markers",
        isProp: false,
        description:
          "Tracks the bounding rect of the currently hovered marker, used by the tooltip (`ValueLabel`). Updated internally by `onMouseEnterMarker`; not editable from this demo UI.",
      },
      {
        name: "activeMarkerId",
        category: "Markers",
        isBinded: true,
        value: activeMarkerId,
        description:
          "Bindable ID of the marker currently being hovered/clicked on (also used to dim all other markers).",
      },
      {
        name: "onClickIcon",
        category: "Event Handlers",
        functionElements: {
          functionAsString: `function (label) {
  openLabel = openLabel === label ? null : label;
}`,
        },
        value: function (label) {},
        description: {
          markdown: true,
          arr: [
            `Function: (label) => void. Note: this prop is currently not used within the component's internal logic (the 'i' info button instead calls an internal toggle function directly), and its default implementation references an undeclared <code>openLabel</code> variable.`,
          ],
        },
      },
      {
        name: "onClickMarker",
        category: "Event Handlers",
        functionElements: {
          functionAsString: `function (event, marker, markerId) {
  onClickMarkerFunctionElementsData.counter += 1;
}`,
          counter: 0,
        },
        value: function (event, marker, markerId) {
          onClickMarkerFunctionElementsData.counter += 1;
        },
        description:
          "Function called when a user clicks a marker: (event, marker, markerId) => void.",
      },
      {
        name: "onMouseEnterMarker",
        category: "Event Handlers",
        functionElements: {
          functionAsString: `function (event, marker, markerId, rect) {
  onMouseEnterMarkerFunctionElementsData.counter += 1;
}`,
          counter: 0,
        },
        value: function (event, marker, markerId, rect) {
          onMouseEnterMarkerFunctionElementsData.counter += 1;
        },
        description:
          "Function called when a user's mouse enters a marker: (event, marker, markerId, rect) => void.",
      },
      {
        name: "onMouseLeaveMarker",
        category: "Event Handlers",
        functionElements: {
          functionAsString: `function (event, marker, dataId) {
  onMouseLeaveMarkerFunctionElementsData.counter += 1;
}`,
          counter: 0,
        },
        value: function (event, marker, dataId) {
          onMouseLeaveMarkerFunctionElementsData.counter += 1;
        },
        description:
          "Function called when a user's mouse leaves a marker: (event, marker, dataId) => void.",
      },
    ]),
  );

  /**
   * DONOTTOUCH *
   * && 		Defining functions. generateValuesArray is used to create our arrays which track the $state() and $derived() props. getValue can used to access a reactive value from the $state() based on the prop name.
   */
  let generateValuesArray = function (
    parametersSourceArray,
    isEditableBoolean,
    derivedParametersObject,
  ) {
    return parametersSourceArray.map((el) => {
      let value = derivedParametersObject[el.name] ?? el.value;

      return el.isEditable === isEditableBoolean && value != null
        ? typeof value === "object"
          ? JSON.stringify(value, null, 2)
          : value
        : null;
    });
  };

  let getValue = function (fieldName) {
    return statedParametersValuesArray[
      parametersSourceArray?.findIndex((el) => el.name === fieldName)
    ];
  };

  /**
   * DONOTTOUCH *
   * && 		statedParametersValuesArray tracks the values of $state() props as they are modified by the user using the demo UI.
   */
  let statedParametersValuesArray = $state(
    generateValuesArray(parametersSourceArray, true, {}),
  );

  /**
   *  !  Step 4 - Define values for derived parameters, and add them to.
   *  CUSTOMISETHIS  Add any additional parameters which are calculated based on other parameters.
   *  && 		Here you can define calculations for any additional component parameters which - rather than being set by the user - are calculated based on the value of other parameters.
   *  &&    Next, add the variables to the derivedParametersObject.
   *
   *  &&    (e.g. let derivedProp = $derived(...code for calculating value here), then derivedParametersObject = $derived({ derivedProp }))
   *
   *  &&    Note that these parameters still need to be listed in the source array (with a null or absent value).
   *  &&    You must then also combine them into the derivedParametersObject below so that they are passed to the component.
   *  &&     The getValue() function can be helpful for deriving props based on the value of $state() prop.
   */
  let derivedParametersObject = $derived({});

  /**
   * DONOTTOUCH *
   * &&     derivedParametersValuesArray tracks the values of $derived() and fixed props.
   */
  let derivedParametersValuesArray = $derived(
    generateValuesArray(parametersSourceArray, false, derivedParametersObject),
  );

  /**
   * DONOTTOUCH *
   * && 		parametersValuesArray's is a one-to-one mapping to the source array which tracks whether a parameter should be visible in the demo UI.
   */
  let parametersVisibleArray = $derived(
    trackVisibleParameters(parametersSourceArray, statedParametersValuesArray),
  );

  /**
   * DONOTTOUCH *
   * && 		parametersObject takes the props to be passed to the component and converts them into a (parameterName: parameterValue) pattern
   * &&     parametersParsingErrorsArray tracks any errors due to attempting to use JSON.parse() on strings which do not convert to valid JavaScript objects.
   * &&     $effect() is then use to update parametersParsingErrorsObject, which tracks when errors and fixes occur.
   */

  let [parametersObject, parametersParsingErrorsArray] = $derived(
    createParametersObject(
      parametersSourceArray,
      statedParametersValuesArray,
      derivedParametersValuesArray,
    ),
  );

  let parametersParsingErrorsObject = $state({});

  $effect(() => {
    parametersParsingErrorsArray.forEach((el) => {
      parametersParsingErrorsObject[el] = true;
    });

    Object.keys(parametersParsingErrorsObject).forEach((el) => {
      if (!parametersParsingErrorsArray.includes(el)) {
        parametersParsingErrorsObject[el] = false;
      }
    });
  });

  /**
   * DONOTTOUCH *
   * && 		copyParametersToClipboard simply takes the set of props being passed to the component, and replaces any function with their functionAsString property. This is necessary because actual functions cannot be written to parsed into a string, and therefore can't be copied to the clipboard.
   */

  let copyParametersToClipboardObject = $derived(
    Object.fromEntries(
      Object.entries(parametersObject).map(([key, value]) => [
        key,
        typeof value === "function"
          ? parametersSourceArray.find((el) => el.name === key)
              ?.functionElements?.functionAsString
          : value,
      ]),
    ),
  );
</script>

<!--
&&  WrapperNameAndStatus and WrapperInformation are passed to the WrapperDetails component. They are also exported and then imported on the homepage, and then used (again by the WrapperDetails component) to provide a link and info to this component. 
  -->

{#snippet WrapperNameAndStatus(name, folder, subFolder, homepage)}
  <BaseNameAndStatus
    {name}
    {folder}
    {subFolder}
    {homepage}
    {statusObject}
    parentFolder="components-update"
  ></BaseNameAndStatus>
{/snippet}

{#snippet WrapperInformation(homepage)}
  <BaseInformation {homepage} {detailsArray} {connectedComponentsArray}
  ></BaseInformation>
{/snippet}

<!-- 
  !   Step 5 - Create a context for the component and pass in any binded props using the bind:directive
  CUSTOMISETHIS   Create a context in which your component is commonly used (e.g. wrap chart components within SVGs). Pass through binded props separately (e.g. <Component {...parametersOnject} bind:bindedProp></Component>)
 -->
{#snippet Component()}
  <div class="p-8">
    <PositionChart
      {...parametersObject}
      bind:chartWidth
      bind:ticksDomain
      bind:axisDomain
      bind:annotationHeight
      bind:activeMarkerId
    ></PositionChart>
  </div>
{/snippet}

<!--
DONOTTOUCH  *
&&          Uses snippets to render metadata for the component.
-->
<WrapperDetailsUpdate
  wrapper={{
    component: { WrapperInformation, WrapperNameAndStatus },
    name: pageName,
  }}
  homepage={false}
></WrapperDetailsUpdate>

<!-- 
  DONOTTOUCH  *
  &&          Renders toast components based on tracking parsing errors and fixes.
 -->
<ParsingErrorToastsContainer
  {parametersParsingErrorsArray}
  {parametersParsingErrorsObject}
  onCloseFunction={(key) =>
    parametersParsingErrorsArray.filter((el) => el != key)}
></ParsingErrorToastsContainer>

<!--
    DONOTTOUCH  *
    &&          Renders the demo UI and the component itself.
-->
<ComponentDemo
  {Component}
  bind:demoScreenWidth
  {parametersSourceArray}
  bind:statedParametersValuesArray
  {derivedParametersValuesArray}
  {parametersVisibleArray}
  {parametersParsingErrorsObject}
  {copyParametersToClipboardObject}
></ComponentDemo>

<!--
    DONOTTOUCH  *
    &&          Creates a list of examples where the component is used (if any examples exist).
-->
<div id="examples" data-role="examples-section">
  <Examples data={data.deprivationDomainData}></Examples>
</div>
