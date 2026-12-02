const config = window.STUDY_FIREBASE_CONFIG;
const $ = (id) => document.getElementById(id);
const status = $("account-status");

if (config) {
  boot().catch(() => { status.textContent = "Sign-in could not load. Guest study is available."; });
}

async function boot() {
  const base = "https://www.gstatic.com/firebasejs/11.10.0";
  const [{ initializeApp }, authApi, store] = await Promise.all([
    import(base + "/firebase-app.js"),
    import(base + "/firebase-auth.js"),
    import(base + "/firebase-firestore.js")
  ]);
  const app = initializeApp(config);
  const auth = authApi.getAuth(app);
  const db = store.getFirestore(app);
  const plan = window.StudyPlan;
  let unsubscribe = () => {};
  let activeRef;
  let busy = false;

  function showError(error) {
    const messages = {
      "auth/popup-closed-by-user": "The sign-in window was closed.",
      "auth/unauthorized-domain": "This site is not an authorized sign-in domain.",
      "auth/weak-password": "Choose a stronger password.",
      "auth/invalid-credential": "Sign-in failed. Check your email and password.",
      "auth/email-already-in-use": "This email already has an account. Sign in instead."
    };
    status.textContent = messages[error.code] || "The operation failed. Check your connection and try again.";
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    status.textContent = "Working…";
    try { await action(); }
    catch (error) { showError(error); }
    finally { busy = false; }
  }

  $("account-form").hidden = false;
  status.textContent = "Sign in to save progress across devices, or continue as a guest.";
  $("account-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(async () => {
      const email = $("account-email").value.trim();
      const password = $("account-password").value;
      if (event.submitter?.value === "register") {
        await authApi.createUserWithEmailAndPassword(auth, email, password);
      } else {
        await authApi.signInWithEmailAndPassword(auth, email, password);
      }
      $("account-form").reset();
    });
  });
  $("account-google").onclick = () => run(async () => {
    await authApi.signInWithPopup(auth, new authApi.GoogleAuthProvider());
  });
  $("account-reset-password").onclick = () => run(async () => {
    const email = $("account-email");
    if (!email.reportValidity()) { status.textContent = "Enter your email address first."; return; }
    await authApi.sendPasswordResetEmail(auth, email.value.trim());
    status.textContent = "If an account can receive a password reset, check your inbox.";
  });
  $("account-logout").onclick = () => run(() => authApi.signOut(auth));

  authApi.onAuthStateChanged(auth, (user) => {
    unsubscribe();
    activeRef = user && store.doc(db, "learnerPlans", user.uid);
    $("account-form").hidden = Boolean(user);
    $("account-logout").hidden = !user;
    $("account-start").hidden = true;
    plan.setAccount(user ? { start: null, checks: {} } : null);
    if (!user) {
      status.textContent = "Guest progress is saved in this browser.";
      return;
    }
    status.textContent = "Loading your plan…";
    const ref = activeRef;
    $("account-start").onclick = () => run(async () => {
      await store.runTransaction(db, async (tx) => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists()) {
          tx.set(ref, { startedAt: store.serverTimestamp(), checks: {} });
        }
      });
    });
    unsubscribe = store.onSnapshot(ref, { includeMetadataChanges: true }, (snapshot) => {
      if (activeRef !== ref) return;
      const data = snapshot.data();
      const start = data?.startedAt?.toDate();
      $("account-start").hidden = Boolean(start) || snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache;
      status.textContent = start
        ? "Signed in as " + (user.displayName || user.email || "learner") + ". Progress sync is on."
        : "Start Day 1 when you’re ready. Your schedule uses India time.";
      plan.setAccount({
        start,
        checks: data?.checks || {},
        save: (key, value) => store.updateDoc(ref, "checks." + key, value ? true : store.deleteField()),
        clear: () => store.updateDoc(ref, { checks: {} })
      });
    }, () => {
      if (activeRef !== ref) return;
      status.textContent = "Could not retrieve your private plan. Sign out to use guest mode.";
    });
  });
}
