// Prints the latest Ilnura builds as App Store Connect sees them: processing state,
// TestFlight state, expiry and beta groups. Read-only. Env: ASC_KEY_ID ASC_ISSUER_ID ASC_API_KEY_P8.
import { makeJwt, normalizeP8, BUNDLE_ID } from './ios-signing.mjs';
const token = makeJwt({ keyId: process.env.ASC_KEY_ID, issuerId: process.env.ASC_ISSUER_ID, p8: normalizeP8(process.env.ASC_API_KEY_P8) });
const get = async (u) => { const r = await fetch('https://api.appstoreconnect.apple.com' + u, { headers: { Authorization: 'Bearer ' + token } }); const t = await r.text(); if (!r.ok) throw new Error(u + ' -> ' + r.status + ' ' + t.slice(0, 400)); return JSON.parse(t); };
const apps = await get('/v1/apps?filter[bundleId]=' + BUNDLE_ID);
const app = apps.data[0]; console.log('app', app.id, app.attributes.name);
const b = await get('/v1/builds?filter[app]=' + app.id + '&sort=-uploadedDate&limit=8&include=buildBetaDetail,betaGroups');
const det = Object.fromEntries((b.included || []).filter(x => x.type === 'buildBetaDetails').map(x => [x.id, x.attributes]));
for (const x of b.data) {
  const a = x.attributes, d = det[x.relationships?.buildBetaDetail?.data?.id] || {};
  const groups = (x.relationships?.betaGroups?.data || []).length;
  console.log(['build', a.version, 'uploaded', a.uploadedDate, 'processing', a.processingState, 'expired', a.expired, 'usesNonExemptEncryption', a.usesNonExemptEncryption,
    'internal', d.internalBuildState, 'external', d.externalBuildState, 'autoNotify', d.autoNotifyEnabled, 'groups', groups].join(' '));
}
const g = await get('/v1/betaGroups?filter[app]=' + app.id + '&limit=20');
for (const x of g.data) console.log('group', x.attributes.name, 'internal', x.attributes.isInternalGroup, 'hasAccessToAllBuilds', x.attributes.hasAccessToAllBuilds);
