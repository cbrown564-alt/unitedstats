import { ResultsTable } from "@/components/IdentityPlate";
import type { Record_ } from "@/lib/queries";
import { queryString } from "@/lib/url";

export function ManagerCompetitionsPanel({
  competitions,
  managerId,
}: {
  competitions: (Record_ & { id: string; name: string })[];
  managerId: string;
}) {
  return (
    <ResultsTable
      title="By competition"
      rows={competitions.map((record) => ({
        label: record.name,
        record,
        href: `/matches${queryString({ manager: managerId, competition: record.id })}`,
      }))}
    />
  );
}
