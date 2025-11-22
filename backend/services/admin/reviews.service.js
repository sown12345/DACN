import { prisma } from '../../configs/prisma.js';

export function list() { return prisma.review.findMany({ include: { product: true, customer: true }, orderBy: { createdAt: 'desc' } }); }
export function detail(id) { return prisma.review.findUnique({ where: { id }, include: { product: true, customer: true } }); }
export function approve(id) { return prisma.review.update({ where: { id }, data: { isApproved: true } }); }
export function hide(id) { return prisma.review.update({ where: { id }, data: { isApproved: false } }); }
export function remove(id) { return prisma.review.delete({ where: { id } }); }
