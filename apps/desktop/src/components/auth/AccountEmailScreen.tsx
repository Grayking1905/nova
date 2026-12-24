import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Mail } from 'lucide-react';
import type { useAuth } from '../../hooks/useAuth';
import { AuthScene } from './AuthScene';

type Mode = 'pending' | 'forgot' | 'verify' | 'reset';
type Props = {
  mode: Mode;
  auth: ReturnType<typeof useAuth>;
  onBack: () => void | Promise<void>;
  email?: string;
  token?: string;
};

const content = {
  pending: { title: 'Check your inbox.', button: 'Send a new link' },
  forgot: { title: 'Reset your password.', button: 'Send reset link' },
  verify: { title: 'Verify your email.', button: 'Verify my email' },
  reset: { title: 'Choose a new password.', button: 'Save new password' },
};

export function AccountEmailScreen({ mode, auth, onBack, email: initialEmail = '', token = '' }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const view = content[mode];
  const passwordFlow = mode === 'forgot' || mode === 'reset';
  const finished = done && mode !== 'pending';
  const title = finished ? {
    pending: view.title, forgot: 'Check your inbox.', verify: 'Email verified.', reset: 'Password updated.',
  }[mode] : view.title;

  async function run(work: () => void | Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try { await work(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === 'reset' && password !== confirm) {
      setError('Your passwords don’t match yet.');
      return;
    }
    void run(async () => {
      if (mode === 'pending') await auth.resendVerification();
      if (mode === 'forgot') await auth.forgotPassword(email);
      if (mode === 'verify') await auth.verifyEmail(token);
      if (mode === 'reset') await auth.resetPassword(token, password);
      setDone(true);
      setPassword('');
      setConfirm('');
    });
  }

  const description = {
    pending: <>Open the verification link for <strong>{auth.user?.email}</strong> to enter your workplace.</>,
    forgot: finished ? 'If an account uses that email, a reset link will arrive shortly.' : 'Enter your account email and we’ll send you a reset link.',
    verify: finished ? 'Your email is confirmed. You’re ready to enter Nova.' : 'Confirm this link to activate workplace access. You can do this from any browser.',
    reset: finished ? 'Your previous sessions have ended. Sign in with your new password.' : 'Use 15–128 characters. A memorable passphrase works well.',
  }[mode];

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="brand" href="./"><span className="brand-symbol">n<span>·</span></span><strong>nova<span>your little work world</span></strong></a>
        <div className="auth-story-copy"><h1>Your people.<br/>Your place.<br/><em>Your little world.</em></h1></div>
        <AuthScene celebrate={finished}/>
      </section>
      <section className="auth-entry auth-email-entry">
        <div className="auth-card" key={title}>
          <div className="auth-card-mark">{finished ? <Check size={22}/> : passwordFlow ? <LockKeyhole size={22}/> : <Mail size={22}/>}</div>
          <h2>{title}</h2>
          <p className="auth-intro" role={finished ? 'status' : undefined}>{description}</p>
          {mode === 'pending' && done && !error && <p className="profile-status" role="status"><Check size={15}/> A new verification link is on its way.</p>}
          {mode === 'pending' && auth.emailWarning && !done && <p className="auth-error" role="status">{auth.emailWarning}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {!finished && <form className="auth-form" onSubmit={submit}>
            {mode === 'forgot' && <label className="auth-field">Email address<div><Mail size={17}/><input type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)}/></div></label>}
            {mode === 'reset' && <>
              <label className="auth-field">New password<div><LockKeyhole size={17}/><input type="password" autoComplete="new-password" required minLength={15} maxLength={128} value={password} onChange={event => setPassword(event.target.value)}/></div></label>
              <label className="auth-field">Confirm new password<div><LockKeyhole size={17}/><input type="password" autoComplete="new-password" required minLength={15} maxLength={128} value={confirm} onChange={event => setConfirm(event.target.value)}/></div></label>
            </>}
            <button className="primary-button auth-submit" disabled={busy}>
              {busy ? <><span className="auth-spinner"/> Please wait…</> : <>{view.button}<ArrowRight size={18}/></>}
            </button>
          </form>}
          <button type="button" className={finished ? 'primary-button auth-submit' : 'quiet-button auth-back'} disabled={busy} onClick={() => void run(onBack)}>
            {!finished && <ArrowLeft size={15}/>}
            {mode === 'pending' ? 'Sign out' : finished && mode === 'verify' && auth.user?.emailVerifiedAt ? 'Continue to Nova' : 'Back to sign in'}
          </button>
        </div>
      </section>
    </main>
  );
}
