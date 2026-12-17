import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel flex flex-col items-start gap-4 p-8">
      <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">Not found.</h1>
      <p>This campaign does not exist, or it belongs to someone else.</p>
      <Link href="/app" className="btn">
        Back to your campaigns
      </Link>
    </div>
  );
}
