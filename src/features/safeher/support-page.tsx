import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, MapPin, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSafeHer } from "./context";
import { categories, Modal, Notice, PageIntro } from "./shared";
import { makeReferral, type Provider } from "./demo-service";
export function SupportPage({ initialCategory = "" }: { initialCategory?: string }) {
  const { t, providers, setReferrals } = useSafeHer();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState("");
  const [selected, setSelected] = useState<Provider | null>(null);
  const [mode, setMode] = useState<"details" | "referral" | "done">("details");
  const [service, setService] = useState("");
  const [consent, setConsent] = useState(false);
  const [reference, setReference] = useState("");
  const filtered = providers.filter(
    (p) =>
      (!category || p.category === category) &&
      (!location || p.location === location) &&
      `${p.name} ${p.description} ${p.services.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function open(provider: Provider, newMode: "details" | "referral") {
    setSelected(provider);
    setMode(newMode);
    setService(provider.services[0] ?? "");
    setConsent(false);
  }
  function submit() {
    if (!selected || !consent) return;
    const referral = makeReferral(selected, service, consent);
    setReferrals((rows) => [referral, ...rows]);
    setReference(referral.id);
    setMode("done");
    setConsent(false);
  }
  return (
    <div className="page site-container">
      <PageIntro title="support" description="supportDesc" />
      <Notice />
      <div className="filter-bar">
        <label className="search-field">
          <Search />
          <span className="sr-only">{t("search")}</span>
          <input
            className="field-control"
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label={t("category")}
          className="field-control w-auto"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">{t("all")}</option>
          {categories.map((c) => (
            <option key={c.key} value={c.key}>
              {t(c.key)}
            </option>
          ))}
        </select>
        <select
          aria-label={t("where")}
          className="field-control w-auto"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="">{t("allLocations")}</option>
          {[...new Set(providers.map((p) => p.location))].map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-muted-foreground mb-5">
        {filtered.length} {t("services")} · {t("demo")}
      </p>
      <div className="directory-grid">
        {filtered.map((p) => (
          <article className="provider-card" key={p.id}>
            <span className="tag">
              {t(p.category)} · {t("demo")}
            </span>
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <div className="provider-meta">
              <MapPin />
              {p.location}
            </div>
            <div className="provider-meta">
              <Clock />
              {p.hours}
            </div>
            <div className="provider-meta">
              <span className={p.available ? "text-success" : "text-warning"}>
                {p.available ? "● Sample availability" : "● Sample unavailable"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-6">
              <Button variant="outline" size="sm" onClick={() => open(p, "details")}>
                {t("details")}
              </Button>
              <Button size="sm" disabled={!p.available} onClick={() => open(p, "referral")}>
                {t("referral")}
                <ArrowRight />
              </Button>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search className="size-8 mx-auto mb-4" />
          <p>{t("noResults")}</p>
          <Button
            variant="link"
            onClick={() => {
              setQuery("");
              setCategory("");
              setLocation("");
            }}
          >
            {t("reset")}
          </Button>
        </div>
      )}
      {selected && (
        <Modal
          title={
            mode === "done"
              ? t("referralDone")
              : mode === "referral"
                ? t("referralTitle")
                : selected.name
          }
          onClose={() => setSelected(null)}
        >
          {mode === "done" ? (
            <>
              <CheckCircle2 className="size-12 text-success mb-5" />
              <p className="section-subtitle">{t("referralDoneDesc")}</p>
              <p className="tag mt-5">
                {reference} · {t("pending")}
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <Button asChild>
                  <Link to="/organization/login">
                    {t("organization")}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => setSelected(null)}>
                  {t("close")}
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="tag mb-4">
                {t(selected.category)} · {t("demo")}
              </span>
              <p className="section-subtitle">{selected.description}</p>
              <div className="provider-meta">
                <MapPin />
                {selected.location}
              </div>
              <div className="provider-meta">
                <Clock />
                {selected.hours}
              </div>
              <p className="section-subtitle mt-4">{selected.contact}</p>
              <h3 className="text-sm font-semibold mt-6 mb-3">{t("services")}</h3>
              <ul className="text-sm text-muted-foreground space-y-2 mb-6">
                {selected.services.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
              {mode === "details" ? (
                <>
                  <Notice>
                    No real referral requirements are available for this fictional provider. In this
                    demo, select a service and give informed consent. No account or incident
                    disclosure is needed.
                  </Notice>
                  <Button disabled={!selected.available} onClick={() => setMode("referral")}>
                    {t("referral")}
                    <ArrowRight />
                  </Button>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                >
                  <label className="form-field">
                    {t("needs")}
                    <select
                      className="field-control"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                    >
                      {selected.services.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <Notice>
                    <strong>{selected.name}</strong>
                    <br />
                    {service}
                    <br />
                    Only a random demo reference, provider, chosen service and status will be shown.
                    No personal contact or incident details are collected. Nothing is sent to a real
                    provider.
                  </Notice>
                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    {t("referralConsent")}
                  </label>
                  <Button type="submit" className="mt-6" disabled={!consent || !service}>
                    {t("referralSubmit")}
                    <ArrowRight />
                  </Button>
                </form>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
