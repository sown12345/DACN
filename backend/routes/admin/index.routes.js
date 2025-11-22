import { Router } from 'express';

import accounts from './accounts.routes.js';
import roles from './roles.routes.js';
import categories from './categories.routes.js';
import products from './products.routes.js';
import productItems from './product-items.routes.js';
import colors from './colors.routes.js';
import sizes from './sizes.routes.js';
import assets from './assets.routes.js';
import orders from './orders.routes.js';
import orderItems from './order-items.routes.js';
import reviews from './reviews.routes.js';
import auth from './auth.routes.js';

const router = Router();

router.use('/auth', auth);
router.use('/accounts', accounts);
router.use('/roles', roles);
router.use('/categories', categories);
router.use('/products', products);
router.use('/product-items', productItems);
router.use('/colors', colors);
router.use('/sizes', sizes);
router.use('/assets', assets);
router.use('/orders', orders);
router.use('/order-items', orderItems);
router.use('/reviews', reviews);

export default router;
