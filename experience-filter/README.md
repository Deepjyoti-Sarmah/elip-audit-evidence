# Experience filter for Elip

A small prototype of the first fix from my audit of Elip's job matching: stop showing people jobs they can't get because of experience.

Audit write-up and evidence: https://deepjyoti-sarmah.github.io/elip-audit-evidence/

## The problem

A job list is only useful if the person can apply to what's on it. I ran six chats on Elip, five as myself and one as a made-up person for contrast, and labelled every job by hand. Of the 46 jobs shown to me, 11 asked for far more experience than I have. All 11 failed on experience, not on skills or location.

Two things cause this:

1. **Elip doesn't check the job's requirement.** A posting that says "2-5 years" still reaches someone with none.
2. **Elip misreads the person's years.** From my resume it found no experience in one PDF and recorded 0 years in the other. Even a perfect filter fails if the person's number is wrong.

So the fix needs two numbers that can be trusted: what the job asks for, and what the person has.

## The fix

```mermaid
flowchart LR
  subgraph Today
    A1[Resume] --> B1[Elip guesses years] --> C1[All matching jobs shown]
  end
  subgraph Prototype
    A2[Resume] --> B2["We read N years. Correct?"] --> D2{Job asks for more than N + slack?}
    P[Posting] --> R[Read required years] --> D2
    D2 -- yes --> X[Drop]
    D2 -- no --> K[Show]
    D2 -- not stated --> U[Show, flagged]
  end
```

- **Read the job's minimum years** with fixed rules, no AI, so the same posting always gives the same answer. "2-5 years" gives 2, "1+ years" gives 1, "Minimum 1 year" gives 1. "Freshers welcome" or "entry level" gives 0. With no years stated, an intern title gives 0, a senior or lead title 5, and an SDE-2 or level-3 title 2 or 3. Anything else is `unknown`. It doesn't guess.
- **Ask the person once.** One question after the resume upload fixes the misread. Asking costs one tap. A wrong guess costs a whole bad list.
- **Drop only what is clearly out of reach.** A job is dropped when it asks for more than the person's years plus a slack (default 1). Postings often ask for a little more than they need, so a strict cut would hide real chances.
- **Keep unknowns, but flag them.** Hiding a job because its posting is vague would punish the person for the posting's gap.

## Results

Scored against my hand labels on the 46 jobs from my five chats. Confirmed years: 0. Slack: 1.

| | Count |
|---|---|
| Out-of-reach jobs removed | **6 of 11** |
| Gettable jobs wrongly removed | **0 of 28** |
| Requirement not found (kept, flagged) | 18 of 46 |
| Requirement read | 28 of 46 |

The settings change the result a lot:

- 0 years, slack 0: removed 7 of 11, wrongly removed 7
- 0 years, slack 1: removed 6 of 11, wrongly removed 0
- 0 years, slack 2: removed 1 of 11, wrongly removed 0
- 1 year, slack 0: removed 6 of 11, wrongly removed 0
- 1 year, slack 1: removed 1 of 11, wrongly removed 0

With 0 years and no slack it catches more but hides 7 jobs I could get. With 1 year it catches almost nothing. That is why the confirm step and the slack value matter as much as the parser.

## Misses: out-of-reach jobs it kept

- **Fullstack Developer** (`rKE6NDqj`): no requirement found in the posting text (kept, flagged)
- **AI / ML Engineer** (`nquedn4y`): no requirement found in the posting text (kept, flagged)
- **Applied AI Engineer, Enterprise AI** (`uY14sDbj`): no requirement found in the posting text (kept, flagged)
- **Custom Software Engineering Lead** (`fX5wEsKJ`): read 1 year from: "ET / Golang / Java / Node.js) Minimum 1 year of experience using AI coding"
- **S&C Global Network - AI - Healthcare CCAI -Analyst** (`R1GBthj3`): no requirement found in the posting text (kept, flagged)

## Wrong drops: gettable jobs it removed

None.

## Limits

- **Short postings.** The text I captured stops at about 1,000 characters, so a requirement further down comes back `unknown`. Four of the five misses are this. Reading the full posting would fix most of them.
- **Small set, rules seen in advance.** 46 jobs, 11 failures, and I wrote the rules looking at these postings. Expect worse on new ones.
- **Tool years read as job years.** "Minimum 1 year of experience using AI coding tools" on a Lead role was read as the role's requirement, so the job was kept.
- **Two paths.** "2-5 years with a Bachelor's, 1-3 with a Master's" is read at the stricter one.
- **Years only.** Seniority, degree and location are not checked.
- **The confirm step is a CLI line.** In Elip it would be one question after the resume upload.

## Run it

```bash
npm run experience-filter                         # years from the answer key, slack 1
npm run experience-filter -- --years 1 --slack 0
```

It reads only stored evidence and labels and makes no network calls. Files here: `experience-filter.ts` (the parser and filter), `results.json` (every job, what was read, and the decision).
