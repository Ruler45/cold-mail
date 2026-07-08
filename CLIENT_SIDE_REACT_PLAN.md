# Coldmail CSV React Client Plan

## Current Setup
This project currently sends personalized emails from CSV rows using Node.js, Express, and Nodemailer.

### Existing Mail Flows
- `POST /send-emails` sends the main application email using `contacts.csv` and `QA.html`.
- `POST /follow-up` sends the follow-up email using `followup.csv` and `Follow_up.html`.

### Shared Placeholder Fields
The templates and sender currently support these placeholders:
- `{NAME}`
- `{COMPANY}`
- `{DESIGNATION}`
- `{EMAIL}`
- `{PHONE}`
- `{RESUME_LINK}`

### Expected CSV Shapes
Main application flow:
- `name`
- `email`
- `company`
- `designation`
- optional: `phone`
- optional: `resume_link`

Follow-up flow:
- `name`
- `email`
- `company`
- `designation`
- optional: `phone`
- optional: `resume_link`

## React Frontend Plan
The React app should handle the user experience and compose the email content on the client side.

### Client-Side Responsibilities
- Upload and parse CSV files in the browser.
- Edit or preview email templates.
- Render personalized email previews for each row.
- Let the user pick between application email and follow-up email.
- Show delivery status, counts, and errors.
- Allow downloading generated email data or copied HTML.

### Recommended UI Sections
- CSV upload panel
- Template selector
- Subject line editor
- Resume link and phone input
- Live preview panel
- Recipient table with search/filter
- Send / export actions
- Status summary and error log

## Bundling Plan
If the service should ship with the React site, the cleanest approach is to keep them in one repo and deploy them together.

### Option A: React App + Bundled API Layer
- Build the React app as the frontend.
- Keep the mail sending logic in a small Node API or serverless function.
- Deploy both from the same repository.
- The React app calls the API from the client.

This is the most practical approach because SMTP credentials and mail provider secrets cannot be safely exposed in the browser.

### Option B: Fully Client-Side UI Only
- Use React only for composing, previewing, and exporting email content.
- Generate HTML per recipient in the browser.
- Download the generated output or copy it to clipboard.
- Do not send email directly from the browser.

This works for preview and preparation, but not for secure bulk sending.

### Option C: Hybrid Client + Lightweight Service
- Keep the React site client-side.
- Bundle a minimal mailer service alongside it in the same project.
- Expose only two endpoints:
  - `/send-emails`
  - `/follow-up`
- Store secrets only in server-side environment variables.

This is the best balance if you want a single product experience while keeping credentials safe.

## Suggested Repo Structure
```text
coldmail_csv/
  client/
    src/
    public/
    package.json
  api/
    index.js
    QA.html
    Follow_up.html
    contacts.csv
    followup.csv
  shared/
    template utils
  README.md
```

## Data Flow
1. User opens the React app.
2. User uploads a CSV or selects an existing one.
3. React reads the rows locally and previews the generated emails.
4. If sending is enabled, React calls the bundled API route.
5. The API reads the CSV, injects the template placeholders, and sends mail.
6. The UI shows success and failure counts.

## Important Constraint
A browser-only React app cannot safely send bulk email directly through SMTP because secrets would be exposed to the client. If actual sending is required, keep a server-side or serverless mail layer bundled with the React site.

## Next Implementation Steps
1. Build the React UI for upload, preview, and status tracking.
2. Convert template editing into a browser-side preview system.
3. Keep the mail sender as a bundled API or serverless layer.
4. Add a config panel for subject line, phone number, and resume link.
5. Add validation for CSV columns before sending.

## Notes
- The current templates are already concise and email-safe.
- The follow-up template should be reused for reminder campaigns.
- The resume link preview is optional in email clients, so the direct link should remain.
