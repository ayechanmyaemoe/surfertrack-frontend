import { ProfileSettingsForm } from "@/features/profile/components/profile-settings-form";

export const instant = false;

export default function Page() {
  return (
    <section
      aria-labelledby="profile-settings-heading"
      className="mx-auto w-full max-w-6xl space-y-8 pb-10"
    >
      <header className="max-w-2xl space-y-2">
        <p className="text-sm font-semibold text-primary">Account</p>
        <h1 id="profile-settings-heading" className="text-3xl font-semibold tracking-tight">
          Profile Settings
        </h1>
        <p className="text-muted-foreground">
          Update the sender name and contact details used for your parcels.
        </p>
      </header>
      <ProfileSettingsForm />
    </section>
  );
}
