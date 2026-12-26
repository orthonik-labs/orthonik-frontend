import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { ErrorNote } from '@/components/ui/Feedback';
import { Field } from '@/components/ui/Field';
import { toApiError } from '@/lib/api-error';
import { authApi } from '../api';
import { AuthShell, PasswordInput } from '../components/AuthShell';

// ASSUMED rules. Match these to the backend's validation.
const schema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your name'),
    email: z.email('Enter a valid email address'),
    password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

type Values = z.infer<typeof schema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });
  const create = useMutation({
    mutationFn: ({ fullName, email, password }: Values) => authApi.register({ fullName, email, password }),
    onSuccess: (_, { email }) => {
      toast.success('Account created. You can sign in now.');
      navigate('/login', { state: { email } });
    },
    onError: (error) => {
      for (const [field, message] of Object.entries(toApiError(error).fieldErrors)) {
        if (field === 'fullName' || field === 'email' || field === 'password') setError(field, { message });
      }
    },
  });

  return (
    <AuthShell title="Create account">
      <form noValidate onSubmit={handleSubmit((values) => create.mutate(values))} className="space-y-4">
        {create.error && <ErrorNote error={create.error} />}
        <Field label="Full name" error={errors.fullName?.message}>
          {(a11y) => <input {...a11y} {...register('fullName')} autoComplete="name" className="control" />}
        </Field>
        <Field label="Email" error={errors.email?.message}>
          {(a11y) => <input {...a11y} {...register('email')} type="email" autoComplete="email" className="control" />}
        </Field>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters">
          {(a11y) => <PasswordInput {...a11y} {...register('password')} autoComplete="new-password" />}
        </Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          {(a11y) => <PasswordInput {...a11y} {...register('confirmPassword')} autoComplete="new-password" />}
        </Field>
        <Button type="submit" loading={create.isPending} className="w-full">Create account</Button>
      </form>
      <p className="mt-6 text-sm text-muted">Already registered? <Link to="/login" className="font-semibold text-forest underline">Sign in</Link></p>
    </AuthShell>
  );
}
