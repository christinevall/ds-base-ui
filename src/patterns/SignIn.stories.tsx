import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';

import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Form } from '../components/Form';
import type { FormProps } from '../components/Form';
import { Tabs } from '../components/Tabs';
import { TextField } from '../components/TextField';
import source from './SignIn.stories.tsx?raw';
import layout from './sign-in/SignIn.module.css';
import { prototypeDocs } from './prototypeDocs';

type FieldErrors = NonNullable<FormProps['errors']>;
type Mode = 'sign-in' | 'sign-up';

/** The one account the fake service knows. */
const existing = { email: 'sam.rivera@example.com', password: 'correct-horse-battery' };

/**
 * Stands in for the sign-in service. A wrong email and a wrong password get the
 * same answer, on purpose: saying which one was wrong tells an attacker which
 * addresses have accounts.
 */
function fakeSignIn(values: Record<string, unknown>) {
  const email = String(values.email ?? '').trim().toLowerCase();
  return email === existing.email && values.password === existing.password;
}

/** Stands in for the sign-up service: one address is taken, passwords need 12 characters. */
function fakeSignUp(values: Record<string, unknown>): FieldErrors {
  const errors: Record<string, string> = {};
  const email = String(values.email ?? '').trim().toLowerCase();
  if (email === existing.email) {
    errors.email = 'An account already uses this address. Sign in instead.';
  }
  if (String(values.password ?? '').length < 12) {
    errors.password = 'Use at least 12 characters.';
  }
  return errors;
}

function SignInPanel() {
  const [failed, setFailed] = useState(false);
  const [signedIn, setSignedIn] = useState<string | null>(null);

  return (
    <div className={layout.stack}>
      {failed ? (
        <Alert variant="danger" title="That didn’t work" onDismiss={() => setFailed(false)}>
          The email or password is incorrect. Check both and try again.
        </Alert>
      ) : null}
      {signedIn ? (
        <Alert variant="success" title="You’re signed in">
          Welcome back, {signedIn}.
        </Alert>
      ) : null}

      <Form
        onFormSubmit={(values) => {
          const ok = fakeSignIn(values);
          setFailed(!ok);
          setSignedIn(ok ? String(values.email) : null);
        }}
      >
        <TextField label="Email" name="email" type="email" autoComplete="username" required />
        <div className={layout.stack}>
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <div className={layout.end}>
            <a className={layout.link} href="#reset-password">
              Forgot password?
            </a>
          </div>
        </div>
        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </Form>
    </div>
  );
}

function SignUpPanel() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [created, setCreated] = useState<string | null>(null);

  return (
    <div className={layout.stack}>
      {created ? (
        <Alert variant="success" title="Check your inbox">
          We sent a confirmation link to {created}.
        </Alert>
      ) : null}

      <Form
        errors={errors}
        onFormSubmit={(values) => {
          const result = fakeSignUp(values);
          setErrors(result);
          setCreated(Object.keys(result).length === 0 ? String(values.email) : null);
        }}
      >
        <TextField label="Full name" name="name" autoComplete="name" required />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          description="At least 12 characters. A short sentence works well."
        />
        <Button type="submit" fullWidth>
          Create account
        </Button>
        <p className={layout.footnote}>
          By creating an account you agree to the{' '}
          <a className={layout.link} href="#terms">
            Terms
          </a>{' '}
          and{' '}
          <a className={layout.link} href="#privacy">
            Privacy policy
          </a>
          .
        </p>
      </Form>
    </div>
  );
}

function AuthCard({ mode: initial = 'sign-in' }: { mode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);

  return (
    <Card.Root variant="elevated" className={layout.card}>
      <Card.Header>
        <Card.Title render={<h1 />}>{mode === 'sign-in' ? 'Welcome back' : 'Create your account'}</Card.Title>
        <Card.Description>
          {mode === 'sign-in' ? 'Sign in to pick up where you left off.' : 'It takes less than a minute.'}
        </Card.Description>
      </Card.Header>
      <Card.Body>
        <Tabs.Root value={mode} onValueChange={(value) => setMode(value as Mode)}>
          <Tabs.List>
            <Tabs.Tab value="sign-in">Sign in</Tabs.Tab>
            <Tabs.Tab value="sign-up">Create account</Tabs.Tab>
            <Tabs.Indicator />
          </Tabs.List>
          <Tabs.Panel value="sign-in" className={layout.panel}>
            <SignInPanel />
          </Tabs.Panel>
          <Tabs.Panel value="sign-up" className={layout.panel}>
            <SignUpPanel />
          </Tabs.Panel>
        </Tabs.Root>
      </Card.Body>
    </Card.Root>
  );
}

/**
 * **Prototype.** Sign in and create an account on one card, built from the
 * design system's real components. Every component and prop was looked up in
 * the Storybook MCP before it was used.
 *
 * **Try it:** sign in as `sam.rivera@example.com` with `correct-horse-battery`.
 * Any other pair gets one shared message, never "wrong password", so the form
 * does not reveal which addresses have accounts. On *Create account*,
 * `sam.rivera@example.com` is taken and a password under 12 characters is
 * refused, each under its own field.
 *
 * **Good practice built in:** labels above every field, no placeholders as
 * labels; `autoComplete` on every field so password managers fill them; the
 * right input types (`email`, `password`); one full-width primary action per
 * form; the page's only heading is the card title (`h1`).
 *
 * **🟠 Built by hand:** the text links (the library has no Link component) and
 * the layout classes in `sign-in/SignIn.module.css`.
 *
 * **🔴 Not here:** a show-password toggle (TextField has no slot for a button
 * inside it), and a terms checkbox (a single Checkbox crashes; see the Gaps
 * page), so the terms are a line of text under the button.
 */
function SignIn({ mode }: { mode?: Mode }) {
  return <AuthCard mode={mode} />;
}

const docs = prototypeDocs([
  { source, fn: 'AuthCard', section: true },
  { source, fn: 'SignInPanel', section: true },
  { source, fn: 'SignUpPanel', section: true },
]);

const meta = {
  title: 'Prototypes/Sign in and sign up',
  component: SignIn,
  tags: ['autodocs'],
  parameters: { layout: 'padded', docs: { source: docs.source } },
  argTypes: { mode: { control: 'inline-radio', options: ['sign-in', 'sign-up'] } },
} satisfies Meta<typeof SignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sign-in tab, as a returning visitor first sees it. */
export const Default: Story = { parameters: { docs: { description: docs.description } } };

/** The create-account tab, as a new visitor first sees it. */
export const SignUp: Story = { args: { mode: 'sign-up' } };

/** The right email and password: a success message above the form. */
export const SignedIn: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Email'), existing.email);
    await userEvent.type(canvas.getByLabelText('Password'), existing.password);
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await expect(await canvas.findByText('You’re signed in')).toBeVisible();
  },
};

/** A wrong password: one shared message, which does not say which field was wrong. */
export const WrongPassword: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Email'), existing.email);
    await userEvent.type(canvas.getByLabelText('Password'), 'not-the-password');
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await expect(await canvas.findByText(/email or password is incorrect/)).toBeVisible();
    await expect(canvas.getByLabelText('Email')).not.toHaveAttribute('aria-invalid', 'true');
  },
};

/** *Sign in* pressed with nothing filled in: both fields say they are required. */
export const SignInEmpty: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await expect(canvas.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
  },
};

/** A taken email and a short password: each error sits under its own field. */
export const SignUpErrors: Story = {
  args: { mode: 'sign-up' },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Full name'), 'Alex Moreau');
    await userEvent.type(canvas.getByLabelText('Email'), existing.email);
    await userEvent.type(canvas.getByLabelText('Password'), 'short');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(await canvas.findByText(/already uses this address/)).toBeVisible();
    await expect(canvas.getByText('Use at least 12 characters.')).toBeVisible();
  },
};

/** A new address and a long password: the account is created. */
export const SignedUp: Story = {
  args: { mode: 'sign-up' },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Full name'), 'Alex Moreau');
    await userEvent.type(canvas.getByLabelText('Email'), 'alex.moreau@example.com');
    await userEvent.type(canvas.getByLabelText('Password'), 'a long and quiet morning');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(await canvas.findByText('Check your inbox')).toBeVisible();
  },
};
