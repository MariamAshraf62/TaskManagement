import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { registerSchema, RegisterSchema } from '@/features/auth/schemas';
import { useRegister } from '@/features/auth/hooks/useAuthMutations';

export function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchema>({ resolver: zodResolver(registerSchema) });
  const registerMutation = useRegister();

  return (
    <div className="animate-slide-up">
      <h1 className="text-xl font-semibold text-ink dark:text-ink-dark">Create your account</h1>
      <p className="mt-1 text-sm text-ink-dim dark:text-ink-dim-dark">
        Start organizing projects and tasks in minutes.
      </p>

      <form
        onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
        className="mt-6 space-y-4"
      >
        <Input label="Full name" placeholder="Jane Doe" error={errors.name?.message} {...register('name')} />
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div>
          <Input
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />
          {!errors.password && (
            <p className="mt-1.5 text-xs text-ink-dim dark:text-ink-dim-dark">
              Must include an uppercase letter, a lowercase letter, a number, and a special
              character (e.g. ! @ # $ %).
            </p>
          )}
        </div>
        <Button type="submit" className="w-full" isLoading={registerMutation.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-dim dark:text-ink-dim-dark">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-accent-500 hover:text-accent-600">
          Log in
        </Link>
      </p>
    </div>
  );
}
