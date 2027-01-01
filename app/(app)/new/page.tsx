import type { Metadata } from 'next';
import { NewMessageForm } from '@/components/new-message-form';
import { Page } from '@/components/page';

export const metadata: Metadata = { title: 'Write a letter' };

export default function NewMessagePage() {
  return (
    <Page title="Write a letter" text="Play the customer. The AI reads your letter and puts it on the desk." narrow>
      <NewMessageForm />
    </Page>
  );
}
