"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDeliveryCities } from "@/features/delivery/hooks/use-delivery-cities";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { roleRoutes } from "@/features/auth/role-routes";
import { useUpdateProfile } from "../hooks/use-update-profile";
import {
  BUSINESS_TYPES,
  contactProfileSetupSchema,
  smeProfileSetupSchema,
  type ContactProfileSetupValues,
  type SmeProfileSetupValues,
} from "../schemas/profile.schema";

export function ProfileCompletionForm({ user }: { user: AuthUser }) {
  return user.role === "SME"
    ? <SmeProfileForm user={user} />
    : <ContactProfileForm user={user} />;
}

function ContactProfileForm({ user }: { user: AuthUser }) {
  const router = useRouter();
  const update = useUpdateProfile();
  const form = useForm<ContactProfileSetupValues>({
    resolver: zodResolver(contactProfileSetupSchema),
    defaultValues: { fullName: user.fullName ?? "", phone: user.phone ?? "" },
  });
  const { errors } = form.formState;

  async function submit(values: ContactProfileSetupValues) {
    const saved = await update.submit(values);
    if (saved) router.replace(roleRoutes[saved.role]);
  }

  return (
    <form noValidate className="space-y-5" aria-busy={update.isPending} onSubmit={form.handleSubmit(submit)}>
      {update.error && <Alert variant="destructive" role="alert"><AlertDescription>{update.error}</AlertDescription></Alert>}
      <div className="space-y-2">
        <Label htmlFor="setup-full-name">Full name</Label>
        <Input id="setup-full-name" autoComplete="name" maxLength={120} disabled={update.isPending} aria-invalid={!!errors.fullName} {...form.register("fullName")} />
        {errors.fullName && <p role="alert" className="text-sm text-destructive">{errors.fullName.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-phone">Phone number</Label>
        <Input id="setup-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} disabled={update.isPending} aria-invalid={!!errors.phone} {...form.register("phone")} />
        {errors.phone && <p role="alert" className="text-sm text-destructive">{errors.phone.message}</p>}
      </div>
      <Button type="submit" className="w-full bg-[#3D51A3] hover:bg-[#2F3F82]" disabled={update.isPending}>
        {update.isPending ? "Saving profile…" : "Save and continue"}
      </Button>
    </form>
  );
}

function SmeProfileForm({ user }: { user: AuthUser }) {
  const router = useRouter();
  const update = useUpdateProfile();
  const locations = useDeliveryCities();
  const form = useForm<SmeProfileSetupValues>({
    resolver: zodResolver(smeProfileSetupSchema),
    defaultValues: {
      fullName: user.fullName ?? "",
      phone: user.phone ?? "",
      businessName: user.businessName ?? "",
      pickupAddress: user.pickupAddress ?? "",
      operationTownshipId: user.operationTownshipId ?? "",
      businessType: BUSINESS_TYPES.find(category => category === user.businessType) ?? "",
    },
  });
  const { errors } = form.formState;

  async function submit(values: SmeProfileSetupValues) {
    const saved = await update.submit(values);
    if (saved) router.replace(roleRoutes[saved.role]);
  }

  return (
    <form noValidate className="space-y-5" aria-busy={update.isPending} onSubmit={form.handleSubmit(submit)}>
      {update.error && <Alert variant="destructive" role="alert"><AlertDescription>{update.error}</AlertDescription></Alert>}
      {locations.error && <Alert variant="destructive" role="alert"><AlertDescription>We couldn’t load available operation townships. Refresh this page and try again.</AlertDescription></Alert>}
      <div className="space-y-2">
        <Label htmlFor="setup-business-name">Business name</Label>
        <Input id="setup-business-name" autoComplete="organization" maxLength={120} disabled={update.isPending} aria-invalid={!!errors.businessName} {...form.register("businessName")} />
        {errors.businessName && <p role="alert" className="text-sm text-destructive">{errors.businessName.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-seller-name">Seller name</Label>
        <Input id="setup-seller-name" autoComplete="name" maxLength={120} disabled={update.isPending} aria-invalid={!!errors.fullName} {...form.register("fullName")} />
        {errors.fullName && <p role="alert" className="text-sm text-destructive">{errors.fullName.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-pickup-address">Pick-up address</Label>
        <textarea id="setup-pickup-address" autoComplete="street-address" maxLength={500} disabled={update.isPending} aria-invalid={!!errors.pickupAddress} className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50" {...form.register("pickupAddress")} />
        {errors.pickupAddress && <p role="alert" className="text-sm text-destructive">{errors.pickupAddress.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-operation-township">Operation Township</Label>
        <select id="setup-operation-township" disabled={update.isPending || locations.isLoading || !locations.data} aria-invalid={!!errors.operationTownshipId} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50" {...form.register("operationTownshipId")}>
          <option value="">{locations.isLoading ? "Loading townships…" : "Choose a township"}</option>
          {locations.data?.cities.flatMap(city => city.townships.map(township => (
            <option key={township.id} value={township.id}>{township.name} ({city.name})</option>
          )))}
        </select>
        {errors.operationTownshipId && <p role="alert" className="text-sm text-destructive">{errors.operationTownshipId.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-business-phone">Phone number</Label>
        <Input id="setup-business-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} disabled={update.isPending} aria-invalid={!!errors.phone} {...form.register("phone")} />
        {errors.phone && <p role="alert" className="text-sm text-destructive">{errors.phone.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="setup-business-type">Business type (what do you sell?)</Label>
        <select id="setup-business-type" disabled={update.isPending} aria-invalid={!!errors.businessType} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50" {...form.register("businessType")}>
          <option value="">Choose a business category</option>
          {BUSINESS_TYPES.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
        {errors.businessType && <p role="alert" className="text-sm text-destructive">{errors.businessType.message}</p>}
      </div>
      <Button type="submit" className="w-full bg-[#3D51A3] hover:bg-[#2F3F82]" disabled={update.isPending || locations.isLoading || !!locations.error || !locations.data}>
        {update.isPending ? "Saving profile…" : "Save and continue"}
      </Button>
    </form>
  );
}
