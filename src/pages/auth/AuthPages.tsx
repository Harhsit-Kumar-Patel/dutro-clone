import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { AuthLayout, AuthTitle } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { hashPassword, useApp } from '../../store/app';
import { toast } from '../../toast/toast';
import { useApprovals } from '../../approvals/store';
import { uid } from '../../lib/util';
import { DEMO_USERS } from '../../mock/users';
import type { Role } from '../../auth/permissions';

function PasswordInput(props: { placeholder: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input type={show ? 'text' : 'password'} placeholder={props.placeholder} value={props.value} onChange={(e) => props.onChange(e.target.value)} className="pr-10" />
      <button type="button" onClick={() => setShow(!show)} className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted" aria-label="Toggle password">
        {show ? <Eye size={18} /> : <EyeOff size={18} />}
      </button>
    </div>
  );
}

export function landingFor(role: Role, lastCompanyId: string) {
  return role !== 'enterprise_admin' ? '/companies' : `/c/${lastCompanyId}/profile`;
}

export function LoginPage() {
  const nav = useNavigate();
  const login = useApp((s) => s.login);
  const lastCompanyId = useApp((s) => s.lastCompanyId);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e?: FormEvent, creds?: { email: string }) => {
    e?.preventDefault();
    const res = login(creds?.email ?? email, creds ? undefined : await hashPassword(password));
    if (!res) return setError('Use one of the demo emails listed below.');
    if (res === 'wrong-password') return setError(creds ? 'This account has its own password now. Type the email and password above.' : 'Incorrect password.');
    nav(landingFor(res.role, lastCompanyId));
  };

  return (
    <AuthLayout>
      <AuthTitle title="Sign in" sub="Please login to continue to your account." />
      <form onSubmit={submit} className="space-y-3">
        <Input type="email" placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button
          type="button"
          variant="outline"
          className="h-9 w-full"
          onClick={() => {
            const domain = email.split('@')[1]?.toLowerCase();
            if (!domain) return setError('Enter your work email first, so we can find your company\'s SSO.');
            const org = useApp.getState().ssoOrgs.find((o) => o.domain.toLowerCase() === domain);
            if (!org) return setError(`No SSO connection is set up for ${domain}. Ask your administrator, or sign in with your password.`);
            const res = login(email);
            if (!res || res === 'wrong-password') return setError(`${org.org} SSO accepted the sign-in, but ${email} has no Dutro account. Ask your administrator to invite you.`);
            toast.success('Signed in with SSO', org.org);
            nav(landingFor(res.role, lastCompanyId));
          }}
        >
          <ShieldCheck size={15} /> Continue with company SSO
        </Button>
        <div className="flex items-center gap-3 py-1 text-[11px] text-muted">
          <span className="h-px flex-1 bg-line" /> or use your password <span className="h-px flex-1 bg-line" />
        </div>
        <PasswordInput placeholder="Password" value={password} onChange={setPassword} />
        <div className="text-right">
          <Link to="/forgot-password" className="text-[11px] text-primary">
            Forgot password?
          </Link>
        </div>
        {error && <p className="text-[11px] text-danger">{error}</p>}
        <Button type="submit" className="w-full">
          Sign in
        </Button>
        <p className="text-center text-xs text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary">
            Register
          </Link>
        </p>
      </form>
      <div className="mt-6 rounded-sm border border-dashed border-line bg-card p-3">
        <div className="mb-2 text-[10px] font-semibold tracking-wider text-muted uppercase">Demo accounts · any password until you set one</div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_USERS.map((u) => (
            <Button key={u.id} size="sm" variant="outline" onClick={() => submit(undefined, { email: u.email })}>
              {u.role}
            </Button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return setError('Name and email are required.');
    if (form.password.length < 8) return setError('Use at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    const signup = { id: uid('su'), name: form.name.trim(), email: form.email.trim(), status: 'Approved' as const, at: new Date().toISOString() };
    useApprovals.getState().submitAsGuest({
      name: signup.name, email: signup.email, taskId: 'approve-or-reject-a-new-user-sign-up-or-sso-onboarding', target: `signup:${signup.email}`,
      title: `New user sign-up: ${signup.name}`, changes: [{ label: 'Name', to: signup.name }, { label: 'Email', to: signup.email }, ...(form.phone ? [{ label: 'Phone', to: form.phone }] : [])],
      action: { kind: 'list.add', list: 'signups', item: signup },
    });
    toast.success('Submitted for review', 'Your sign-up was sent to the Enterprise Admin. You can sign in once it is approved.');
    nav('/login');
  };
  return (
    <AuthLayout>
      <AuthTitle title="Create your account" sub="Please login to continue to your account." />
      <form onSubmit={submit} className="space-y-3">
        <Input placeholder="Full Name" value={form.name} onChange={(e) => set('name')(e.target.value)} />
        <Input type="email" placeholder="Email address" value={form.email} onChange={(e) => set('email')(e.target.value)} />
        <Input type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => set('phone')(e.target.value)} />
        <div>
          <PasswordInput placeholder="Password" value={form.password} onChange={set('password')} />
          <p className="mt-1 text-[11px] text-muted">Use at least 8 characters.</p>
        </div>
        <PasswordInput placeholder="Confirm password" value={form.confirm} onChange={set('confirm')} />
        {error && <p className="text-[11px] text-danger">{error}</p>}
        <Button type="submit" className="w-full">
          Submit for review
        </Button>
        <p className="text-center text-xs text-muted">
          Have an account?{' '}
          <Link to="/login" className="text-primary">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

/** Reset tokens live for this browser session only (the prototype has no mail server: the link is shown on screen). */
const RESET_KEY = 'dutro-reset-tokens';
const resetTokens = (): Record<string, { email: string; exp: number }> => JSON.parse(sessionStorage.getItem(RESET_KEY) ?? '{}');

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [link, setLink] = useState('');
  return (
    <AuthLayout>
      <AuthTitle title="Forgot password?" sub="Enter your email and we'll send you a reset link." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          setLink('');
          const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
          if (!user) return;
          const token = crypto.randomUUID();
          sessionStorage.setItem(RESET_KEY, JSON.stringify({ ...resetTokens(), [token]: { email: user.email, exp: Date.now() + 30 * 60 * 1000 } }));
          setLink(`/reset-password?token=${token}`);
        }}
        className="space-y-3"
      >
        <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        {sent && <p className="text-[11px] text-ok">If an account exists for that email, a reset link is on its way.</p>}
        {link && (
          <div className="rounded-sm border border-dashed border-line bg-card p-3 text-[11px] text-head">
            <div className="mb-1 font-semibold">Email preview (this demo has no mail server)</div>
            Use the link below to choose a new password. It expires in 30 minutes.
            <Link to={link} className="mt-1 block font-medium text-primary">
              Reset your password →
            </Link>
          </div>
        )}
        <Button type="submit" className="w-full">
          Send reset link
        </Button>
        <p className="text-center text-xs text-muted">
          Remember your password?{' '}
          <Link to="/login" className="text-primary">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

const LEGAL_TITLES: Record<string, string> = {
  'privacy-notice': 'Privacy Notice',
  'cookie-policy': 'Cookie Policy',
  'terms-of-service': 'Terms of Service',
  disclaimer: 'Disclaimer',
};

const LOREM =
  'This is placeholder text for the prototype. The final wording will be supplied by the legal team. It describes, in plain language, how the service handles information, what choices people have, and who to contact with questions.';

export function LegalPage() {
  const { doc = '' } = useParams();
  const title = LEGAL_TITLES[doc] ?? 'Legal';
  const sections = ['Introduction', 'Scope', 'Information we process', 'How we use information', 'Your choices', 'Contact'];
  return (
    <div className="min-h-full bg-page px-4 py-10">
      <div className="mx-auto max-w-[870px] rounded-sm border border-hair bg-card px-10 py-8">
        <Link to="/login" className="inline-flex items-center gap-1 text-xs text-primary">
          <ArrowLeft size={13} /> Back to sign in
        </Link>
        <h1 className="mt-5 text-xl font-bold tracking-wide text-head uppercase">{title}</h1>
        <p className="mt-2 text-xs text-muted">Effective Date: 1 January 2026</p>
        <p className="text-xs text-muted">Last Updated: 1 December 2026</p>
        <hr className="my-6 border-hair" />
        {sections.map((s, i) => (
          <section key={s} className="mb-6">
            <h2 className="mb-2 text-sm font-semibold text-head">
              {i + 1}. {s}
            </h2>
            <p className="mb-2 text-xs leading-relaxed text-ink">
              <span className="font-semibold">{i + 1}.1</span> {LOREM}
            </p>
            <p className="text-xs leading-relaxed text-ink">
              <span className="font-semibold">{i + 1}.2</span> {LOREM}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const nav = useNavigate();
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const entry = resetTokens()[token];
  const valid = !!entry && entry.exp > Date.now();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  return (
    <AuthLayout>
      <AuthTitle title="Choose a new password" sub={valid ? `For ${entry!.email}` : 'This reset link is invalid or has expired.'} />
      {valid ? (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (pw.length < 8) return setError('Use at least 8 characters.');
            if (pw !== confirm) return setError('Passwords do not match.');
            useApp.getState().setPassword(entry!.email, await hashPassword(pw));
            const rest = resetTokens();
            delete rest[token];
            sessionStorage.setItem(RESET_KEY, JSON.stringify(rest));
            toast.success('Password changed', 'Sign in with your new password.');
            nav('/login');
          }}
        >
          <PasswordInput placeholder="New password" value={pw} onChange={setPw} />
          <PasswordInput placeholder="Confirm new password" value={confirm} onChange={setConfirm} />
          {error && <p className="text-[11px] text-danger">{error}</p>}
          <Button type="submit" className="w-full">
            Set password
          </Button>
        </form>
      ) : (
        <Link to="/forgot-password" className="text-xs text-primary">
          Request a new link
        </Link>
      )}
    </AuthLayout>
  );
}
