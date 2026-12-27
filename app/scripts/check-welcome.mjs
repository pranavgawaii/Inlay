import assert from "node:assert/strict";
import { Webhook } from "standardwebhooks";
import { onRequest } from "../functions/api/welcome.ts";
import { DatabaseSync } from "node:sqlite";
const database = new DatabaseSync(":memory:");
const INLAY_DB = { prepare(sql) {
  const stmt = database.prepare(sql);
  return { run: () => stmt.run(), bind: (...args) => ({
    run: () => stmt.run(...args), first: () => stmt.get(...args)
  }) };
}};
const env = { INLAY_DB, CLERK_WEBHOOK_SIGNING_SECRET: "whsec_" + btoa(crypto.randomUUID()), RESEND_API_KEY: "fixture", INLAY_WELCOME_TEMPLATE: "fixture" };
const hook = new Webhook(env.CLERK_WEBHOOK_SIGNING_SECRET);
const address = {id:"primary",email_address:"test@example.invalid",verification:{status:"verified"}};
let calls = 0;
globalThis.fetch = async (url, options) => {
  assert.equal(url,"https://api.resend.com/emails");
  assert.equal(options.headers["Idempotency-Key"],"inlay-welcome/user_1");
  const mail = JSON.parse(options.body);
  assert.deepEqual(mail.to,[address.email_address]);
  assert.equal(mail.template.variables.GIVEN_NAME,"Pranav");
  calls++;
  return new Response(null,{status:calls===1?500:200});
};
async function send(type,valid=true) {
  const body=JSON.stringify({type,data:{id:"user_1",first_name:"Pranav",primary_email_address_id:"primary",email_addresses:[{...address,id:"other",email_address:"other@example.invalid"},address]}});
  const now=new Date();
  const request=new Request("https://inlay.lol/api/welcome",{method:"POST",body,headers:{
    "svix-id":"test","svix-timestamp":String(Math.floor(+now/1000)),
    "svix-signature":valid?hook.sign("test",now,body):"bad"
  }});
  return (await onRequest({request,env})).status;
}
assert.equal(await send("user.created",false),401);
assert.equal(await send("session.created"),204);
address.verification.status="unverified";
assert.equal(await send("user.created"),204);
assert.equal(calls,0);
address.verification.status="verified";
assert.equal(await send("user.created"),502);
assert.equal(await send("user.created"),204);
database.exec("UPDATE welcome_receipts SET started=0");
assert.equal(await send("user.created"),204);
assert.equal(calls,2);
database.close();
