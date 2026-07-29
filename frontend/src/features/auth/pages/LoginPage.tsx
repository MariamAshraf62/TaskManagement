import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { loginSchema, LoginSchema } from '@/features/auth/schemas';
import { useLogin } from '@/features/auth/hooks/useAuthMutations';

export function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({ resolver: zodResolver(loginSchema) });
  const loginMutation = useLogin();

  return (
    <div className="animate-slide-up">
      <h1 className="text-xl font-semibold text-ink dark:text-ink-dark">Log in to Flowboard</h1>
      <p className="mt-1 text-sm text-ink-dim dark:text-ink-dim-dark">
        Pick up your projects and tasks right where you left off.
      </p>

      <form
        onSubmit={handleSubmit((values) => loginMutation.mutate(values))}
        className="mt-6 space-y-4"
      >
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" isLoading={loginMutation.isPending}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-dim dark:text-ink-dim-dark">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-accent-500 hover:text-accent-600">
          Sign up
        </Link>
      </p>
    </div>
  );
}
