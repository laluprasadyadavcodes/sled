import { NewCampaignForm } from "./form";

export const metadata = { title: "New campaign · Sled" };

export default function NewCampaignPage() {
  return (
    <div className="wrap grid gap-x-16 gap-y-10 pt-[2vh] lg:grid-cols-2">
      <div>
        <h1 className="big t1">New campaign</h1>
        <p className="mt-6 max-w-[26em] text-[20px]">
          One campaign for one launch. Your script is on the next screen.
        </p>
      </div>
      <NewCampaignForm />
    </div>
  );
}
