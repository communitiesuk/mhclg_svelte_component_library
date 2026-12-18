export const basicMasthead = `
<script>
  import Masthead from "$lib/components/ui/Masthead.svelte";
</script>

<Masthead
  title="Design your service using GOV.UK styles, components and patterns"
  description="Use this design system to make government services consistent with GOV.UK. Learn from the research and experience of other service teams and avoid repeating work that's already been done."
  buttonText="Get started"
  buttonHref="/get-started/"
/>`;

export const customColorMasthead = `
<script>
  import Masthead from "$lib/components/ui/Masthead.svelte";
</script>

<Masthead
  title="Apply for a licence"
  description="Find out if you need a licence and how to apply for one online."
  backgroundColor="#00703c"
  textColor="#FFFFFF"
  buttonText="Start now"
  buttonHref="/apply/"
  imageAlt=""
/>`;

export const noButtonMasthead = `
<script>
  import Masthead from "$lib/components/ui/Masthead.svelte";
</script>

<Masthead
  title="Check the status of your application"
  description="Track an application you've already submitted using your reference number."
  includeButton={false}
/>`;

export const contentSnippetMasthead = `
<script>
  import Masthead from "$lib/components/ui/Masthead.svelte";
</script>

<Masthead
  title="Report a problem with a service"
  description="Tell us what went wrong so we can fix it."
  includeButton={false}
>
  {#snippet contentSnippet()}
    <form class="govuk-!-margin-top-6">
      <div class="govuk-form-group">
        <label class="govuk-label" for="reference" style="color: #fff;">
          Your reference number
        </label>
        <input class="govuk-input govuk-input--width-10" id="reference" name="reference" type="text" style="color: #0b0c0c;" />
      </div>
      <button class="govuk-button govuk-button--inverse" data-module="govuk-button">
        Continue
      </button>
    </form>
  {/snippet}
</Masthead>`;
