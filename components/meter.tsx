import { difficultyLevel } from "@/lib/catalog";

/** Three-bar difficulty meter. The word is always shown, so colour is never the only signal. */
export function Meter({ value, bare = false }: { value: string; bare?: boolean }) {
  const n = difficultyLevel(value);
  return (
    <span className={`meter m${n}`}>
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
      {bare ? <span className="visually-hidden">Difficulty: {value}</span> : value}
    </span>
  );
}
