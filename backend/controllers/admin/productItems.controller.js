import { ok, created, noContent } from '../../helpers/response.js';
import { parseId } from '../../helpers/http.js';
import * as svc from '../../services/admin/productItems.service.js';

export const list = async (req, res) => { const r = await svc.list(req); return ok(res, r.data, r.meta); };
export const create = async (req, res) => { const r = await svc.create(req.body); return created(res, r); };
export const update = async (req, res) => { const r = await svc.update(parseId(req.params.id), req.body); return ok(res, r); };
export const remove = async (req, res) => { await svc.remove(parseId(req.params.id)); return noContent(res); };

export const detail = async (req, res) => {
    const r = await svc.detail(parseId(req.params.id));
    return ok(res, r);
};
