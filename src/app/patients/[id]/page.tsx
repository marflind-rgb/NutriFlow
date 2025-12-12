

'use client';

import PatientForm from '@/app/_components/patient-form';

export default function PatientDetailPage({ params }: { params: { id: string } }) {

  return (
      <PatientForm 
        patientId={params.id}
      />
  );
}
