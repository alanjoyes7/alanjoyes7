(() => {
  const host = document.querySelector('[data-account]');
  if (!host) return;
  const projects = {
    electricity: ['Household Electricity Profiles', 'https://alanjoyes-electricity.onrender.com/'],
    nhanes: ['NHANES Lifestyle Patterns', 'https://alanjoyes-nhanes.onrender.com/'],
  };
  const query = new URLSearchParams(location.search);
  const referenced = host.dataset.account === 'Alan Joyes' ? projects[query.get('project')] : null;
  const title = referenced?.[0] ?? host.dataset.account;
  const backlink = referenced?.[1] ?? '/';
  const modeAtLoad = query.get('mode') === 'signup' ? 'signup' : 'login';
  host.innerHTML = `
    <a class="account-back">Back to project</a>
    <header><p class="account-project"></p><h1>Log in or sign up</h1></header>
    <p class="account-status" role="status" aria-live="polite">Checking account service…</p>
    <section class="account-guest">
      <div class="account-tabs" role="group" aria-label="Account action">
        <button type="button" data-mode="login">Log in</button>
        <button type="button" data-mode="signup">Sign up</button>
      </div>
      <form>
        <label>Email <input name="email" type="email" autocomplete="email" maxlength="254" required></label>
        <label>Password <input name="password" type="password" autocomplete="current-password" required></label>
        <button class="account-submit" type="submit">Log in</button>
      </form>
      <button class="account-reset" type="button">Send password reset email</button>
    </section>
    <section class="account-session" hidden>
      <h2>Signed in</h2>
      <p class="account-email"></p>
      <p class="account-verification"></p>
      <button class="account-resend" type="button">Resend verification email</button>
      <button class="account-signout" type="button">Sign out</button>
    </section>
    <p class="account-note">Your account session is separate from any browser-local project data.</p>
  `;

  const select = (selector) => host.querySelector(selector);
  select('.account-project').textContent = title;
  select('.account-back').href = backlink;
  const status = (message) => { select('.account-status').textContent = message; };
  const form = select('form');
  const email = form.elements.email;
  const password = form.elements.password;
  const submit = select('.account-submit');
  const reset = select('.account-reset');
  const tabs = [...host.querySelectorAll('[data-mode]')];
  const resend = select('.account-resend');
  const signout = select('.account-signout');
  let mode = modeAtLoad;
  let ready = false;
  let busy = false;

  function renderControls() {
    for (const tab of tabs) {
      tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode));
      tab.disabled = busy;
    }
    email.disabled = password.disabled = submit.disabled = reset.disabled = !ready || busy;
    resend.disabled = signout.disabled = busy;
    password.autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
    password.minLength = mode === 'signup' ? 8 : 1;
    submit.textContent = mode === 'signup' ? 'Create account' : 'Log in';
    reset.hidden = mode !== 'login';
  }

  for (const tab of tabs) tab.addEventListener('click', () => {
    mode = tab.dataset.mode;
    password.value = '';
    renderControls();
  });

  async function perform(action) {
    if (!ready || busy) return;
    busy = true;
    renderControls();
    try { await action(); }
    catch (error) {
      const messages = {
        'auth/email-already-in-use': 'This email already has an account. Switch to Log in or reset your password.',
        'auth/invalid-credential': 'Check your email and password, or send a password reset email.',
        'auth/wrong-password': 'Check your email and password, or send a password reset email.',
        'auth/weak-password': 'Choose a longer password that meets the account password rules.',
        'auth/too-many-requests': 'Too many attempts. Wait a few minutes before trying again.',
        'auth/network-request-failed': 'The account service could not be reached. Check your connection and try again.',
      };
      status(messages[error?.code] ?? 'The account request could not be completed. Try again in a moment.');
    } finally {
      busy = false;
      password.value = '';
      renderControls();
    }
  }

  renderControls();
  const config = window.portfolioFirebaseConfig;
  if (!config || !['apiKey', 'authDomain', 'projectId', 'appId'].every(key => config[key])) {
    status('Account setup is pending. The project demo is available without an account.');
    return;
  }

  (async () => {
    const base = 'https://www.gstatic.com/firebasejs/12.11.0';
    const [app, sdk] = await Promise.all([
      import(base + '/firebase-app.js'),
      import(base + '/firebase-auth.js'),
    ]);
    const auth = sdk.getAuth(app.initializeApp(config));
    await sdk.setPersistence(auth, sdk.browserSessionPersistence);
    sdk.onAuthStateChanged(auth, user => {
      select('.account-guest').hidden = Boolean(user);
      select('.account-session').hidden = !user;
      select('.account-email').textContent = user?.email ?? '';
      select('.account-verification').textContent = user
        ? (user.emailVerified ? 'Email verified.' : 'Check your inbox to verify your email address.')
        : '';
      resend.hidden = Boolean(user?.emailVerified);
      if (!ready) status('');
      ready = true;
      renderControls();
    }, () => status('The account service is temporarily unavailable.'));

    form.addEventListener('submit', event => {
      event.preventDefault();
      perform(async () => {
        if (mode === 'signup') {
          const session = await sdk.createUserWithEmailAndPassword(auth, email.value.trim(), password.value);
          try {
            await sdk.sendEmailVerification(session.user);
            status('Account created. A verification email was sent.');
          } catch {
            status('Account created. Use Resend verification email to try again.');
          }
        } else {
          await sdk.signInWithEmailAndPassword(auth, email.value.trim(), password.value);
          status('Logged in.');
        }
        form.reset();
      });
    });
    reset.addEventListener('click', () => {
      if (!email.reportValidity()) return;
      perform(async () => {
        try { await sdk.sendPasswordResetEmail(auth, email.value.trim()); }
        catch (error) { if (error?.code !== 'auth/user-not-found') throw error; }
        status('If an account exists for this address, a reset email will arrive shortly.');
      });
    });
    resend.addEventListener('click', () => perform(async () => {
      if (!auth.currentUser) return;
      await sdk.sendEmailVerification(auth.currentUser);
      status('Verification email sent.');
    }));
    signout.addEventListener('click', () => perform(async () => {
      await sdk.signOut(auth);
      status('Signed out.');
    }));
  })().catch(() => status('Account setup could not load. Try reloading the page.'));
})();
