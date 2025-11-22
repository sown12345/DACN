import { Router } from 'express';

import auth from './auth.routes.js';
import customers from './customers.routes.js';
import addresses from './addresses.routes.js';
import categories from './categories.routes.js';
import products from './products.routes.js';
import cartItems from './cart-items.routes.js';
import orders from './orders.routes.js';
import reviews from './reviews.routes.js';
import otps from './otps.routes.js';
import paymentRoutes from "./payments.routes.js";


const router = Router();

router.use('/auth', auth);
router.use('/customers', customers);
router.use('/addresses', addresses);
router.use('/categories', categories);
router.use('/products', products);
router.use('/cart-items', cartItems);
router.use('/orders', orders);
router.use('/reviews', reviews);
router.use('/otps', otps);
router.use("/payment", paymentRoutes);

export default router;
