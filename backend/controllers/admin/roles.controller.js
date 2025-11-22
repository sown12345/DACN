import { prisma } from '../../configs/prisma.js';
import { makeCrud } from "../../factories/makeCrud.js";

export default makeCrud(prisma, "role", {
    listSelect: { id: true, name: true, permission: true, status: true },
    createPick: ["name", "description", "permission", "status"],
    updatePick: ["name", "description", "permission", "status"],
});
