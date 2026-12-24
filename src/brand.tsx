import art from "./art.json";
import Image from "next/image";
export function Mark({
  id,
  label,
  className = "",
}: {
  id: string;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={"mark " + id + " " + className}
      aria-hidden={!label}
      role={label ? "img" : undefined}
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: art[id as keyof typeof art] }}
    />
  );
}
export function Signature({
  large = false,
  eager = false,
}: {
  large?: boolean;
  eager?: boolean;
}) {
  return (
    <Image
      className={large ? "signature" : "mini"}
      alt="Tiffany Larson"
      src={large ? "/images/brand/brand.webp" : "/icons/signature.webp"}
      unoptimized={!large}
      width={large ? 2500 : 256}
      height={large ? 2085 : 214}
      sizes={large ? "(max-width:700px) 73vw, 42vw" : "80px"}
      loading={eager ? "eager" : undefined}
      preload={large}
    />
  );
}
export function NumberMark({ value }: { value: string }) {
  return <Mark id={"index-" + value} label={value} />;
}
export function Arrow({ back = false }) {
  return <Mark id="next" className={back ? "back" : ""} />;
}
