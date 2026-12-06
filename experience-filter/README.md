# Experience filter prototype

## What it does

The audit found that 11 of the 46 jobs Elip showed me asked for far more experience than I have, and that Elip misread my years from my resume. This prototype is the first fix I suggested:

1. **Parse the requirement.** For each job it reads the minimum years from the title and posting text with fixed rules (regex, no AI). "2-5 years" gives 2, "1+ years" gives 1, "Minimum 1 year" gives 1. If the posting says freshers or entry level are welcome, it gives 0. With no years stated, an intern title gives 0, a senior/lead title 5, and an SDE-2 or level-3 title 2 or 3. Anything else is `unknown`; it does not guess.
2. **Confirm the candidate's years.** It prints `We read N years of paid experience. Correct?`. The person answers once, and that number is used, instead of Elip's resume read (which recorded 0 or nothing for me).
3. **Filter.** A job is dropped when it asks for more than the confirmed years plus a slack (default 1). `unknown` jobs are kept and flagged.
4. **Evaluate.** It compares each decision with my hand labels from the audit.

## Run it

```bash
npm run experience-filter                  # confirmed years from the answer key, slack 1
npm run experience-filter -- --years 1 --slack 0
```

It reads only stored evidence and labels. It makes no network calls.

## Results

Confirmed years: 0. Slack: 1. Jobs: 46 (my five chats; the made-up Persona is left out).

| | Count |
|---|---|
| Jobs I labelled out of reach on experience | 11 |
| Removed by the filter | **6 of 11** |
| Jobs I labelled gettable | 28 |
| Wrongly removed | **0** |
| Requirement `unknown` (kept, flagged) | **18** of 46 |
| Requirement read | 28 of 46 |

Other settings (years, slack: removed of experience fails, wrongly removed):

- 0 years, slack 0: removed 7 of 11, wrongly removed 7
- 0 years, slack 1: removed 6 of 11, wrongly removed 0
- 0 years, slack 2: removed 1 of 11, wrongly removed 0
- 1 years, slack 0: removed 6 of 11, wrongly removed 0
- 1 years, slack 1: removed 1 of 11, wrongly removed 0

## Misses: out-of-reach jobs the filter kept

- **Fullstack Developer** (`rKE6NDqj`): no requirement found in the posting text (kept, flagged)
- **AI / ML Engineer** (`nquedn4y`): no requirement found in the posting text (kept, flagged)
- **Applied AI Engineer, Enterprise AI** (`uY14sDbj`): no requirement found in the posting text (kept, flagged)
- **Custom Software Engineering Lead** (`fX5wEsKJ`): read 1 year from: "ET / Golang / Java / Node.js) Minimum 1 year of experience using AI coding"
- **S&C Global Network - AI - Healthcare CCAI -Analyst** (`R1GBthj3`): no requirement found in the posting text (kept, flagged)

## Wrong drops: gettable jobs the filter removed

None.

## Known limits

- The posting text I captured is a summary capped at about 1,000 characters. Some requirements sit further down the full posting, so they come back `unknown`. Most misses above are this.
- 46 jobs and 11 experience fails is a small set. The rules were written while looking at these same postings, so the numbers are optimistic for new postings.
- "Freshers welcome" beats any stated years, and the strictest stated lower bound wins otherwise. A posting with two paths ("2-5 years with a Bachelor's, 1-3 with a Master's") is read at the stricter one.
- It reads any stated years as the job's requirement, even when they are about one tool ("Minimum 1 year of experience using AI coding tools" on a Lead role). Explicit years beat the title, so that Lead role was kept.
- It reads years only. Seniority, degree and location are not checked.
- The confirm step is a CLI line, not a UI. In Elip it would be one question after the resume upload.
