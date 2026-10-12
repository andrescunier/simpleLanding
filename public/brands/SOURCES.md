# Brand assets

- Tango: https://www.axoft.com/img/logos/logo_TangoAISoftware-blanco.svg — official white artwork, displayed on dark background without recoloring.
- Xubio: https://xubio.com/xubio-logo.svg — official artwork, original proportions/colors.
- WhatsApp: Simple Icons package, upstream brand reference https://about.meta.com/brand/resources/whatsapp/whatsapp-brand/ . Symbol displayed in brand green.

Retrieved 2026-09-18 by scripts/prepare-visual-assets.mjs. Logos identify integrations/channels only, not customers, partnerships, certification or endorsement. Trademarks remain property of their owners. No remote image hotlinking at runtime.

## Extended ecosystem

- Icons generated from Simple Icons 16.31.0 by `scripts/prepare-integration-icons.mjs`; individual provider references and integration routes in `catalog-sources.json`.
- Mercado Libre: official navigation favicon https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/5.21.22/mercadolibre/favicon.svg .
- Tiendanube: footer SVG wordmark from https://www.tiendanube.com ; currentColor resolved to blue for standalone image display.
- n8n catalog https://n8n.io/integrations/ checked 2026-09-18. Catalog availability does not mean connectors are configured in Simple. API entries denote implementation paths, not completed native integrations.
- 2026-09-19: added Zoom, Mailchimp, Brevo, Odoo, Zendesk, Trello, Asana, ClickUp, Dropbox and Calendly (32 total). Provider catalog pages checked; Calendly's reviewed page describes an HTTP/API route, so it remains `api`, not a configured connector. References preserved in `catalog-sources.json`; orchestration vendor no longer appears in the commercial section.
- WooCommerce and Odoo derivatives: whitespace-trimmed lossless WebP from the same Simple Icons artwork; colors and aspect ratios preserved. Mailchimp yellow artwork displayed on a dark tile for legibility.