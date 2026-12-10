# Git and GitHub Handoff

The deliverable folder `SmartPropertyRentalPlatform/` is already a Git repository with a
single commit authored as:

```
MuhammadAbdullah32 <ma6836174@gmail.com>
```

A remote repository could not be created from the build environment because no GitHub
credentials were available. The steps below complete the handoff on a machine where the
owner is signed in to GitHub.

---

## 1. Confirm the local repository

```bash
cd SmartPropertyRentalPlatform
git status
git log --oneline --decorate
git log -1 --format="%an <%ae>"
```

Expected author line:

```
MuhammadAbdullah32 <ma6836174@gmail.com>
```

The working tree should be clean. `node_modules/`, `dist/`, `uploads/`, `.env` and archives
are ignored by `.gitignore`.

## 2. Create the remote repository

On GitHub, create a **private** repository named `SmartPropertyRentalPlatform`. Do **not**
initialise it with a README, licence or `.gitignore`; the local history already contains the
project.

## 3. Add the remote and push

HTTPS (a browser sign-in or a personal access token will be requested by Git Credential
Manager):

```bash
git remote add origin https://github.com/MuhammadAbdullah32/SmartPropertyRentalPlatform.git
git branch -M main
git push -u origin main
```

SSH alternative:

```bash
git remote add origin git@github.com:MuhammadAbdullah32/SmartPropertyRentalPlatform.git
git branch -M main
git push -u origin main
```

Never paste a personal access token into a file inside the repository, and never commit
`.env` or uploaded files.

## 4. Verify the push

```bash
git remote -v
git status
```

Open the repository on GitHub and confirm:

- the file tree matches `SmartPropertyRentalPlatform/`;
- `reports/` and `viva-preparation/` contain the PDFs;
- `documentation/` contains the audit-adjacent test documents;
- no `node_modules`, `dist`, `uploads` or `.env` appears.

## 5. Enable CI

The workflow at `.github/workflows/ci.yml` runs on push. It installs both packages, builds
them, runs the Jest tests and provisions a PostgreSQL service for the API job.

The workflow was **not executed during the audit** because no remote existed. After the first
push, open the **Actions** tab:

- a green run confirms the workflow and the lockfiles;
- a red run should be read before sharing the link, and the failure recorded honestly in
  `documentation/TEST_RESULTS.md`.

## 6. Optional: tags and release

```bash
git tag -a v1.0.0 -m "Final CS-301L submission"
git push origin v1.0.0
```

A release can attach the same zip that is handed to the examiner.
