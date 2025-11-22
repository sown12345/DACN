import { prisma } from "../../configs/prisma.js";
import { makeCrud } from "../../factories/makeCrud.js";

export default makeCrud(prisma, "colorProduct", {
    listSelect: { id: true, name: true, code: true, slug: true, status: true },
    detailSelect: { id: true, name: true, code: true, slug: true, status: true, createdAt: true, updatedAt: true },
    createPick: ["name", "code", "slug", "status"],
    updatePick: ["name", "code", "slug", "status"],
    orderByDefault: { createdAt: "desc" },
});
