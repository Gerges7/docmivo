// Read-only commercial telemetry. No individual account identifiers or provider
// credentials are returned. Sandbox counts must never be presented as revenue.
import {creditMonth,expireCreditJobs} from './credit-ledger.mjs';
export function adminConfigured(env){
 return env.COMMERCIAL_ADMIN_ENABLED==='true'&&typeof env.COMMERCIAL_ADMIN_GOOGLE_SUB==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(env.COMMERCIAL_ADMIN_GOOGLE_SUB);
}
const number=(sql,query,...args)=>sql.exec(query,...args).toArray()[0].n;
export function commercialMetrics(sql,now){
 expireCreditJobs(sql,now);
 const month=creditMonth(now),start=Date.parse(month+'-01T00:00:00Z');
 const accounts=number(sql,'SELECT COUNT(*) AS n FROM accounts');
 const newAccounts=number(sql,'SELECT COUNT(*) AS n FROM accounts WHERE created_at>=?',start);
 const signedIn=number(sql,'SELECT COUNT(DISTINCT sub) AS n FROM sessions WHERE expires_at>?',now);
 const synced=number(sql,'SELECT COUNT(*) AS n FROM workspaces WHERE payload IS NOT NULL');
 const sandboxCheckouts=number(sql,'SELECT COUNT(*) AS n FROM sandbox_checkouts WHERE transaction_id IS NOT NULL');
 const sandboxPending=number(sql,'SELECT COUNT(*) AS n FROM sandbox_checkouts WHERE transaction_id IS NULL');
 const sandboxActive=number(sql,"SELECT COUNT(*) AS n FROM sandbox_subscriptions WHERE status='active' AND expires_at>?",now);
 const sandboxStates=sql.exec('SELECT status,COUNT(*) AS n FROM sandbox_subscriptions GROUP BY status ORDER BY status').toArray().map(r=>({status:r.status,count:r.n}));
 const usage=sql.exec("SELECT feature,COUNT(*) AS operations,COALESCE(SUM(CASE WHEN state='spent' THEN cost ELSE 0 END),0) AS spent,COALESCE(SUM(CASE WHEN state IN ('reserved','dispatched') THEN cost ELSE 0 END),0) AS reserved,COALESCE(SUM(CASE WHEN state='released' THEN cost ELSE 0 END),0) AS released FROM test_credit_jobs WHERE month=? GROUP BY feature ORDER BY feature",month).toArray();
 return {asOf:now,month,accounts:{total:accounts,newThisMonth:newAccounts,withLiveSession:signedIn,withCloudWorkspace:synced},sandbox:{checkouts:sandboxCheckouts,pendingReservations:sandboxPending,activeSubscriptions:sandboxActive,subscriptionStates:sandboxStates,creditsByFeature:usage},production:{billingEnabled:false,paidSubscribers:0,subscriptionRevenue:null,advertisingRevenue:null,providerCost:null,profit:null}};
}
