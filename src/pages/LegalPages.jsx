export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
      <div className="card-surface p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>Demonstration Scope:</strong> HealthCare+ is a portfolio and academic software
          demonstration platform. Do not submit real protected health information or sensitive personal
          medical records.
        </p>
        <p>
          <strong>Data Security Measures:</strong> Passwords are hashed using bcrypt, API routes use
          JWT-based authentication with role-based and object-level access control, and HTTP headers
          are hardened with Helmet.
        </p>
        <p>
          <strong>Location Access:</strong> Browser geolocation is requested only with your explicit
          permission to center the hospital map. You can decline and filter hospitals manually by city.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Terms of Service</h1>
      <div className="card-surface p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>No Medical Advice:</strong> HealthCare+ and its navigation assistant do not
          provide medical diagnoses, prescriptions, or emergency dispatch services.
        </p>
        <p>
          <strong>Authorized Roles:</strong> Public registration is restricted to Patient accounts.
          Doctor and Administrator accounts are provisioned through authorized administrative workflows.
        </p>
      </div>
    </div>
  );
}
