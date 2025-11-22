import { prisma } from '../../configs/prisma.js';
import { makeCrud } from "../../factories/makeCrud.js";

export default makeCrud(prisma, "sizeProduct", {
    listSelect: { id: true, name: true, slug: true, status: true },
    detailSelect: { id: true, name: true, slug: true, status: true, createdAt: true, updatedAt: true },
    createPick: ["name", "slug", "status"],
    updatePick: ["name", "status"],
    orderByDefault: { id: "desc" },

    searchableFields: ["name", "slug"],
    filterable: { status: "string" },
});
