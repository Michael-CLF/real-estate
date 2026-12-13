import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { getFirestore, DocumentData } from 'firebase-admin/firestore';
import { createHash, randomUUID } from 'node:crypto';

const token = defineSecret('BLOG_GITHUB_TOKEN');
const repository = defineString('BLOG_GITHUB_REPOSITORY');
const region = 'us-east1';
const state = () => getFirestore().doc('internalBlogDeployment/state');
const fields = ['slug', 'title', 'summary', 'contentHtml', 'customCss', 'seoTitle', 'metaDescription', 'featuredImageUrl', 'featuredImageAlt', 'authorName', 'publishedAt'];
function publicContent(data?: DocumentData) {
  return data?.status === 'published' ? JSON.stringify(fields.map(key => data[key] ?? null)) : null;
}

export const queueBlogDeployment = onDocumentWritten({ region, document: 'blogArticles/{articleId}', retry: true }, async event => {
  if (publicContent(event.data?.before.data()) === publicContent(event.data?.after.data())) return;
  const db = getFirestore();
  const receipt = state().collection('events').doc(createHash('sha256').update(event.id).digest('hex'));
  await db.runTransaction(async tx => {
    const [seen, current] = await Promise.all([tx.get(receipt), tx.get(state())]);
    if (seen.exists) return;
    const s = current.data() ?? {};
    tx.create(receipt, { createdAt: new Date() });
    tx.set(state(), { revision: (s.revision ?? 0) + 1, changedAt: Date.now(), status: s.active ? s.status : 'Queued', attempts: s.active ? s.attempts : 0 }, { merge: true });
  });
});

async function github(path: string, body?: object) {
  const repo = repository.value();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('Invalid repository configuration');
  const response = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/deploy-ionos-plus.yaml${path}`, {
    method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token.value()}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  return response.status === 204 ? null : response.json();
}

export const processBlogDeployment = onSchedule({ region, schedule: 'every 1 minutes', secrets: [token], maxInstances: 1, timeoutSeconds: 60 }, async () => {
  const db = getFirestore();
  const lease = randomUUID();
  const job = await db.runTransaction(async tx => {
    const s = (await tx.get(state())).data();
    if (!s || (s.leaseUntil ?? 0) > Date.now() || (!s.active && (s.revision <= (s.completed ?? 0) || s.attempts >= 3 || Date.now() - s.changedAt < 30000))) return null;
    const active = s.active ?? { id: randomUUID(), revision: s.revision, started: Date.now() };
    tx.set(state(), { active, lease, leaseUntil: Date.now() + 90000, status: 'Checking deployment' }, { merge: true });
    return { active, attempts: Number(s.attempts ?? 0) };
  });
  if (!job) return;
  const a = job.active;
  let update: DocumentData = {};
  try {
    const result = await github(`/runs?event=workflow_dispatch&per_page=100&created=${encodeURIComponent('>=' + new Date(a.started - 60000).toISOString())}`);
    const run = result.workflow_runs.find((r: { display_title: string }) => r.display_title === `Blog deployment ${a.id}`);
    if (run?.status === 'completed') {
      update = run.conclusion === 'success' ? { completed: a.revision, active: null, attempts: 0, status: 'Succeeded', lastSuccess: Date.now() } : { active: null, attempts: job.attempts + 1, status: 'Deployment failed' };
    } else if (run) {
      update = { status: run.status === 'in_progress' ? 'Deploying' : 'Queued in GitHub' };
    } else if (!a.sent) {
      // Record intent before dispatch; an ambiguous network failure is reconciled by run name.
      await state().update({ 'active.sent': true });
      await github('/dispatches', { ref: 'main', inputs: { blog_request: a.id } });
      update = { status: 'Dispatched' };
    } else if (Date.now() - a.started > 15 * 60000) {
      update = { active: null, attempts: job.attempts + 1, status: 'Dispatch not found' };
    } else update = { status: 'Waiting for GitHub' };
  } catch (error) {
    update = { status: error instanceof Error ? error.message : 'Deployment check failed' };
  } finally {
    await db.runTransaction(async tx => {
      const s = (await tx.get(state())).data();
      if (s?.lease !== lease) return;
      if (update.completed && s.revision > update.completed) update.status = 'Queued';
      tx.set(state(), { ...update, leaseUntil: 0 }, { merge: true });
    });
  }
});

export const getBlogDeploymentStatus = onCall({ region }, async request => {
  if (!request.auth || (request.auth.token.admin !== true && request.auth.token.role !== 'admin')) throw new HttpsError('permission-denied', 'Administrator access required.');
  const s = (await state().get()).data() ?? {};
  return { status: s.status ?? 'No deployment requested', attempts: s.attempts ?? 0, lastSuccess: s.lastSuccess ?? null };
});

export const retryBlogDeployment = onCall({ region }, async request => {
  if (!request.auth || (request.auth.token.admin !== true && request.auth.token.role !== 'admin')) throw new HttpsError('permission-denied', 'Administrator access required.');
  await getFirestore().runTransaction(async tx => {
    const s = (await tx.get(state())).data();
    if (s && !s.active && s.revision > (s.completed ?? 0)) tx.update(state(), { attempts: 0, status: 'Queued' });
  });
  return { success: true };
});
