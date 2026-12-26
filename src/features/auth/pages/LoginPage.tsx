import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { ErrorNote } from '@/components/ui/Feedback';
import { Field } from '@/components/ui/Field';
import { DEMO_MODE } from '@/lib/config';
import { useAuth } from '../AuthProvider';
import { AuthShell, PasswordInput } from '../components/AuthShell';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export function LoginPage() {
  const { login } = useAuth();
  const state = useLocation().state as { email?: string } | null;
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: state?.email ?? (DEMO_MODE ? 'demo@orthonik.test' : ''),
      password: DEMO_MODE ? 'demo1234' : '',
    },
  });
  const signIn = useMutation({ mutationFn: login });

  return (
    <AuthShell title="Sign in">
      <form noValidate onSubmit={handleSubmit((values) => signIn.mutate(values))} className="space-y-4">
        {signIn.error && <ErrorNote error={signIn.error} />}
        <Field label="Email" error={errors.email?.message}>
          {(a11y) => <input {...a11y} {...register('email')} type="email" autoComplete="email" className="control" />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(a11y) => <PasswordInput {...a11y} {...register('password')} autoComplete="current-password" />}
        </Field>
        <Button type="submit" loading={signIn.isPending} className="w-full">Sign in</Button>
      </form>
      <p className="mt-6 text-sm text-muted">New to Orthonik? <Link to="/register" className="font-semibold text-forest underline">Create an account</Link></p>
    </AuthShell>
  );
}
