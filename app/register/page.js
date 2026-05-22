import AuthForm from '@/components/AuthForm';

export default function RegisterPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Register</h1>
      <AuthForm mode="register" />
    </div>
  );
}
