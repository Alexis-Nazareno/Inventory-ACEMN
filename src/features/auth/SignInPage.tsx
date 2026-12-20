import { useState } from 'react'
import { Boxes, CircleCheck, Leaf, ShieldCheck } from 'lucide-react'
import { SignInPageSkeleton } from '../../components/page-skeletons'
import { useAuth } from './AuthProvider'
import { Button } from '../../components/ui'
import { strings } from '../../i18n/strings'

export function SignInPage({ configMissing }: { configMissing: boolean }) {
  const { signIn } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const footerCopyright = strings.footerCopyright.replace('{year}', String(new Date().getFullYear()))

  async function handleSignIn() {
    setBusy(true)
    setError('')
    try {
      await signIn()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownSignInError)
    } finally {
      setBusy(false)
    }
  }

  if (busy) return <SignInPageSkeleton />

  return (
    <main className="signin-layout">
      <section className="signin-story">
        <a className="brand brand-light" href="/" aria-label={strings.brand}>
          <span className="brand-mark"><img className="brand-animation" src="/stockly-loading.gif" alt="" aria-hidden="true" /></span>
          <span>{strings.brand}<small>{strings.brandCaption}</small></span>
        </a>
        <div className="story-copy">
          <span className="eyebrow">{strings.storyEyebrow}</span>
          <h1>{strings.storyTitleFirst}<br /><em>{strings.storyTitleSecond}</em></h1>
          <p>{strings.storyDetail}</p>
          <div className="story-checks">
            <span><CircleCheck size={17} />{strings.storyCheckOne}</span>
            <span><CircleCheck size={17} />{strings.storyCheckTwo}</span>
            <span><ShieldCheck size={17} />{strings.storyCheckThree}</span>
          </div>
        </div>
        <div className="story-footer"><Leaf size={17} />{strings.storyFooter}</div>
      </section>
      <section className="signin-panel">
        <div className="signin-card">
          <span className="signin-icon"><Boxes size={23} /></span>
          <span className="eyebrow">{strings.signInEyebrow}</span>
          <h2>{strings.welcome}</h2>
          <p>{strings.welcomeDetail}</p>
          {configMissing ? (
            <div className="config-note">
              <strong>{strings.configTitle}</strong>
              <span>{strings.configDetail}</span>
              <code>VITE_FIREBASE_API_KEY<br />VITE_FIREBASE_AUTH_DOMAIN<br />VITE_FIREBASE_PROJECT_ID<br />VITE_FIREBASE_APP_ID</code>
            </div>
          ) : (
            <>
              {error && <div className="inline-error" role="alert">{error}</div>}
              <Button className="google-button" onClick={() => void handleSignIn()}>
                <GoogleMark />{strings.signIn}
              </Button>
              <span className="signin-note"><ShieldCheck size={16} />{strings.signInNote}</span>
            </>
          )}
        </div>
        <div className="signin-legal">{footerCopyright}</div>
      </section>
    </main>
  )
}

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true" width="20" height="20">
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6c4.51-4.16 7.05-10.29 7.05-17.65Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.93-5.79l-7.73-6c-2.14 1.45-4.89 2.3-8.2 2.3-6.29 0-11.6-4.24-13.49-9.93l-7.98 6.19C6.49 42.62 14.62 48 24 48Z" />
      <path fill="#FBBC05" d="M10.51 28.58a14.5 14.5 0 0 1 0-9.16l-7.98-6.19a24 24 0 0 0 0 21.54l7.98-6.19Z" />
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.49 5.38 2.53 13.23l7.98 6.19C12.4 13.74 17.72 9.5 24 9.5Z" />
    </svg>
  )
}
