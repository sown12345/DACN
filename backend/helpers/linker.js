export async function attachOnce(prisma, table, where, createData) {
    const exist = await prisma[table].findFirst({ where });
    if (!exist) await prisma[table].create({ data: createData });
}

export async function detachIfExists(prisma, table, where) {
    const exist = await prisma[table].findFirst({ where, select: { id: true } });
    if (exist) await prisma[table].delete({ where: { id: exist.id } });
}