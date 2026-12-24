'use client';
import { useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import TurfForm from '../../../../components/TurfForm';

export default function NewTurf() {
  const router = useRouter();

  async function create(body) {
    await api.post('/turfs', body);
    router.push('/owner/turfs');
  }

  return (
    <main className="container section" style={{ maxWidth: 760 }}>
      <h1>Add your turf</h1>
      <p className="muted">Share accurate details so players can plan a booking.</p>
      <TurfForm submitLabel="Create turf" onSave={create} />
    </main>
  );
}
