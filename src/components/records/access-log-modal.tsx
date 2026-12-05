"use client";

import type { HealthRecord } from "@/types/domain";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { recordMessages } from "@/i18n/messages/records";
import { useAsync } from "@/lib/use-async";
import { formatDateTime } from "@/lib/time";
import { ErrorState, LoadingList, Modal } from "@/components/ui";

export function AccessLogModal({
  record,
  onClose,
}: {
  record: HealthRecord | null;
  onClose: () => void;
}) {
  const t = useT(recordMessages);
  return (
    <Modal open={record !== null} onClose={onClose} title={t("logTitle")}>
      {record && <LogList key={record.id} record={record} />}
    </Modal>
  );
}

function LogList({ record }: { record: HealthRecord }) {
  const t = useT(recordMessages);
  const lang = useLang();
  const { data, loading, error, reload } = useAsync(
    async () =>
      (await services.records.accessLog(record.id)).sort((a, b) => b.at.localeCompare(a.at)),
    [record.id],
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium">{record.title}</p>
      {loading ? (
        <LoadingList rows={2} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : data.length === 0 ? (
        <p className="text-sm text-text-muted">{t("noLog")}</p>
      ) : (
        <ol className="flex flex-col gap-3 border-l-2 border-primary-soft pl-4">
          {data.map((e) => (
            <li key={e.id} className="text-sm">
              <span className="font-medium">{e.actor}</span> {t(`act_${e.action}`)}
              <span className="block text-xs text-text-muted">{formatDateTime(e.at, lang)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
