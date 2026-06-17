import { getProfile } from "@/lib/profile";
import { ProfileForm } from "@/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await getProfile();
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Your profile
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Used to personalize every proposal. Editable at any time.
      </p>
      <div className="mt-6">
        <ProfileForm initialProfile={profile} />
      </div>
    </div>
  );
}
