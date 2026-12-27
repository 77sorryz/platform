// The platform's calls to ship.flisk.si for the signed-in person (docs/adr/0006, flisk-sh/connectors ADR 0132).
import { STARTER } from './starter.js';
import { canCall, ServiceError, serviceCaller } from './service-call.js';

const ID = /^[0-9a-f]{16}$/;
const SHIP = {
  binding: 'SHIP', origin: 'https://ship.flisk.si', name: 'Ship',
  closed: 'Deploying from here is not set up yet. Open Ship to deploy.',
  refused: 'Ship did not accept the platform. Open Ship to deploy.',
  routes: {
    project_list: ['GET', '/api/projects'],
    project_create: ['POST', '/api/projects'],
    project_deploy: ['POST', '/api/projects/{id}/deploy'],
    project_stop: ['POST', '/api/projects/{id}/stop'],
    deployment_read: ['GET', '/api/deployments/{id}'],
    deployment_list: ['GET', '/api/projects/{id}/deployments'],
  },
};

// Ship writes an address as https://name.app.flisk.si. The platform keeps the host only, as it does for every website.
const hostOf = (address) => (address ? String(address).replace(/^https?:\/\//, '').split('/')[0] : null);

export const canCallShip = (env) => canCall(SHIP, env);

/** @param {{ login: string, id: number }} who @param {number} [now] @param {string | null} [practice] */
export function shipClient(env, who, now = Date.now(), practice = null) {
  const call = serviceCaller(SHIP, env, who, now, practice);

  const list = () => call('project_list');
  // The person's project for a repository. Ship can have two, one for each place it runs; the one on a Fleet computer is preferred.
  const find = async (repo) => {
    const { projects = [], stopAfterMinutes } = await list();
    const mine = projects.filter((p) => p.repo.toLowerCase() === repo.toLowerCase());
    const p = mine.find((x) => x.target === 'fleet') ?? mine[0];
    return p ? { id: p.id, target: p.target, deployId: p.deployId, status: p.status, sleeping: p.sleeping, isStatic: Boolean(p.static), domain: hostOf(p.shortDomain || p.domain), address: hostOf(p.domain), stopAfterMinutes } : null;
  };
  /** Its state, or with `hasLog` only the end of its log: that is asked for by a press, and not with every look at a running deploy. */
  const deployment = async (id, hasLog = false) => {
    if (!ID.test(id)) throw new ServiceError(404, 'Not found.');
    const d = await call('deployment_read', { id });
    if (hasLog) return { log: String(d.log ?? '').slice(-20_000) };
    return { id: d.id, status: d.status, step: d.step, reason: d.reason, domain: hostOf(d.shortDomain || d.domain) };
  };
  return {
    find,
    /** Every app of this person, only as much as a status dot needs. */
    async apps() {
      const { projects = [] } = await list();
      // Ship can have two for one repository: the one on a Fleet computer is preferred, as in `find`.
      const fleetFirst = [...projects].sort((a, b) => Number(b.target === 'fleet') - Number(a.target === 'fleet'));
      return fleetFirst.filter((p, i) => fleetFirst.findIndex((x) => x.repo.toLowerCase() === p.repo.toLowerCase()) === i).map((p) => ({ repo: p.repo, status: p.status, sleeping: p.sleeping }));
    },
    deployment,
    /** The last deploys of the app of a repository, newest first. */
    async earlier(repo) {
      const app = await find(repo);
      if (!app) return [];
      const { deployments = [] } = await call('deployment_list', { id: app.id });
      return deployments.map(({ id, status, startedAt, pushed, woken, commit, reason }) => ({ id, status, startedAt, isPush: Boolean(pushed), isVisit: Boolean(woken), commit: commit ?? null, reason: reason ?? null }));
    },
    /** Puts our starter page online under the person's name. Once it is there, or on its way, it is left alone.
     *  It stays out of Flisk Search: every copy says the same. */
    async starter() {
      const app = await find(STARTER.repo);
      if (app && ['queued', 'running', 'live'].includes(app.status)) return { deployId: app.deployId };
      const id = app?.id ?? (await call('project_create', { body: { repo: STARTER.repo, search: false } })).id;
      return { deployId: (await call('project_deploy', { id, body: { folder: STARTER.folder } })).id };
    },
    async deploy(repo) {
      const id = (await find(repo))?.id ?? (await call('project_create', { body: { repo } })).id;
      return { deployId: (await call('project_deploy', { id })).id };
    },
    async stop(repo) {
      const app = await find(repo);
      if (!app) throw new ServiceError(404, 'Ship has no app for this repository.');
      await call('project_stop', { id: app.id });
      return { stopped: true };
    },
  };
}
