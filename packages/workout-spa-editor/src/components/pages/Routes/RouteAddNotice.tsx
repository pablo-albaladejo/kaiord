import type { RouteAddFailure } from "../../../application/routes/route-add-failure";
import { ROUTE_ADD_FAILURES } from "../../../application/routes/route-add-failure";
import { pluralKey } from "../../../i18n/plural-key";
import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";

export type RouteAddNoticeProps = {
  failures: RouteAddFailure[];
  onDismiss: () => void;
};

const NOTICE_CLASS =
  "flex items-start gap-3 rounded-[16px] border border-danger-border bg-danger-bg p-4 text-danger-text";

/**
 * Says how many of the files just chosen were not added, and why, one line
 * per reason. It names no file and no Route: every word comes from the
 * dictionary and the only value shown is a count.
 */
export function RouteAddNotice({ failures, onDismiss }: RouteAddNoticeProps) {
  const t = useTranslate("routes");
  const tCommon = useTranslate("common");
  if (failures.length === 0) return null;

  const lines = ROUTE_ADD_FAILURES.map((reason) => ({
    reason,
    count: failures.filter((failure) => failure === reason).length,
  })).filter((line) => line.count > 0);

  return (
    <div role="status" className={NOTICE_CLASS}>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[14px] font-semibold">
          {t(pluralKey("failed.title", failures.length), {
            count: failures.length,
          })}
        </p>
        <ul className="m-0 mt-1 list-none p-0 text-[13.5px]">
          {lines.map(({ reason, count }) => (
            <li key={reason}>
              {failures.length === 1
                ? t(`failed.reason.${reason}`)
                : t("failed.counted", {
                    reason: t(`failed.reason.${reason}`),
                    count,
                  })}
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant="tertiary"
        size="sm"
        onClick={onDismiss}
        className="text-danger-text hover:bg-danger-bg"
      >
        {tCommon("actions.dismiss")}
      </Button>
    </div>
  );
}
