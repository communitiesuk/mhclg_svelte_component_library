<script>
  import { AccordionItem, Accordion } from "flowbite-svelte";

  import CodeBlock from "$lib/package-wrapping/CodeBlock.svelte";
  import * as codeBlocks from "./codeBlocks.js";

  import Masthead from "$lib/components/ui/Masthead.svelte";
  import homepageIllustration from "$lib/assets/images/homepage-illustration.svg";

  let accordionSnippetSections = [
    {
      id: "1",
      heading: "1. Basic masthead with a call-to-action button",
      content: BasicMasthead,
    },
    {
      id: "2",
      heading: "2. Masthead with custom colours",
      content: CustomColorMasthead,
    },
    {
      id: "3",
      heading: "3. Masthead without a button",
      content: NoButtonMasthead,
    },
    {
      id: "4",
      heading: "4. Masthead with custom content via contentSnippet",
      content: ContentSnippetMasthead,
    },
  ];
</script>

<div>
  <h5 class="underline underline-offset-4 my-6">
    Examples of specific use cases
  </h5>
  <Accordion
    activeClass="text-[#EA580C] focus:ring-2 focus:ring-[#EA580C]"
    inactiveClass="text-gray-500 dark:text-gray-400 hover:bg-slate-100"
    defaultClass="w-full"
  >
    {#each accordionSnippetSections as section}
      <AccordionItem>
        <span slot="header" class="text-lg">{section.heading}</span>
        <div class="bg-orange-50 p-5 flex flex-col gap-8">
          {@render section.content()}
        </div>
      </AccordionItem>
    {/each}
  </Accordion>
</div>

{#snippet BasicMasthead()}
  <div class="p-5 bg-white">
    <Masthead
      title="Design your service using GOV.UK styles, components and patterns"
      description="Use this design system to make government services consistent with GOV.UK. Learn from the research and experience of other service teams and avoid repeating work that's already been done."
      buttonText="Get started"
      buttonHref="/get-started/"
      imageSrc={homepageIllustration}
    />
  </div>
  <CodeBlock code={codeBlocks.basicMasthead} language="svelte"></CodeBlock>
{/snippet}

{#snippet CustomColorMasthead()}
  <div class="p-5 bg-white">
    <Masthead
      title="Apply for a licence"
      description="Find out if you need a licence and how to apply for one online."
      backgroundColor="#00703c"
      textColor="#FFFFFF"
      buttonText="Start now"
      buttonHref="/apply/"
      imageSrc={homepageIllustration}
      imageAlt=""
    />
  </div>
  <CodeBlock code={codeBlocks.customColorMasthead} language="svelte"
  ></CodeBlock>
{/snippet}

{#snippet NoButtonMasthead()}
  <div class="p-5 bg-white">
    <Masthead
      title="Check the status of your application"
      description="Track an application you've already submitted using your reference number."
      includeButton={false}
      imageSrc={homepageIllustration}
    />
  </div>
  <CodeBlock code={codeBlocks.noButtonMasthead} language="svelte"></CodeBlock>
{/snippet}

{#snippet ContentSnippetMasthead()}
  <div class="p-5 bg-white">
    <Masthead
      title="Report a problem with a service"
      description="Tell us what went wrong so we can fix it."
      includeButton={false}
      imageSrc={homepageIllustration}
    >
      {#snippet contentSnippet()}
        <form class="govuk-!-margin-top-6">
          <div class="govuk-form-group">
            <label class="govuk-label" for="reference" style="color: #fff;">
              Your reference number
            </label>
            <input
              class="govuk-input govuk-input--width-10"
              id="reference"
              name="reference"
              type="text"
              style="color: #0b0c0c;"
            />
          </div>
          <button
            class="govuk-button govuk-button--inverse"
            data-module="govuk-button"
          >
            Continue
          </button>
        </form>
      {/snippet}
    </Masthead>
  </div>
  <CodeBlock code={codeBlocks.contentSnippetMasthead} language="svelte"
  ></CodeBlock>
{/snippet}
