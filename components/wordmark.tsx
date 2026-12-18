import Link from "next/link";
import { Mark } from "./mark";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="wordmark big">
      sled
      <Mark />
    </Link>
  );
}
