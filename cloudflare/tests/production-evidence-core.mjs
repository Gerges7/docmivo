// Classify evidence without inferring the cause of an ambiguous HTTP 403.
export function classifyProductionEvidence(details){
 const release=details.find(d=>d.expectedRelease);
 const same=Boolean(release?.httpStatus===200&&release.observedRelease===release.expectedRelease);
 const failures=details.filter(d=>!d.passed);
 const denied=failures.filter(d=>[401,403,429].includes(d.httpStatus)||d.cfMitigated==='challenge');
 const other=failures.filter(d=>!denied.includes(d));
 return {releaseManifestMatches:same,verification:failures.length===0?'verified':same&&denied.length&&!other.length?'access_denied_release_manifest_matches':same?'release_manifest_matches_other_checks_failed':'release_manifest_unverified',denied:denied.map(d=>({route:d.route,httpStatus:d.httpStatus,cfRay:d.cfRay||null,cfMitigated:d.cfMitigated||null,cacheStatus:d.cacheStatus||null,server:d.server||null})),otherFailures:other.map(d=>d.route)};
}
