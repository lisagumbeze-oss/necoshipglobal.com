import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AdminSettingsPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Platform settings"
        description="Company and environment configuration overview. Secret values and API keys are never displayed."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Company information</h2>
          <p>Legal name: NecoShip Global</p>
          <p>Trading name: NecoShip Global</p>
          <p>Corridors: UK, EU & International</p>
        </Card>
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Branding</h2>
          <p>Primary navy: #062853</p>
          <p>Accent yellow: #F8E000</p>
        </Card>
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Region & time</h2>
          <p>Operating regions: UK, EU & International</p>
          <p>Default timezone: Europe/London</p>
        </Card>
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Security & access</h2>
          <p>Admin routes: protected (NextAuth + RBAC gate)</p>
          <p>
            Environment: <code className="rounded bg-slate-100 px-1">{process.env.NODE_ENV}</code>
          </p>
        </Card>
      </div>
    </section>
  );
}
