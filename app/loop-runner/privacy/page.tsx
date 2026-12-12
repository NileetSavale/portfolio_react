import Link from 'next/link'

export const metadata = { title: 'Loop Runner for Jira — Privacy' }

const SECTIONS: [string, string[]][] = [
  ['What it reads', [
    'When you start a run (the Loop Runner panel, the loop-runner label, or assigning the Loop Runner agent), the app reads that one work item: its key, summary and description.',
    'It reads nothing else from your site: no other work items, no user profiles, no attachments.',
  ]],
  ['Where it goes', [
    'The work item text goes to the Loop Runner server (agent.nileetsavale.com) and, as the task description, to the AI model that fixes the code (Anthropic Claude).',
    'The code it works on comes from the GitHub repository named for the run, and the fix goes back there as a pull request.',
  ]],
  ['What it writes', [
    'Comments on that work item: each attempt, why it failed, the reviewer’s verdict, and the pull request link.',
  ]],
  ['What it keeps', [
    'A record of each run (the work item’s summary and description, the attempts, the check output and the cost) is kept on the Loop Runner server so the run can be shown and debugged.',
    'No personal data is collected, sold or shared, and nothing is used to train models.',
    'To have your site’s runs deleted, email savalenileet@gmail.com.',
  ]],
]

export default function LoopRunnerPrivacy() {
  return (
    <main className="min-h-screen bg-ink text-paper px-8 py-16">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="text-[9px] tracking-[.28em] uppercase text-paper/55 hover:text-paper transition-colors no-underline"
        >
          ← Nileet Savale
        </Link>
        <h1 className="mt-8 text-3xl font-semibold">Loop Runner for Jira: privacy</h1>
        <p className="mt-3 text-paper/70">
          Loop Runner fixes the code a Jira work item describes, in a loop of attempts until its check passes. This page
          says what the app touches. Last updated December 12, 2026.
        </p>
        {SECTIONS.map(([heading, lines]) => (
          <section key={heading} className="mt-10">
            <h2 className="font-mono text-[11px] tracking-widest uppercase text-gold/80">{heading}</h2>
            {lines.map((line) => <p key={line} className="mt-3 leading-relaxed text-paper/85">{line}</p>)}
          </section>
        ))}
      </div>
    </main>
  )
}
