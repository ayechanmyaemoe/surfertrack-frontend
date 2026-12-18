"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { useUpdateProfile } from "../hooks/use-update-profile";
import { profileFormSchema, type ProfileFormValues } from "../schemas/profile.schema";

export function ProfileSettingsForm({ loadingVariant = "message" }: { loadingVariant?: "message" | "skeleton" }) {
  const session = useCurrentUser();

  if (session.status === "loading") {
    if (loadingVariant === "skeleton") return <ProfileSettingsSkeleton />;
    return (
      <p role="status" className="font-sans text-sm text-muted-foreground">
        Loading your profile...
      </p>
    );
  }

  if (session.status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-card border bg-card p-5 font-sans text-sm shadow-card"
      >
        <p>Profile unavailable. Please try again.</p>
        <Button type="button" onClick={() => session.retry()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!session.user) {
    return (
      <p
        role="alert"
        className="rounded-card border bg-card p-5 font-sans text-sm text-muted-foreground shadow-card"
      >
        Sign in to view your profile.
      </p>
    );
  }

  return <ProfileEditor key={session.user.id} user={session.user} />;
}

function ProfileSettingsSkeleton() {
  const bar = "animate-pulse rounded-md bg-muted";
  return (
    <div role="status" aria-label="Loading profile settings" aria-busy="true">
      <span className="sr-only">Loading profile settings</span>
      <div className="grid gap-6 font-sans lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
        <section className="space-y-6 rounded-card border bg-card p-6 shadow-card">
          <div className="space-y-2 border-b pb-5">
            <div aria-hidden="true" className={`${bar} h-5 w-40`} />
            <div aria-hidden="true" className={`${bar} h-4 w-72 max-w-full`} />
          </div>
          <div className="space-y-5">
            {[0, 1].map(field => (
              <div key={field} className="space-y-2">
                <div aria-hidden="true" className={`${bar} h-4 w-24`} />
                <div aria-hidden="true" className={`${bar} h-11 w-full`} />
              </div>
            ))}
            <div aria-hidden="true" className={`${bar} h-10 w-32`} />
          </div>
        </section>
        <section className="space-y-5 rounded-card border bg-card p-6 shadow-card">
          <div className="space-y-2 border-b pb-5">
            <div aria-hidden="true" className={`${bar} h-5 w-32`} />
            <div aria-hidden="true" className={`${bar} h-4 w-56 max-w-full`} />
          </div>
          {[0, 1, 2].map(field => (
            <div key={field} className="space-y-2">
              <div aria-hidden="true" className={`${bar} h-4 w-28`} />
              <div aria-hidden="true" className={`${bar} h-11 w-full`} />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function ProfileEditor({ user }: { user: AuthUser }) {
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: user.fullName ?? "",
      phone: user.phone ?? "",
    },
  });

  return (
    <div className="grid gap-6 font-sans lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
      <Card>
        <CardHeader className="gap-2 border-b pb-5">
          <CardTitle>Profile information</CardTitle>
          <CardDescription>
            Keep your contact details up to date. Leave a field blank to clear it.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form
            noValidate
            className="space-y-6"
            aria-busy={update.isPending}
            onSubmit={handleSubmit(async (values) => {
              const saved = await update.submit(values);
              if (saved) {
                reset({
                  fullName: saved.fullName ?? "",
                  phone: saved.phone ?? "",
                });
              }
            })}
          >
            {update.error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{update.error}</AlertDescription>
              </Alert>
            )}
            {update.success && (
              <p
                role="status"
                className="rounded-lg border border-success/15 bg-success/10 px-4 py-3 text-sm font-medium"
              >
                Profile saved successfully.
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                disabled={update.isPending}
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "profile-name-error" : undefined}
                {...register("fullName")}
              />
              {errors.fullName && (
                <p id="profile-name-error" role="alert" className="text-sm text-destructive">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone number</Label>
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                disabled={update.isPending}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "profile-phone-error" : undefined}
                {...register("phone")}
              />
              {errors.phone && (
                <p id="profile-phone-error" role="alert" className="text-sm text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <Button type="submit" disabled={update.isPending || !isDirty} className={isDirty ? "bg-[#3D51A3] hover:bg-[#2F3F82]" : ""}>
              {update.isPending ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader className="gap-2 border-b pb-5">
          <CardTitle>Account details</CardTitle>
          <CardDescription>Managed by your account administrator.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email address</Label>
            <Input
              id="profile-email"
              readOnly
              value={user.email ?? "Unavailable"}
              className="bg-muted/50 text-muted-foreground"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-role">Current role</Label>
            <Input
              id="profile-role"
              readOnly
              value={user.role}
              className="bg-muted/50 text-muted-foreground"
            />
          </div>
          {user.role === "OPERATOR" && (
            <div className="space-y-2">
              <Label htmlFor="profile-provider">Delivery Provider</Label>
              <Input
                id="profile-provider"
                readOnly
                value={user.provider?.name ?? "Your delivery provider has not been configured."}
                className="bg-muted/50 text-muted-foreground"
              />
            </div>
          )}
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm font-medium">Profile ID</p>
            <p className="break-all text-xs leading-5 text-muted-foreground">{user.id}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
