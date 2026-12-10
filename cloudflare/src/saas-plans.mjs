// Server-owned plan catalogue. No checkout, paid entitlements, or quotas are activated yet.
export const PLANS=Object.freeze({
 guest:Object.freeze({id:'guest',monthlyCents:0,annualCents:0,account:false}),
 free:Object.freeze({id:'free',monthlyCents:0,annualCents:0,account:true}),
 pro:Object.freeze({id:'pro',monthlyCents:499,annualCents:3999,account:true})
});
export function effectivePlan(subscription,now=Date.now()){
 // Only a future verified billing integration may write provider entitlements.
 return subscription?.verified===true&&subscription?.status==='active'&&Number.isSafeInteger(subscription.expiresAt)&&subscription.expiresAt>now?'pro':'free';
}
export const billingAvailable=()=>false;
