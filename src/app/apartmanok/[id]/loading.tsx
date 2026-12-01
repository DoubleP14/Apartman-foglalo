export default function Loading() {
  return (
    <div className="container-page py-8 sm:py-12" aria-busy="true">
      <span className="sr-only">Apartman betöltése…</span>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        <div>
          <div className="h-12 w-2/3 animate-pulse rounded-md bg-fir-soft" />
          <div className="mt-6 aspect-[16/10] animate-pulse rounded-lg bg-fir-soft" />
        </div>
        <div className="h-96 animate-pulse rounded-lg bg-fir-soft" />
      </div>
    </div>
  );
}
