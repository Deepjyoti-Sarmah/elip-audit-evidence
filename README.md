# Elip audit: evidence

I used Elip (app.tryelip.ai/chat) as a job seeker and looked at it as a developer, to see how good its job matches are and where they break. This repo holds the evidence behind that audit and a prototype of the first fix.

**Read the audit page:** https://deepjyoti-sarmah.github.io/elip-audit-evidence/

## How I tested it

I opened six chats with Elip, each started a different way: a one-line request, my wants typed out, a resume alone, a resume plus wants, a chat where I corrected Elip, and a made-up senior Java engineer for contrast. For every job shown I answered three questions by hand: is it the right kind of role, could I get it, and is it still open.

I wrote down what I wanted, and what my resume says, before the first chat. That way the results couldn't change what counted as a good job.

## What I found

- **How the chat starts decides the list.** With my wants typed out, 100% of jobs fit. With only a resume, 10% did.
- **Closed jobs.** 6 of the 48 jobs I could check (13%) were already closed.
- **Jobs I could never get.** 11 of the 46 jobs shown to me asked for far more experience than I have. All 11 failed on experience.
- **Resume read.** Elip missed my years of experience in both resume PDFs, and recorded 0 years in one. That is probably why the resume-only chat matched worst.
- **Match reasons.** 17 of 30 reasons I checked had a problem. Two AI judges couldn't reliably catch them, so checking reasons still needs a person.

## The fix I'd build first

Hide jobs the person can't get, starting with experience, and have the person confirm their years once instead of trusting the resume read.

[`experience-filter/`](experience-filter/) is a working prototype. On the 46 jobs, it removed 6 of the 11 out-of-reach jobs and none of the 28 I could get. Its README lists every miss and the limits.

## What's here

| Path | What it is |
|---|---|
| `index.html` | The audit page: method, numbers, diagrams, and limits |
| `report.json` | The numbers behind the page |
| `diagrams/` | The diagrams used on the page and in the write-up |
| `experience-filter/` | The filter prototype: README, code, and every decision in `results.json` |

## What's not here

My contact details, pay floor, and resume contents are left out. Raw captures from Elip stay private. I only used Elip as a normal signed-in user. I made no hidden API calls and did no load or access-control testing.

Built by Deepjyoti Sarmah.
