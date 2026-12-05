import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CircleAlert, ShieldCheck, MapPin, HeartPulse, Check, Clock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSafeHer } from "./context";
import { Notice } from "./shared";
import { emergencyCopy as copy } from "./emergency-copy";
import { createEmergencyDemo, emptyEmergency, emergencyCategories, emergencySchema, emergencyStatuses, emergencySupport, canContactEmergencySupport, type EmergencyDraft } from "./emergency-service";

export function EmergencyPage() {
  const [draft, setDraft] = useState<EmergencyDraft>(emptyEmergency);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locationStatus, setLocationStatus] = useState("");
  const locationRequest = useRef(0);
  const errorSummary = useRef<HTMLDivElement>(null);
  const { setEmergencyReceipt } = useSafeHer();
  const navigate = useNavigate();
  useEffect(() => () => { locationRequest.current += 1; }, []);
  function update<K extends keyof EmergencyDraft>(key: K, value: EmergencyDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value }));
    setErrors({});
  }
  function shareLocation(enabled: boolean) {
    const request = ++locationRequest.current;
    setDraft(previous => ({ ...previous, shareLocation: enabled, coordinates: null }));
    if (!enabled) { setLocationStatus(""); return; }
    if (!navigator.geolocation) { setLocationStatus("Location is unavailable. You can enter it yourself or leave it blank."); return; }
    setLocationStatus("Waiting for your permission to use this device’s location…");
    navigator.geolocation.getCurrentPosition(position => {
      if (locationRequest.current !== request) return;
      update("coordinates", { latitude: position.coords.latitude, longitude: position.coords.longitude });
      setLocationStatus("Location added to this demo only. Switch off to remove it.");
    }, () => {
      if (locationRequest.current !== request) return;
      setLocationStatus("Location was not shared. You can enter it yourself or continue without it.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = emergencySchema.safeParse(draft);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0] ?? "form")] = issue.message;
      setErrors(next);
      requestAnimationFrame(() => errorSummary.current?.focus());
      return;
    }
    const receipt = createEmergencyDemo(parsed.data);
    locationRequest.current += 1;
    setDraft(emptyEmergency());
    setEmergencyReceipt(receipt);
    void navigate({ to: "/emergency/status" });
  }
  return (
    <div className="page site-container emergency-page">
      <div className="page-intro">
        <span className="eyebrow"><ShieldCheck className="size-4" /> Your safety comes first</span>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
      </div>
      <Notice><strong>{copy.demoTitle}</strong><p>{copy.demoDescription}</p></Notice>
      <div className="emergency-layout">
        <form onSubmit={submit} noValidate className="emergency-form">
          <h2 className="section-title">{copy.formTitle}</h2>
          <p className="section-subtitle">{copy.optional}</p>
          {Object.keys(errors).length > 0 && <div role="alert" ref={errorSummary} tabIndex={-1} className="emergency-errors"><strong>Please review your request</strong><ul>{Object.values(errors).map(error => <li key={error}>{error}</li>)}</ul></div>}
          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-semibold">Emergency category</legend>
            <div className="choice-grid" role="radiogroup" aria-label="Emergency category" aria-required="true">
              {emergencyCategories.map(category => <label key={category} className="emergency-category"><input type="radio" name="category" value={category} checked={draft.category === category} onChange={() => update("category", category)} /><span>{copy.categories[category]}</span></label>)}
            </div>
          </fieldset>
          <label className="form-field">Short description (optional)<textarea className="field-control" maxLength={500} rows={4} value={draft.description} onChange={event => update("description", event.target.value)} /><span className="text-xs text-muted-foreground">{draft.description.length}/500</span></label>
          <label className="form-field">Current location (optional)<input className="field-control" maxLength={200} value={draft.location} onChange={event => update("location", event.target.value)} /></label>
          <div className="emergency-location"><MapPin className="size-4 text-primary" /><label htmlFor="share-emergency-location">Share my location</label><Switch id="share-emergency-location" checked={draft.shareLocation} onCheckedChange={shareLocation} /></div>
          <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">{locationStatus || "Off by default. Your device asks permission only when you switch this on."}</p>
          {draft.shareLocation && draft.coordinates && <p className="mt-2 text-xs text-muted-foreground">Coordinates: {draft.coordinates.latitude.toFixed(4)}, {draft.coordinates.longitude.toFixed(4)}</p>}
          <div className="grid gap-x-5 sm:grid-cols-2">
            <label className="form-field">Preferred contact method (optional)<select className="field-control" value={draft.contactMethod} onChange={event => { const value = event.target.value; if (value === "none" || value === "phone" || value === "sms" || value === "email") { setDraft(previous => ({ ...previous, contactMethod: value, contact: "" })); setErrors({}); } }}><option value="none">No contact method</option><option value="phone">Phone call</option><option value="sms">Text message</option><option value="email">Email</option></select></label>
            <label className="form-field">Contact information (optional)<input className="field-control" type={draft.contactMethod === "email" ? "email" : "text"} maxLength={200} autoComplete="off" value={draft.contact} onChange={event => update("contact", event.target.value)} /></label>
          </div>
          <div className="emergency-consent"><label className="consent"><input type="checkbox" checked={draft.consent} onChange={event => update("consent", event.target.checked)} /><span>{copy.consent}</span></label></div>
          <div className="emergency-actions"><Button type="submit" className="emergency-button"><CircleAlert />{copy.request}</Button><Button asChild variant="outline"><a href="#emergency-support">{copy.find}<ArrowRight /></a></Button></div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{copy.memory}</p>
        </form>
        <EmergencySupport />
      </div>
    </div>
  );
}

function EmergencySupport() {
  return <section id="emergency-support" className="emergency-support" aria-labelledby="emergency-support-title"><h2 id="emergency-support-title" className="section-title">{copy.supportTitle}</h2><p className="section-subtitle">{copy.supportNote}</p><div className="mt-6 grid gap-4">{emergencySupport.map(entry => <article key={entry.id} className="provider-card"><span className="tag">{entry.fictional ? "Fictional demonstration" : entry.verified ? "Verified" : "Not verified"}</span><h3 className="my-3 font-semibold">{entry.name}</h3><p className="mb-2 flex items-center gap-2">{entry.type === "Medical care" ? <HeartPulse className="size-4 shrink-0" /> : <ShieldCheck className="size-4 shrink-0" />}{entry.type}</p><p>{entry.description}</p>{canContactEmergencySupport(entry) && entry.phone ? <Button asChild className="mt-4"><a href={`tel:${entry.phone}`}>Call {entry.phone}</a></Button> : <p className="mt-4">No verified contact available</p>}</article>)}</div><Button asChild variant="outline" className="mt-6"><Link to="/support">Browse support examples<ArrowRight /></Link></Button></section>;
}

export function EmergencyStatusPage() {
  const { emergencyReceipt, setEmergencyReceipt } = useSafeHer();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  if (!emergencyReceipt) return <div className="page site-container"><div className="page-intro"><h1>No current demo request</h1><p>Demo receipts disappear after reloading or leaving the emergency section. No assistance has been requested from a real service.</p></div><Button asChild><Link to="/emergency">Return to emergency support<ArrowRight /></Link></Button></div>;
  return <div className="page site-container emergency-page"><div className="page-intro"><span className="eyebrow">Demonstration only</span><h1 ref={heading} tabIndex={-1}>{copy.receiptTitle}</h1><p>No responders have been notified.</p></div><Notice><strong>{copy.demoTitle}</strong><p>{copy.next}</p></Notice><section className="emergency-receipt" aria-label="Request status"><dl><div className="review-row"><dt>Request reference</dt><dd>{emergencyReceipt.reference}</dd></div><div className="review-row"><dt>Submission time</dt><dd>{new Date(emergencyReceipt.submittedAt).toLocaleString()} (your device time)</dd></div><div className="review-row"><dt>Current status</dt><dd className="font-semibold text-primary">{emergencyReceipt.status} — demo only</dd></div></dl><ol className="emergency-timeline">{emergencyStatuses.map((status, index) => <li key={status} aria-current={index === 0 ? "step" : undefined} className={index === 0 ? "current" : ""}>{index === 0 ? <Check className="size-4" /> : <Clock className="size-4" />}<span>{status}<small>{index === 0 ? "Local demo request only" : "Not connected"}</small></span></li>)}</ol><p className="text-xs leading-relaxed text-muted-foreground">{copy.memory}</p><div className="emergency-actions"><Button asChild><a href="#emergency-support">{copy.find}<ArrowRight /></a></Button><Button asChild variant="outline"><Link to="/emergency" onClick={() => setEmergencyReceipt(null)}><ArrowLeft />Start another demo</Link></Button></div></section><div className="mt-10"><EmergencySupport /></div></div>;
}