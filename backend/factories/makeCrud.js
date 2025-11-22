// makeCrud.js
import { ok, created, noContent } from "../helpers/response.js";

function pick(obj = {}, keys = []) {
    const out = {};
    for (const k of keys) if (obj[k] !== undefined) out[k] = obj[k];
    return out;
}


function parseId(v) {
    try {
        const id = typeof v === "bigint" ? v : BigInt(v);
        if (id <= 0n) throw new Error();
        return id;
    } catch {
        const e = new Error("ID không hợp lệ");
        e.status = 400;
        throw e;
    }
}

function getPaging(req, defaults = { page: 1, limit: 12 }) {
    const page = Math.max(1, Number(req.query.page || defaults.page));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || defaults.limit)));
    const skip = (page - 1) * limit;
    return { page, limit, skip, take: limit };
}

function parseSort(q) {
    if (!q) return null;
    const parts = String(q).split(",").map((s) => s.trim()).filter(Boolean);
    const orderBy = [];
    for (const p of parts) {
        const [field, dirRaw] = p.split(":");
        if (!field) continue;
        const dir = (dirRaw || "asc").toLowerCase() === "desc" ? "desc" : "asc";
        orderBy.push({ [field]: dir });
    }
    return orderBy.length ? orderBy : null;
}

export function makeCrud(
    prisma,
    modelName,
    {
        listSelect,
        detailSelect,
        createPick,
        updatePick,
        orderByDefault = { id: "desc" },
        searchableFields = [],
        filterable = {},
        buildWhere,
    } = {}
) {
    const model = prisma[modelName];

    const list = async (req, res) => {
        const all = ["1", "true", "yes"].includes(String(req.query.all || "").toLowerCase());
        const { skip, take, page, limit } = getPaging(req);

        let where = {};
        if (typeof buildWhere === "function") {
            const extra = await buildWhere(req);
            if (extra && typeof extra === "object") where = { ...where, ...extra };
        }


        const q = (req.query.q ?? "").toString().trim();
        if (q && searchableFields.length) {
            const ors = searchableFields.map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
            // gộp với OR sẵn có nếu có
            if (Array.isArray(where.OR) && where.OR.length) where.OR = [...where.OR, ...ors];
            else where.OR = ors;
        }

        for (const key of Object.keys(filterable)) {
            const raw = req.query[key];
            if (raw === undefined) continue;
            const type = filterable[key];
            if (type === "int") where[key] = Number(raw);
            else if (type === "bigint") where[key] = parseId(raw);
            else if (type === "nullableBigint") where[key] = raw === "null" ? null : parseId(raw);
            else where[key] = String(raw); // 'string' / mặc định
        }


        const orderByQuery = parseSort(req.query.sort);
        const orderBy = orderByQuery || orderByDefault;

        const findArgs = {
            where,
            orderBy,
            ...(listSelect ? { select: listSelect } : {}),
            ...(all ? {} : { skip, take }),
        };

        const [total, rows] = await Promise.all([
            model.count({ where }),
            model.findMany(findArgs),
        ]);


        return all ? ok(res, rows) : ok(res, rows, { page, limit, total });
    };

    const detail = async (req, res) => {
        const id = parseId(req.params.id);
        const args = { where: { id } };
        const sel = detailSelect || listSelect;
        if (sel) args.select = sel;
        const row = await model.findUnique(args);
        if (!row) return res.status(404).json({ message: "Không tìm thấy bản ghi" });
        return ok(res, row);
    };

    const create = async (req, res) => {
        const data = createPick && createPick.length ? pick(req.body, createPick) : req.body;
        const row = await model.create({ data });
        return created(res, row);
    };

    const update = async (req, res) => {
        const id = parseId(req.params.id);
        const data = updatePick && updatePick.length ? pick(req.body, updatePick) : req.body;
        const row = await model.update({ where: { id }, data });
        return ok(res, row);
    };

    const remove = async (req, res) => {
        const id = parseId(req.params.id);
        await model.delete({ where: { id } });
        return noContent(res);
    };

    return { list, detail, create, update, remove };
}
