// First-party integration point; no cookies, network requests or free text.
const allowed = new Set(['demo_open', 'demo_scenario_complete', 'human_contact_requested', 'contact_accepted', 'contact_error'])
export function trackDemo(name, scenario) {
  if (!allowed.has(name)) return
  const detail = { name }
  if (['stock', 'collections', 'booking'].includes(scenario)) detail.scenario = scenario
  window.dispatchEvent(new CustomEvent('simple:analytics', { detail }))
}