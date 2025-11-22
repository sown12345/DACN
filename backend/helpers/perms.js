export const PERMS = {
    // Users / Accounts
    USER_MANAGE: 'user:manage',

    // Products
    PRODUCT_READ: 'product:read',
    PRODUCT_WRITE: 'product:write',

    // Orders
    ORDER_READ: 'order:read',
    ORDER_WRITE: 'order:write',

    // Reviews / moderation
    REVIEW_MODERATE: 'review:moderate',

    ASSET_READ: 'asset:read',
    ASSET_WRITE: 'asset:write',
};

// Nếu cần export mảng tất cả quyền cho tiện:
export const ALL_PERMS = Object.values(PERMS);