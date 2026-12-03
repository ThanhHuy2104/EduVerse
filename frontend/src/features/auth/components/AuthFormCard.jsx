import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const AuthFormCard = ({
  title,
  subtitle,
  submitLabel,
  submitDisabled = false,
  error,
  onSubmit,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}) => {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center justify-center py-6">
      <div className="w-full rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-900 text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900">{title}</h1>
          <p className="mt-1.5 text-sm text-zinc-500">{subtitle}</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {children}

          <button
            type="submit"
            disabled={submitDisabled}
            className="mt-2 w-full cursor-pointer rounded-lg bg-blue-900 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            {submitLabel}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          {footerText}{' '}
          <Link to={footerLinkTo} className="font-semibold text-blue-900 hover:underline">
            {footerLinkText}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthFormCard;
