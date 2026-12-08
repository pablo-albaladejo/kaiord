import { useTranslate } from "../../../i18n/use-translate";

/**
 * No Routes yet: says so and tells the athlete how to add the first. It
 * points at Add instead of repeating it, so the screen keeps one action.
 */
export function RoutesEmptyState() {
  const t = useTranslate("routes");
  return (
    <div
      data-testid="routes-empty"
      className="mx-auto flex max-w-[420px] flex-col items-center gap-2 py-12 text-center"
    >
      <p className="m-0 text-[15px] font-semibold text-ink-strong">
        {t("page.empty")}
      </p>
      <p className="m-0 text-[13.5px] text-ink-muted">{t("page.emptyHint")}</p>
    </div>
  );
}
