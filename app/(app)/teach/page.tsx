import type { Metadata } from 'next';
import { NewRule } from '@/components/new-rule';
import { Notes } from '@/components/notes';
import { Page } from '@/components/page';
import { Rules } from '@/components/rules';
import { listNotes, listRules } from '@/lib/rulebook';

export const metadata: Metadata = { title: 'Teach' };

export default async function TeachPage() {
  const [notes, rules] = await Promise.all([listNotes(), listRules()]);
  return (
    <Page title="Teach" text="Two things you can teach the AI in plain words: what it may say, and where letters go.">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
        <section>
          <h2 className="text-2xl">What it may say</h2>
          <p className="mt-1.5 mb-5 text-soft">
            Replies use only these notes. When something is not here, the reply leaves a blank for you.
          </p>
          <Notes notes={notes} />
        </section>
        <section>
          <h2 className="text-2xl">Where letters go</h2>
          <p className="mt-1.5 mb-5 text-soft">
            You see which letters would move before a rule is switched on. New letters follow it by themselves.
          </p>
          <div className="space-y-8">
            <Rules rules={rules} />
            <NewRule />
          </div>
        </section>
      </div>
    </Page>
  );
}
