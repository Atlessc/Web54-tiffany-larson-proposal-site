import { Mark } from "@/brand";
export default function Loading() {
  return (
    <div className="missing" role="status">
      <Mark id="loading" /> Loading…
    </div>
  );
}
