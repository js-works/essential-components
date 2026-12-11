import type { ReactNode } from 'react';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import type { FieldOption } from '../../main/react/index.js';
import {
  createAutocompleteFieldComponent,
  createButtonComponent,
  createCheckboxComponent,
  createCheckboxGroupComponent,
  createComboFieldComponent,
  createDateFieldComponent,
  createRadioGroupComponent,
  createSelectFieldComponent,
  createTextFieldComponent,
} from '../../main/react/index.js';
import { COUNTRIES, DELIVERIES, LANGUAGES, loadPeople, PIZZA_SIZES, SKILLS, TOPPINGS } from '../choices.js';
import { demoI18nAdapter } from '../i18n.js';

export { mountReactDemo, REACT_TABS };

const TextField = createTextFieldComponent({ useI18n: () => demoI18nAdapter });

const SelectField = createSelectFieldComponent({ useI18n: () => demoI18nAdapter });

const ComboField = createComboFieldComponent({ useI18n: () => demoI18nAdapter });

const AutocompleteField = createAutocompleteFieldComponent({ useI18n: () => demoI18nAdapter });

const DateField = createDateFieldComponent({ useI18n: () => demoI18nAdapter });

const Checkbox = createCheckboxComponent({ useI18n: () => demoI18nAdapter });

const CheckboxGroup = createCheckboxGroupComponent({ useI18n: () => demoI18nAdapter });

const RadioGroup = createRadioGroupComponent({ useI18n: () => demoI18nAdapter });

const Button = createButtonComponent();

const START_TEAM: readonly FieldOption[] = [{ value: 'u10', label: 'Jane Doe' }];

const VARIANTS = ['secondary', 'primary', 'danger', 'subtle', 'link'] as const;

const SIZES = ['small', 'medium', 'large'] as const;

// The vertical tabs of the React page, in the order of the Universal page's (the markup is the page's, `forms-demo.ts`).
const REACT_TABS = [
  { id: 'text-field', title: 'Text field', content: () => <TextFieldDemo /> },
  { id: 'select', title: 'Select', content: () => <SelectDemo /> },
  { id: 'combo', title: 'Combo', content: () => <ComboDemo /> },
  { id: 'autocomplete', title: 'Autocomplete', content: () => <AutocompleteDemo /> },
  { id: 'date-field', title: 'Date field', content: () => <DateFieldDemo /> },
  { id: 'checkbox', title: 'Checkbox', content: () => <CheckboxDemo /> },
  { id: 'checkbox-group', title: 'Checkbox group', content: () => <CheckboxGroupDemo /> },
  { id: 'radio-group', title: 'Radio group', content: () => <RadioGroupDemo /> },
  { id: 'button', title: 'Button', content: () => <ButtonDemo /> },
] as const;

type DemoFormProps = {
  note: ReactNode;
  children: ReactNode;
};

// A tab's form: its note, its fields, Submit, and the submitted data.
function DemoForm({ note, children }: DemoFormProps) {
  const [submitted, setSubmitted] = useState('');

  return (
    <div className="ui-stack">
      <p className="ui-note">{note}</p>
      <form
        className="forms-demo__form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify(formEntries(new FormData(event.currentTarget))));
        }}
      >
        {children}
        <div className="ui-toolbar">
          <Button variant="primary">Submit</Button>
          <Button type="button" variant="subtle" disabled={submitted === ''} onClick={() => setSubmitted('')}>
            Clear the result
          </Button>
        </div>
      </form>
      <output className="ui-result forms-demo__result">{submitted}</output>
    </div>
  );
}

function TextFieldDemo() {
  const [email, setEmail] = useState('');

  return (
    <DemoForm
      note={
        <>
          <code>TextField</code>: a controlled field with a live description, and an uncontrolled one.
        </>
      }
    >
      <TextField
        name="email"
        label="Email"
        description={`${email.length} of 40 characters`}
        value={email}
        onChange={setEmail}
        required
        maxLength={40}
        autoComplete="off"
      />
      <TextField name="company" label="Company" defaultValue="Acme" />
      <div className="ui-toolbar">
        <Button type="button" onClick={() => setEmail('')}>Clear the email</Button>
      </div>
    </DemoForm>
  );
}

function SelectDemo() {
  const [language, setLanguage] = useState('en');

  return (
    <DemoForm
      note={
        <>
          <code>SelectField</code>: a controlled one, and several values.
        </>
      }
    >
      <SelectField
        name="language"
        label="Language"
        options={LANGUAGES}
        value={language}
        onChange={(values) => setLanguage(values[0] ?? '')}
        required
      />
      <SelectField name="languages" label="Other languages" options={LANGUAGES} multiple />
    </DemoForm>
  );
}

function ComboDemo() {
  const [skills, setSkills] = useState<readonly string[]>([]);

  return (
    <DemoForm
      note={
        <>
          <code>ComboField</code>: narrowed by typing; the skills controlled.
        </>
      }
    >
      <ComboField name="country" label="Country" options={COUNTRIES} placeholder="Type to search" />
      <ComboField
        name="skills"
        label="Skills"
        description={`${skills.length} picked`}
        options={SKILLS}
        values={skills}
        onChange={setSkills}
        multiple
      />
    </DemoForm>
  );
}

function AutocompleteDemo() {
  return (
    <DemoForm
      note={
        <>
          <code>AutocompleteField</code>: loaded while typing; the team starts with a person.
        </>
      }
    >
      <AutocompleteField name="mentor" label="Mentor" load={loadPeople} placeholder='Type a name ("fail" fails)' />
      <AutocompleteField name="team" label="Team" load={loadPeople} selectedOptions={START_TEAM} multiple />
    </DemoForm>
  );
}

function DateFieldDemo() {
  const [period, setPeriod] = useState('');

  return (
    <DemoForm
      note={
        <>
          <code>DateField</code>: several modes; the period controlled, its value as the description.
        </>
      }
    >
      <DateField name="start" label="Start" placeholder="Pick a day" required />
      <DateField
        name="period"
        label="Period"
        description={period === '' ? 'None yet' : period}
        selectionMode="dateRange"
        maxSheetCount={2}
        value={period}
        onChange={setPeriod}
      />
      <DateField name="quarter" label="Quarter" selectionMode="quarter" />
      <DateField name="days" label="Days off" selectionMode="dates" />
    </DemoForm>
  );
}

function CheckboxDemo() {
  const [newsletter, setNewsletter] = useState(true);

  return (
    <DemoForm
      note={
        <>
          <code>Checkbox</code>: the newsletter controlled.
        </>
      }
    >
      <Checkbox name="terms" label="I accept the terms" required />
      <Checkbox
        name="newsletter"
        label="Newsletter"
        description={newsletter ? 'You will get it once a month' : 'You will not get it'}
        checked={newsletter}
        onChange={setNewsletter}
      />
    </DemoForm>
  );
}

function CheckboxGroupDemo() {
  const [toppings, setToppings] = useState<readonly string[]>(['cheese']);

  return (
    <DemoForm
      note={
        <>
          <code>CheckboxGroup</code>: controlled, the values as the description.
        </>
      }
    >
      <CheckboxGroup
        name="toppings"
        label="Toppings"
        description={toppings.length === 0 ? 'None yet' : toppings.join(', ')}
        options={TOPPINGS}
        values={toppings}
        onChange={setToppings}
        required
      />
    </DemoForm>
  );
}

function RadioGroupDemo() {
  const [delivery, setDelivery] = useState('standard');

  return (
    <DemoForm
      note={
        <>
          <code>RadioGroup</code>: the delivery controlled.
        </>
      }
    >
      <RadioGroup name="size" label="Size" options={PIZZA_SIZES} orientation="horizontal" required />
      <RadioGroup
        name="delivery"
        label="Delivery"
        description={`Chosen: ${delivery}`}
        options={DELIVERIES}
        value={delivery}
        onChange={setDelivery}
      />
    </DemoForm>
  );
}

function ButtonDemo() {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="ui-stack">
      <p className="ui-note">
        <code>Button</code>: the variants in the three sizes, then disabled; <code>onClick</code>{' '}
        is React's own ({clicks} {clicks === 1 ? 'click' : 'clicks'}).
      </p>
      {SIZES.map((size) => (
        <div key={size} className="ui-toolbar">
          {VARIANTS.map((variant) => (
            <Button
              key={variant}
              type="button"
              variant={variant}
              size={size}
              onClick={() => setClicks(clicks + 1)}
            >
              {variant}
            </Button>
          ))}
        </div>
      ))}
      <div className="ui-toolbar">
        {VARIANTS.map((variant) => <Button key={variant} type="button" variant={variant} disabled>{variant}</Button>)}
      </div>
    </div>
  );
}

// The form's data as an object, a name with several values as an array.
function formEntries(data: FormData): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const key of new Set(data.keys())) {
    const values = data.getAll(key);

    result[key] = values.length === 1 ? values[0] : values;
  }

  return result;
}

// A React root per tab panel (`data-react-demo`, the tab's id).
function mountReactDemo(container: HTMLElement): () => void {
  const roots = REACT_TABS.map((tab) => {
    const root = createRoot(container.querySelector<HTMLElement>(`[data-react-demo="${tab.id}"]`)!);

    root.render(tab.content());

    return root;
  });

  return () => {
    for (const root of roots) {
      root.unmount();
    }
  };
}
