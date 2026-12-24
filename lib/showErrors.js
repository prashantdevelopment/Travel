import { flushSync } from 'react-dom';

// Shows a form's errors and takes the visitor to the first one. Drawn at once (flushSync), because the
// field can only be found and focused after its error is on the page. Returns true when there are any.
export function showErrors(form, setErrors, errors) {
  flushSync(() => setErrors(errors));
  form.querySelector('[aria-invalid="true"], button.bad, fieldset[aria-describedby] input')?.focus();
  return Object.keys(errors).length > 0;
}
