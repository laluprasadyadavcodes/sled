import { NewCampaignForm } from "./form";

export const metadata = { title: "New campaign · Sled" };

export default function NewCampaignPage() {
  return (
    <div className="panel flex max-w-xl flex-col gap-6 p-6 sm:p-8">
      <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">New campaign</h1>
      <p>One campaign for one launch. You will make a link for each post next.</p>
      <NewCampaignForm />
    </div>
  );
}
