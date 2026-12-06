# @local/date-picker

A date picker without a framework and without a custom element: dates, weeks, months, quarters, years and times; one,
several or a range. It renders into the shadow root of any container, and to a string on the server.

```ts
import { createDatePicker } from '@local/date-picker';

const picker = createDatePicker({ selectionMode: 'dateRange', onChange: (value) => console.log(value) });

picker.render(document.querySelector('#calendar')!);
```

It needs Temporal: the latest Chrome, Edge, Firefox or Safari; Node 26 or newer for server-side rendering.

The documentation (guide, live examples, API): https://js-works.github.io/essential-components/docs/universal/date-picker/,
its source in `docs/` of this package.
