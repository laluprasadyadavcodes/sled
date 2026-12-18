import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap flex flex-col items-start gap-8 pt-[4vh]">
      <h1 className="big t1">Not found.</h1>
      <p className="text-[20px]">This campaign does not exist, or it belongs to someone else.</p>
      <Link href="/app" className="btn">
        Back to your campaigns
      </Link>
    </div>
  );
}
