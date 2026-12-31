import type { Metadata } from 'next';
import { NewMessageForm } from '@/components/new-message-form';
import { PageTitle } from '@/components/page-title';

export const metadata: Metadata = { title: 'Sort a message' };

export default function NewMessagePage() {
  return (
    <>
      <PageTitle title="Sort a message" />
      <NewMessageForm />
    </>
  );
}
