import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { AuthLayout, AuthTitle } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { useApp } from '../../store/app';
import { toast } from '../../toast/toast';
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
  return role === 'dpo' ? '/companies' : `/c/${lastCompanyId}/profile`;
}

export function LoginPage() {
  const nav = useNavigate();
  const login = useApp((s) => s.login);
  const lastCompanyId = useApp((s) => s.lastCompanyId);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e?: FormEvent, creds?: { email: string }) => {
    e?.preventDefault();
    const res = login(creds?.email ?? email);
    if (!res) return setError('Use dpo@demo.test or admin@demo.test (any password).');
    nav(landingFor(res.role, lastCompanyId));
  };

  return (
    <AuthLayout>
      <AuthTitle title="Sign in" sub="Please login to continue to your account." />
      <form onSubmit={submit} className="space-y-3">
        <Input type="email" placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="button" variant="outline" className="h-9 w-full" onClick={() => toast.info('SSO is not available in the prototype', 'Use one of the demo accounts below.')}>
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
        <div className="mb-2 text-[10px] font-semibold tracking-wider text-muted uppercase">Demo accounts · any password</div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_USERS.map((u) => (
            <Button key={u.id} size="sm" variant="outline" onClick={() => submit(undefined, { email: u.email })}>
              {u.role === 'DPO' ? 'DPO' : 'Enterprise Admin'}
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
    toast.success('Account created', 'An administrator will assign your role. (Prototype: nothing was saved.)');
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
          Create account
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

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <AuthLayout>
      <AuthTitle title="Forgot password?" sub="Enter your email and we'll send you a reset link." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="space-y-3"
      >
        <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        {sent && <p className="text-[11px] text-ok">If an account exists for that email, a reset link is on its way. (Prototype: no email sent.)</p>}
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
