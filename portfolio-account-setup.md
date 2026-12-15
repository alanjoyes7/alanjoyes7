# Optional portfolio accounts

The portfolio account page also supplies account UI for the hosted demos. It uses the official Firebase Auth web SDK for email/password sign-in, verification and reset. Until a Firebase project is configured, the page explains that accounts are pending and links back to the public demo.

To activate it with Firebase Spark, register a web app and enable **Email/Password** Authentication. Add the public web app configuration to `portfolio/account/config.js` and authorize only the portfolio and participating project domains in Firebase Authentication. Deploy the updated portfolio. A sign-in session is scoped to the site where it began. This account UI does not sync project data or grant permissions to the projects’ configured backends.
