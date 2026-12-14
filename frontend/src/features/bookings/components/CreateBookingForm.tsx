import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBookingSchema, CreateBookingFormValues } from '../schemas/booking.schema';
import { useCreateBooking } from '../hooks/useCreateBooking';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Button } from '../../../components/common/Button';

interface CreateBookingFormProps {
  onSuccess: () => void;
}

export function CreateBookingForm({ onSuccess }: CreateBookingFormProps) {
  const createBooking = useCreateBooking();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateBookingFormValues>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      priority: 'normal',
    },
  });

  const onSubmit = async (data: CreateBookingFormValues) => {
    try {
      await createBooking.mutateAsync(data);
      reset();
      onSuccess();
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Patient Name"
        {...register('patientName')}
        error={errors.patientName?.message}
        placeholder="Enter patient name"
        required
      />

      <Input
        label="Phone Number"
        {...register('phone')}
        error={errors.phone?.message}
        placeholder="10-digit mobile number"
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Pickup Latitude"
          type="number"
          step="0.0001"
          {...register('pickupLatitude')}
          error={errors.pickupLatitude?.message}
          placeholder="17.4400"
          required
        />

        <Input
          label="Pickup Longitude"
          type="number"
          step="0.0001"
          {...register('pickupLongitude')}
          error={errors.pickupLongitude?.message}
          placeholder="78.3900"
          required
        />
      </div>

      <Input
        label="Destination Hospital"
        {...register('destinationHospital')}
        error={errors.destinationHospital?.message}
        placeholder="Enter hospital name"
        required
      />

      <Select
        label="Priority"
        {...register('priority')}
        error={errors.priority?.message}
        options={[
          { value: 'critical', label: 'Critical' },
          { value: 'urgent', label: 'Urgent' },
          { value: 'normal', label: 'Normal' },
        ]}
        required
      />

      {createBooking.isError && (
        <p className="text-sm text-red-600">
          {createBooking.error?.message || 'Failed to create booking'}
        </p>
      )}

      <div className="flex gap-2 justify-end pt-2">
        <Button type="submit" loading={createBooking.isPending}>
          Create Booking
        </Button>
      </div>
    </form>
  );
}
