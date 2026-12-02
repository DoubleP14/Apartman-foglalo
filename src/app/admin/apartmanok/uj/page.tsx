import { ApartmentForm } from "../apartment-form";

export default function NewApartmentPage() {
  return (
    <>
      <h1 className="text-4xl font-bold text-fir">Új apartman</h1>
      <ApartmentForm id={null} initial={{ isActive: "on" }} />
    </>
  );
}
