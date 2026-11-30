# Kirana Sakhi submission checklist

## Before review

- [x] Include the source, tests, lockfile, example configuration, Docker files, and README.
- [x] Keep Gemini settings server-side. Exclude runtime databases and local environment files from Git and Docker build context.
- [x] Prepare a selectable-text pitch PDF, a timed demo script, and this checklist.
- [ ] Record live Wispr dictation and confirm the visible transcript and saved ledger. Use fictional records.
- [ ] Try a live Gemini fallback with a locally configured key and fictional command. Verify consent, clarification, and the Confirm step.
- [ ] Run `docker compose up --build -d` on a Docker-enabled host with no key and no environment file. Check the health endpoint, save a fictional record, restart the container, and confirm the record is still present.
- [ ] Confirm the repository or any demo recording contains no personal data, credentials, or private audio.

## After owner approval

- [ ] Open or create the authorized GitHub repository. Verify visibility, license, and contributor details.
- [ ] Inspect the initial commit with `git ls-files` and verify `git check-ignore .env.local data/shop.sqlite`. Review the entire Git history before sharing it.
- [ ] Push the reviewed source to the authorized remote. Test the documented commands from a clean clone.
- [ ] Complete the timed recording, review the upload and accessibility captions, and use the required YouTube visibility.
- [ ] Attach the reviewed pitch. Check the submission portal limits and verify the real repository and video links from a signed-out session if public access is needed.
- [ ] Submit only after final approval. Record the real confirmation for the owner.

The reference app is a loopback-only local prototype. A public hosted pilot requires authentication, shop-level data separation, TLS, and an agreed data handling policy.

