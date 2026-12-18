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
    progress: "In progress",
    statusRows: [
      {
        obj: { Accessible: false, Responsive: false, "Prog. enhanced": false },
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
  let descriptionArray = ["Map for visualising geographic data."];

  let contextArray = [
    "Explain here the different contexts in which the component should be used.",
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
  import { replaceState } from "$app/navigation";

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

  import Map from "$lib/components/data-vis/map/Map.svelte";

  let { data } = $props();
  $inspect(data.dataInFormatForMap);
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

  let clickedArea = $state(["Northumberland"]);
  let hoveredArea = $state(null);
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
        name: "interactive",
        category: "UI",
        value: true,
        description: "Turn on/off the interactvity funtion for the maps",
      },
      {
        name: "cooperativeGestures",
        isProp: true,
        description:
          "Make it harder for users to accidentally interact with the map, recommended",
        value: true,
        category: "UI",
      },
      {
        name: "standardControls",
        isProp: true,
        description:
          "Use the default set of controls in the default position, recommended",
        value: true,
        category: "UI",
      },
      {
        name: "navigationControl",
        isProp: true,
        description:
          "Add zoom in and out, and 'reset bearing to north' buttons",
        value: true,
        category: "UI",
        visible: { name: "standardControls", value: false },
      },
      {
        name: "maxZoom",
        isProp: true,
        description: "The maximum zoom level, up to 22",
        value: 15,
        category: "View",
      },
      {
        name: "minZoom",
        isProp: true,
        description: "The minimum zoom level, at least 0",
        value: 0,
        category: "View",
      },
      {
        name: "navigationControlPosition",
        isProp: true,
        description: "The location of the navigation control",
        value: "top-left",
        options: ["top-left", "top-right", "bottom-left", "bottom-right"],
        category: "UI",
        visible: [
          { name: "standardControls", value: false },
          { name: "navigationControl", value: true },
        ],
      },
      {
        name: "geolocateControl",
        isProp: true,
        description: "Add 'find my location' button",
        value: true,
        category: "UI",
        visible: { name: "standardControls", value: false },
      },
      {
        name: "geolocateControlPosition",
        isProp: true,
        description: "The location of the geo-location control",
        value: "top-left",
        options: ["top-left", "top-right", "bottom-left", "bottom-right"],
        category: "UI",
        visible: [
          { name: "standardControls", value: false },
          { name: "geolocateControl", value: true },
        ],
      },
      {
        name: "fullscreenControl",
        isProp: true,
        description: "Add 'full screen' button",
        value: true,
        category: "UI",
        visible: { name: "standardControls", value: false },
      },
      {
        name: "fullscreenControlPosition",
        isProp: true,
        description: "The location of the full screen control",
        value: "top-left",
        options: ["top-left", "top-right", "bottom-left", "bottom-right"],
        category: "UI",
        visible: [
          { name: "standardControls", value: false },
          { name: "fullscreenControl", value: true },
        ],
      },
      {
        name: "scaleControl",
        isProp: true,
        description: "Add scale",
        value: true,
        category: "UI",
        visible: { name: "standardControls", value: false },
      },
      {
        name: "scaleControlPosition",
        isProp: true,
        description: "The location of the scale",
        value: "bottom-left",
        options: ["top-left", "top-right", "bottom-left", "bottom-right"],
        category: "UI",
        visible: [
          { name: "standardControls", value: false },
          { name: "scaleControl", value: true },
        ],
      },
      {
        name: "scaleControlUnit",
        isProp: true,
        description: "The units of the scale",
        value: "metric",
        options: ["imperial", "metric", "nautical"],
        category: "UI",
        visible: [
          { name: "standardControls", value: false },
          { name: "scaleControl", value: true },
        ],
      },
      {
        name: "mapHeight",
        category: "Styling",
        isProp: true,
        value: "400px",
        description: "Set height of map",
      },
      {
        name: "showLegend",
        category: "Styling",
        isProp: true,
        value: false,
        description: "Show the map Legend",
      },
      {
        name: "styleSheet",
        isProp: true,
        description: {
          markdown: true,
          arr: [
            "The stylesheet affects how the base map looks, either use one of these options, or the url of a stylesheet or pass an object in the <a href='https://maplibre.org/maplibre-style-spec/root/'> maplibre style format</a>",
          ],
        },
        options: [
          "Carto-light",
          "Carto-dark",
          "https://raw.githubusercontent.com/fryford/imdmap/refs/heads/master/data/style.json",
          "https://raw.githubusercontent.com/ONSvisual/svelte-maps/refs/heads/main/dist/data/style-ons-light.json",
          { version: 8, sources: {}, layers: [] },
        ],

        category: "Styling",
      },
      {
        name: "colorPalette",
        isProp: true,
        description: "The colour palette to use for data visualisation",
        options: [
          "YlGn",
          "YlGnBu",
          "GnBu",
          "BuGn",
          "PuBuGn",
          "PuBu",
          "BuPu",
          "RdPu",
          "PuRd",
          "OrRd",
          "YlOrRd",
          "YlOrBr",
          "Purples",
          "Blues",
          "Greens",
          "Oranges",
          "Reds",
          "Greys",
          "PuOr",
          "BrBG",
          "PRGn",
          "PiYG",
          "RdBu",
          "RdGy",
          "RdYlBu",
          "Spectral",
          "RdYlGn",
          "Accent",
          "Dark2",
          "Paired",
          "Pastel1",
          "Pastel2",
          "Set1",
          "Set2",
          "Set3",
          "custom",
        ],
        value: "YlGnBu",
        category: "Styling",
      },
      {
        name: "setCustomPalette",
        isProp: true,
        category: "Styling",
        value: false,
        description: " Set wheather a custom palllet will be used",
      },
      {
        name: "customPalette",
        isProp: true,
        category: "Styling",
        value: ["#979e4f"],
        visable: { name: "setCustomPalette", value: true },
        description:
          "Pass in an array of colours you want to be used in a custom palette. Write in a hex format",
      },
      {
        name: "showBorder",
        isProp: true,
        description: "Show the borders between areas",
        value: true,
        category: "Styling",
      },
      {
        name: "maxBorderWidth",
        isProp: true,
        description:
          "Borders get gradually thicker with zoom level, this is the maximum thickness, in pixels",
        value: 1.5,
        category: "Styling",
        visible: { name: "showBorder", value: true },
      },
      {
        name: "fillOpacity",
        isProp: true,
        description: "The opacity for the fill layer, a value between 0 and 1",
        value: 0.5,
        category: "Styling",
      },
      {
        name: "changeOpacityOnHover",
        isProp: true,
        description:
          "Change the opacity of the hovered area - uses the 'hoverOpacity' value",
        value: true,
        category: "Styling",
      },
      {
        name: "legendSnippet",
        isProp: true,
        description: "Pass in a snippet for the map legend",
        value: undefined,
        category: "Styling",
      },
      {
        name: "hoverOpacity",
        isProp: true,
        category: "Styling",
        description:
          "The opacity for an area that is hovered, a value between 0 and 1",
        value: 0.8,
        visible: { name: "changeOpacityOnHover", value: true },
      },
      {
        name: "tooltip",
        isProp: true,
        description: "Show a tooltip when hovering over an area",
        category: "UI",
        value: true,
      },
      {
        name: "clickToZoom",
        isProp: true,
        description: "Zoom to an area when a user clicks it",
        category: "UI",
        value: true,
      },
      {
        name: "geoType",
        isProp: true,
        description: "The geography level",
        category: "Data",
        value: "ltla",
        options: ["cauth", "ctry", "cty", "ltla", "mcty", "rgn", "uk", "utla"],
      },
      {
        name: "areaCode",
        isProp: true,
        category: "Data",
        value: "",
        description: "Pass in an area code to render one tile.",
      },
      {
        name: "countries",
        isProp: true,
        category: "Data",
        value: ["england"],
        description: "Pass in countires you want the topo layer to render.",
      },
      {
        name: "geoSource",
        isProp: true,
        description: "Tiles or maps",
        category: "Data",
        value: "file",
        options: ["tiles", "file", "none"],
      },
      {
        name: "tileSource",
        isProp: true,
        description: "A URL to get the vector tiles from",
        category: "Data",
        value: "http://localhost:8080/{z}/{x}/{y}.pbf",
        visible: { name: "geoSource", value: "tiles" },
      },
      {
        name: "vectorLayerName",
        isProp: true,
        category: "Data",
        value: "LSOA",
        description:
          "The name of the source layer within the vector tiles that should be rendered.",
        visible: { name: "geoSource", value: "tiles" },
      },
      {
        name: "vectorMetricProperty",
        isProp: true,
        category: "Data",
        value: "Index of Multiple Deprivation (IMD) Decile",
        description:
          "The name of the property, within the vector tile's data, that should be used to colour the map (unless 'externalData' is set, in which case 'metric' is used instead).",
        visible: { name: "geoSource", value: "tiles" },
      },
      {
        name: "externalData",
        isProp: true,
        category: "Data",
        value: null,
        description:
          "Optional externally-joined data. When set (not null), vector tile layers are coloured using 'metric' rather than 'vectorMetricProperty'.",
        visible: { name: "geoSource", value: "tiles" },
      },
      {
        name: "geojsonPromoteId",
        isProp: true,
        category: "Data",
        value: "areanm",
        description:
          "The property used to uniquely identify features when 'geoSource' is 'file'. Used (alongside 'promoteProperty' for vector tiles) to match clicked/selected areas against 'areaToColorLookup'.",
      },
      {
        name: "borderColor",
        isProp: true,
        category: "Styling",
        value: "#003300",
        description: "The colour of the borders between areas.",
      },
      {
        name: "labelSourceLayer",
        isProp: true,
        category: "Data",
        value: "place",
        description:
          "The name of the source layer used for place labels. Currently not used within the component's internal logic - the label source layer is currently hard-coded to 'place'.",
      },
      {
        name: "clickedArea",
        isProp: true,
        category: "Data",
        value: ["Northumberland"],
        isBinded: true,
        description:
          "A bindable array of the areas that have been clicked on the map, or otherwise selected from an another component.",
      },
      {
        name: "areaToColorLookup",
        isProp: true,
        category: "Data",
        value: {
          Northumberland: "pink",
          Leeds: "yellow",
          Doncaster: "teal",
        },
        description: "Lookup for the border colours. ",
      },
      {
        name: "hoveredArea",
        isProp: true,
        category: "Data",
        isBinded: true,
        value: null,
        description:
          "A bindable property tracking the id of the area currently hovered on the map, or otherwise set by another component.",
      },
      {
        name: "year",
        isProp: true,
        category: "Data",
        value: 2022,
        options: data.years,
      },
      {
        name: "metric",
        isProp: true,
        category: "Data",
        options: data.metrics,
      },
      {
        name: "breaksType",
        isProp: true,
        category: "Data",
        options: ["quantile", "jenks", "custom"],
        description: "The method for splitting your data into groups",
      },
      {
        name: "customBreaks",
        isProp: true,
        value: [20, 40, 60, 80, 100],
        category: "Data",
        description:
          "Split the data into you own groups. Breaks must equal or be less the numberOfBreaks",
      },
      {
        name: "numberOfBreaks",
        isProp: true,
        category: "Data",
        value: 5,
        options: [3, 4, 5, 6, 7, 8],
        description: "The number of groups to split your data into",
      },
      {
        name: "dummyData",
        category: "Data",
        value: [
          {
            year: 2022,
            data: [
              {
                areaCode: "E2020202",
                areaName: "Sdfsa",
                data: {
                  "Household waste recycling rate": 23.5,
                  "Other measure": 493,
                  "Something else": 2,
                },
              },
              {
                areaCode: "E2020203",
                areaName: "Dsfd",
                data: {
                  "Household waste recycling rate": 23.5,
                  "Other measure": 493,
                  "Something else": 2,
                },
              },
            ],
          },
          {
            year: 2021,
            data: [
              {
                areaCode: "E2020202",
                areaName: "Sdfsa",
                data: {
                  "Household waste recycling rate": 23.5,
                  "Other measure": 493,
                  "Something else": 2,
                },
              },
              "etc.",
            ],
          },
          "etc.",
        ],
        visible: true,
        isProp: false,
        description: `An example of the format that 'data' needs to be in. Don't pass 'dummyData' as a prop, just use 'data'.`,
      },
      {
        name: "data",
        category: "Data",
        visible: false,
        value: data.dataInFormatForMap,
      },
      {
        name: "center",
        isProp: true,
        category: "View",
        value: [-2.5, 53],
        description: "The initial centre of the map, in [lng, lat] form",
      },

      {
        name: "setMaxBounds",
        isProp: true,
        value: false,
        category: "View",
        description:
          "Set the max bounds of the map. Binds the viewpory to the area between a SW point and NE point.",
      },

      {
        name: "maxBoundsCoords",
        isProp: true,
        category: "View",
        value: [
          [-10, 49],
          [5, 60],
        ],
        visible: { name: "setMaxBounds", value: true },
        description:
          "Set the max bounds of the map. Binds the viewpory to the area between a SW point and NE point. Pass values in [[lng, lat], [lng, lat]] form",
      },
      {
        name: "zoom",
        isProp: true,
        category: "View",
        value: 5,
        description: "The initial zoom level",
      },
      {
        name: "hash",
        isProp: true,
        description:
          "Set to true to track the map viewport in the URL hash. If the URL hash is set, that overrides initial viewport settings.",
        category: "View",
        value: false,
      },
      {
        name: "useInitialHash",
        isProp: true,
        description:
          "If the URL has a valid hash that will override initial viewport settings, even if hash is false. Recommended.",
        value: true,
        category: "View",
      },
      {
        name: "updateHash",
        isProp: true,
        description:
          "Pass a function to control how the map viewport is written to the URL hash when 'hash' is true",
        value: (u) => {
          replaceState(u, page.state);
        },
        functionElements: {
          functionAsString: `(u) => { replaceState(u, page.state); }`,
        },
        category: "View",
        visible: { name: "hash", value: true },
      },
      {
        name: "onload",
        isProp: true,
        description: "Pass a function to use when the map loads",
        value: () => {
          console.log("loaded");
        },
        functionElements: {
          functionAsString: `() => { console.log("loaded"); }`,
        },
        category: "Events",
      },
      {
        name: "onidle",
        isProp: true,
        description: "Pass a function to use when the map is idle",
        value: () => {
          console.log("idle");
        },
        functionElements: {
          functionAsString: `() => { console.log("idle"); }`,
        },
        category: "Events",
      },
      {
        name: "onerror",
        isProp: true,
        description: "Pass a function to use when the map encounters an error",
        value: (error) => {
          console.log("error", error);
        },
        functionElements: {
          functionAsString: `(error) => { console.log("error", error); }`,
        },
        category: "Events",
      },
      {
        name: "onclick",
        isProp: true,
        description: "Pass a function to use when the map is clicked",
        value: (e) => {
          console.log("click", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("click", e); }`,
        },
        category: "Events",
      },
      {
        name: "ondblclick",
        isProp: true,
        description: "Pass a function to use when the map is double-clicked",
        value: (e) => {
          console.log("dblclick", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("dblclick", e); }`,
        },
        category: "Events",
      },
      {
        name: "onmousemove",
        isProp: true,
        description: "Pass a function to use when the mouse moves over the map",
        value: (e) => {
          console.log("mousemove", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("mousemove", e); }`,
        },
        category: "Events",
      },
      {
        name: "oncontextmenu",
        isProp: true,
        description:
          "Pass a function to use when the map is right-clicked (context menu)",
        value: (e) => {
          console.log("contextmenu", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("contextmenu", e); }`,
        },
        category: "Events",
      },
      {
        name: "onmovestart",
        isProp: true,
        description: "Pass a function to use when the map starts moving",
        value: (e) => {
          console.log("movestart", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("movestart", e); }`,
        },
        category: "Events",
      },
      {
        name: "onmoveend",
        isProp: true,
        description: "Pass a function to use when the map stops moving",
        value: (e) => {
          console.log("moveend", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("moveend", e); }`,
        },
        category: "Events",
      },
      {
        name: "onzoomstart",
        isProp: true,
        description: "Pass a function to use when the map starts zooming",
        value: (e) => {
          console.log("zoomstart", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("zoomstart", e); }`,
        },
        category: "Events",
      },
      {
        name: "onzoom",
        isProp: true,
        description: "Pass a function to use while the map is zooming",
        value: (e) => {
          console.log("zoom", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("zoom", e); }`,
        },
        category: "Events",
      },
      {
        name: "onzoomend",
        isProp: true,
        description: "Pass a function to use when the map stops zooming",
        value: (e) => {
          console.log("zoomend", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("zoomend", e); }`,
        },
        category: "Events",
      },
      {
        name: "onpitch",
        isProp: true,
        description: "Pass a function to use when the map's pitch changes",
        value: (e) => {
          console.log("pitch", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("pitch", e); }`,
        },
        category: "Events",
      },
      {
        name: "onrotate",
        isProp: true,
        description: "Pass a function to use when the map is rotated",
        value: (e) => {
          console.log("rotate", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("rotate", e); }`,
        },
        category: "Events",
      },
      {
        name: "onwheel",
        isProp: true,
        description:
          "Pass a function to use when the mouse wheel is scrolled over the map",
        value: (e) => {
          console.log("wheel", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("wheel", e); }`,
        },
        category: "Events",
      },
      {
        name: "ondata",
        isProp: true,
        description:
          "Pass a function to use when the map fires a 'data' event (e.g. a source/tile has loaded)",
        value: (e) => {
          console.log("data", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("data", e); }`,
        },
        category: "Events",
      },
      {
        name: "onstyleload",
        isProp: true,
        description: "Pass a function to use when the map style has loaded",
        value: (e) => {
          console.log("styleload", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("styleload", e); }`,
        },
        category: "Events",
      },
      {
        name: "onstyledata",
        isProp: true,
        description:
          "Pass a function to use when the map fires a 'styledata' event",
        value: (e) => {
          console.log("styledata", e);
        },
        functionElements: {
          functionAsString: `(e) => { console.log("styledata", e); }`,
        },
        category: "Events",
      },
      {
        name: "tileSourceId",
        isProp: true,
        category: "Data",
        value: "LA",
        description: "",
      },
      {
        name: "promoteProperty",
        isProp: true,
        category: "Data",
        value: "lad19cd",
        description: "",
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
  <Map {...parametersObject} bind:clickedArea bind:hoveredArea></Map>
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
<div id="examples" data-role="examples-section"></div>
