'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { turfSchema, turfFormToBody } from '../lib/schemas';
import Field from './Field';

const emptyTurf = {
  name: '',
  description: '',
  location: '',
  address: '',
  images: '',
  facilities: '',
  pricePerHour: '',
  openingTime: '08:00',
  closingTime: '23:00',
};

// Used by both "Add turf" and "Edit turf". `onSave` receives the API-ready body.
export default function TurfForm({ initialValues = emptyTurf, submitLabel, onSave }) {
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(turfSchema), defaultValues: initialValues });

  async function onSubmit(values) {
    setServerError('');
    try {
      await onSave(turfFormToBody(values));
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <form className="card stat grid" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Turf name" registration={register('name')} error={errors.name} />
      <Field
        label="Description"
        as="textarea"
        rows={4}
        registration={register('description')}
        error={errors.description}
      />
      <Field
        label="City / area"
        registration={register('location')}
        error={errors.location}
      />
      <Field
        label="Street address"
        registration={register('address')}
        error={errors.address}
      />
      <Field
        label="Image URLs (one per line)"
        as="textarea"
        rows={3}
        registration={register('images')}
        error={errors.images}
      />
      <Field
        label="Facilities (comma separated)"
        placeholder="Floodlights, Parking, Changing room"
        registration={register('facilities')}
        error={errors.facilities}
      />
      <Field
        label="Price per hour (BDT)"
        type="number"
        min="1"
        registration={register('pricePerHour')}
        error={errors.pricePerHour}
      />
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Field
          label="Opening time"
          type="time"
          registration={register('openingTime')}
          error={errors.openingTime}
        />
        <Field
          label="Closing time"
          type="time"
          registration={register('closingTime')}
          error={errors.closingTime}
        />
      </div>
      {serverError && <p className="error-box">{serverError}</p>}
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
