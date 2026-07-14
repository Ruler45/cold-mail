import "dotenv/config.js";
import express from "express";
import fs from "fs";
import csv from "csv-parser";
import nodemailer from "nodemailer";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});

const normalizeRow = (row) => {
  const normalized = {};

  for (const [key, value] of Object.entries(row)) {
    normalized[key.trim().toLowerCase()] =
      typeof value === "string" ? value.trim() : value;
  }

  return normalized;
};

const htmlTemplate = ({ templateFile, name, company, designation, phone, resumeLink }) => {
  const template = fs.readFileSync(templateFile, "utf-8");

  return template
    .split("{NAME}").join(name || "Respected Recruiter")
    .split("{COMPANY}").join(company || "your company")
    .split("{DESIGNATION}").join(designation || "HR team")
    .split("{EMAIL}").join(process.env.EMAIL_USER || "")
    .split("{PHONE}").join(phone || process.env.PHONE || "my phone number")
    .split("{RESUME_LINK}").join(
      resumeLink || process.env.RESUME_LINK || "https://drive.google.com/file/d/your-file-id/preview"
    );
};

const sendEmailsFromCsv = ({ csvFile, templateFile, subjectBuilder, res }) => {
  const results = [];
  const emailPromises = [];
  const successCounts = { sent: 0, failed: 0 };

  fs.createReadStream(csvFile)
    .pipe(csv())
    .on("data", (row) => {
      const contact = normalizeRow(row);
      const name = contact.name || contact.fullname || "Respected Recruiter";
      const email = contact.email;
      const company = contact.company || "your company";
      const designation = contact.designation || "HR team";
      const phone = contact.phone;
      const resumeLink = contact.resume_link || contact.resumelink;

      if (!email) {
        results.push({ email: "<missing>", status: "✗ Missing email address" });
        successCounts.failed++;
        return;
      }

      const mailOptions = {
        from: `"Sahin Alam" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: subjectBuilder({ company, name }),
        html: htmlTemplate({ templateFile, name, company, designation, phone, resumeLink }),
        attachments: [
          {
            filename: "Resume_Sahin.pdf",
            path: process.env.RESUME_PATH || "./Sahin_Alam_Full_Stack.pdf",
          },
        ],
      };

      const emailPromise = transporter
        .sendMail(mailOptions)
        .then(() => {
          successCounts.sent++;
          console.log(`✓ Email sent to ${email}`);
        })
        .catch((err) => {
          results.push({ email, status: `✗ ${err.message}` });
          successCounts.failed++;
          console.error(`✗ Error sending to ${email}:`, err.message);
        });

      emailPromises.push(emailPromise);
    })
    .on("end", async () => {
      await Promise.all(emailPromises);
      res.json({ message: "All emails processed", results, successCounts });
    });
};

app.post("/send-emails", async (req, res) => {
  return sendEmailsFromCsv({
    csvFile: "contacts.csv",
    templateFile: "email_template.html",
    subjectBuilder: ({ company }) => `NIT Silchar Graduate | May I Be Your Next Hire at ${company}?`,
    res,
  });
});

app.post("/follow-up", async (req, res) => {
  return sendEmailsFromCsv({
    csvFile: "followup.csv",
    templateFile: "Follow_up.html",
    subjectBuilder: ({ company }) => `Following up on my application at ${company} dated 8/7/26`,
    res,
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "Server running" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
