'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import TurfForm from '../../../../components/TurfForm';

export default function EditTurf() {
  const { id } = useParams();
  const router = useRouter();
  const [initialValues, setInitialValues] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/turfs/${id}`)
      .then(({ data }) => {
        const t = data.turf;
        // The form edits lists as plain text: one image per line, facilities by comma.
        setInitialValues({
          name: t.name,
          description: t.description,
          location: t.location,
          address: t.address,
          images: (t.images || []).join('\n'),
          facilities: (t.facilities || []).join(', '),
          pricePerHour: t.pricePerHour,
          openingTime: t.openingTime,
          closingTime: t.closingTime,
        });
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function save(body) {
    // The server checks that this turf belongs to the signed-in owner.
    await api.patch(`/turfs/${id}`, body);
    router.push('/owner/turfs');
  }

  return (
    <main className="container section" style={{ maxWidth: 760 }}>
      <h1>Edit turf</h1>
      {error ? (
        <p className="error-box">{error}</p>
      ) : initialValues ? (
        <TurfForm
          initialValues={initialValues}
          submitLabel="Save changes"
          onSave={save}
        />
      ) : (
        <p className="loading">Loading turf…</p>
      )}
    </main>
  );
}
