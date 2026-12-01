export function AuthCard({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-lg border border-line bg-paper p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-fir">{title}</h1>
        <p className="mt-2 mb-6 text-stone">{intro}</p>
        {children}
      </div>
    </div>
  );
}
