// Built-in spec, wired to the /echo endpoint dev.mjs provides, so there's
// something that actually works with zero setup - no backend required,
// just `npm run dev`. Deliberately broad (ten tags, ~30 endpoints) rather
// than a minimal three-endpoint sample: it doubles as a fixture for
// exercising the nav rail and the endpoint list at realistic scroll
// depth, and as a source of plausible request/response examples for the
// tier-2 (schema-driven mock) work described in the README.
export const DEMO_SPEC = {
  openapi: '3.0.0',
  info: {
    title: 'Demo petstore API (echo-backed)',
    version: '1.0.0',
    description:
      'A fictional storefront API covering users, catalog, inventory, orders, payments, shipping, reviews, auth, and notifications. Every operation is prefixed with /echo so the bundled dev server can reflect requests back with zero backend setup.',
  },
  paths: {
    '/echo/users': {
      get: {
        operationId: 'listUsers',
        summary: 'List users',
        description:
          'Returns a page of registered users, most recently created first. Use `limit`/`offset` to page through the full set, and `status` to narrow to active or suspended accounts.',
        tags: ['Users'],
        parameters: [
          { name: 'limit', in: 'query', required: false, description: 'Max number of users to return (default 20, max 100).', schema: { type: 'integer', format: 'int32', example: 20 } },
          { name: 'offset', in: 'query', required: false, description: 'Number of users to skip, for pagination.', schema: { type: 'integer', format: 'int32', example: 0 } },
          { name: 'status', in: 'query', required: false, description: 'Filter by account status.', schema: { type: 'string', example: 'active' } },
        ],
        responses: {
          '200': {
            description: 'A page of users.',
            content: {
              'application/json': {
                example: {
                  data: [
                    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', status: 'active', createdAt: '2025-01-14T09:12:00Z' },
                    { id: 2, name: 'Grace Hopper', email: 'grace@example.com', status: 'active', createdAt: '2025-02-03T16:45:00Z' },
                  ],
                  total: 2,
                  limit: 20,
                  offset: 0,
                },
              },
            },
          },
        },
      },
      post: {
        operationId: 'createUser',
        summary: 'Create a user',
        description: 'Registers a new user account. `email` must be unique; the server assigns `id` and `createdAt`.',
        tags: ['Users'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object' },
              example: { name: 'Ada Lovelace', email: 'ada@example.com', role: 'customer' },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created.',
            content: {
              'application/json': {
                example: { id: 3, name: 'Ada Lovelace', email: 'ada@example.com', role: 'customer', status: 'active', createdAt: '2026-08-12T10:00:00Z' },
              },
            },
          },
          '400': { description: 'Validation failed (e.g. missing name, malformed email).' },
        },
      },
    },
    '/echo/users/{id}': {
      get: {
        operationId: 'getUser',
        summary: 'Get a user',
        description: 'Returns a single user by id, including their current status and role.',
        tags: ['Users'],
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'Numeric user id.', schema: { type: 'integer', example: 1 } },
          { name: 'Authorization', in: 'header', required: false, description: 'Bearer token of the requesting user.', schema: { type: 'string', example: 'Bearer <token>' } },
        ],
        responses: {
          '200': {
            description: 'The user.',
            content: {
              'application/json': {
                example: { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'customer', status: 'active', createdAt: '2025-01-14T09:12:00Z' },
              },
            },
          },
          '404': { description: 'No user exists with that id.', content: { 'application/json': { example: { error: 'user_not_found', id: 1 } } } },
        },
      },
      patch: {
        operationId: 'updateUser',
        summary: 'Update a user',
        description: 'Partially updates a user - only the fields present in the body are changed. Commonly used to change `status` or `role`.',
        tags: ['Users'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { status: 'suspended' } } },
        },
        responses: {
          '200': {
            description: 'The updated user.',
            content: { 'application/json': { example: { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'customer', status: 'suspended' } } },
          },
          '404': { description: 'No user exists with that id.' },
        },
      },
      delete: {
        operationId: 'deleteUser',
        summary: 'Delete a user',
        description: 'Permanently removes a user account. This does not cancel their existing orders.',
        tags: ['Users'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
        responses: { '204': { description: 'User deleted - no body.' }, '404': { description: 'No user exists with that id.' } },
      },
    },

    '/echo/products': {
      get: {
        operationId: 'listProducts',
        summary: 'List products',
        description: 'Returns the product catalog. Filter by `category` slug or `inStock` to narrow results down to purchasable items.',
        tags: ['Products'],
        parameters: [
          { name: 'category', in: 'query', required: false, description: 'Category slug, e.g. "electronics".', schema: { type: 'string', example: 'electronics' } },
          { name: 'inStock', in: 'query', required: false, description: 'When true, only returns products with available inventory.', schema: { type: 'boolean', example: true } },
        ],
        responses: {
          '200': {
            description: 'A page of products.',
            content: {
              'application/json': {
                example: {
                  data: [
                    { id: 101, name: 'Mechanical Keyboard', category: 'electronics', priceCents: 8999, currency: 'USD' },
                    { id: 102, name: 'Standing Desk', category: 'furniture', priceCents: 42999, currency: 'USD' },
                  ],
                  total: 2,
                },
              },
            },
          },
        },
      },
      post: {
        operationId: 'createProduct',
        summary: 'Create a product',
        description: 'Adds a new product to the catalog. New products start with zero inventory - add stock via the inventory endpoint.',
        tags: ['Products'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object' },
              example: { name: 'Mechanical Keyboard', category: 'electronics', priceCents: 8999, currency: 'USD', description: 'Hot-swappable switches, USB-C.' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Product created.',
            content: { 'application/json': { example: { id: 103, name: 'Mechanical Keyboard', category: 'electronics', priceCents: 8999, currency: 'USD' } } },
          },
        },
      },
    },
    '/echo/products/{id}': {
      get: {
        operationId: 'getProduct',
        summary: 'Get a product',
        description: 'Returns full detail for a single product, including its description and price.',
        tags: ['Products'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        responses: {
          '200': {
            description: 'The product.',
            content: {
              'application/json': {
                example: { id: 101, name: 'Mechanical Keyboard', category: 'electronics', priceCents: 8999, currency: 'USD', description: 'Hot-swappable switches, USB-C.' },
              },
            },
          },
          '404': { description: 'No product exists with that id.' },
        },
      },
      put: {
        operationId: 'replaceProduct',
        summary: 'Replace a product',
        description: 'Replaces the entire product record. Unlike the user PATCH endpoint, this expects the full object - any field you omit is cleared.',
        tags: ['Products'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object' },
              example: { name: 'Mechanical Keyboard v2', category: 'electronics', priceCents: 9499, currency: 'USD', description: 'Now with QMK support.' },
            },
          },
        },
        responses: { '200': { description: 'The replaced product.' }, '404': { description: 'No product exists with that id.' } },
      },
      delete: {
        operationId: 'deleteProduct',
        summary: 'Delete a product',
        description: 'Removes a product from the catalog. Fails if the product has open orders referencing it.',
        tags: ['Products'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        responses: { '204': { description: 'Product deleted - no body.' }, '409': { description: 'Product is referenced by an open order.' } },
      },
    },

    '/echo/categories': {
      get: {
        operationId: 'listCategories',
        summary: 'List categories',
        description: 'Returns every product category, flat (no nesting) - use the `slug` field to filter `GET /echo/products`.',
        tags: ['Categories'],
        responses: {
          '200': {
            description: 'All categories.',
            content: { 'application/json': { example: { data: [{ slug: 'electronics', name: 'Electronics' }, { slug: 'furniture', name: 'Furniture' }] } } },
          },
        },
      },
      post: {
        operationId: 'createCategory',
        summary: 'Create a category',
        description: 'Adds a new top-level category. The `slug` must be unique and URL-safe.',
        tags: ['Categories'],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { slug: 'outdoor', name: 'Outdoor & Garden' } } },
        },
        responses: { '201': { description: 'Category created.', content: { 'application/json': { example: { slug: 'outdoor', name: 'Outdoor & Garden' } } } } },
      },
    },
    '/echo/categories/{slug}': {
      get: {
        operationId: 'getCategory',
        summary: 'Get a category',
        description: 'Returns a single category by its slug.',
        tags: ['Categories'],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string', example: 'electronics' } }],
        responses: {
          '200': { description: 'The category.', content: { 'application/json': { example: { slug: 'electronics', name: 'Electronics' } } } },
          '404': { description: 'No category exists with that slug.' },
        },
      },
    },

    '/echo/inventory/{productId}': {
      get: {
        operationId: 'getInventory',
        summary: 'Get stock level',
        description: 'Returns the current available stock for a product, plus how much is reserved by unfulfilled orders.',
        tags: ['Inventory'],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        responses: {
          '200': {
            description: 'Current stock levels.',
            content: { 'application/json': { example: { productId: 101, available: 42, reserved: 5, warehouse: 'EU-WEST-1' } } },
          },
        },
      },
      patch: {
        operationId: 'adjustInventory',
        summary: 'Adjust stock',
        description: 'Applies a relative stock adjustment (positive for restock, negative for shrinkage/damage). Use orders to decrement stock through a normal sale.',
        tags: ['Inventory'],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { delta: 20, reason: 'restock' } } },
        },
        responses: { '200': { description: 'Updated stock level.', content: { 'application/json': { example: { productId: 101, available: 62, reserved: 5 } } } } },
      },
    },

    '/echo/products/{productId}/reviews': {
      get: {
        operationId: 'listProductReviews',
        summary: 'List reviews for a product',
        description: 'Returns customer reviews for a product, most recent first. Ratings are 1-5 integer stars.',
        tags: ['Reviews'],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        responses: {
          '200': {
            description: 'A page of reviews.',
            content: {
              'application/json': {
                example: {
                  data: [
                    { id: 9001, productId: 101, rating: 5, body: 'Best keyboard I have owned.', authorId: 1, createdAt: '2026-03-02T08:00:00Z' },
                  ],
                },
              },
            },
          },
        },
      },
      post: {
        operationId: 'createProductReview',
        summary: 'Add a review',
        description: 'Submits a new review for a product. A user may only have one review per product - resubmitting replaces the previous one.',
        tags: ['Reviews'],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 101 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { rating: 5, body: 'Best keyboard I have owned.' } } },
        },
        responses: { '201': { description: 'Review created.' } },
      },
    },
    '/echo/products/{productId}/reviews/{reviewId}': {
      delete: {
        operationId: 'deleteProductReview',
        summary: 'Remove a review',
        description: 'Deletes a review. Only the original author or an admin may do this.',
        tags: ['Reviews'],
        parameters: [
          { name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 101 } },
          { name: 'reviewId', in: 'path', required: true, schema: { type: 'integer', example: 9001 } },
        ],
        responses: { '204': { description: 'Review deleted - no body.' }, '404': { description: 'No review exists with that id under that product.' } },
      },
    },

    '/echo/orders': {
      get: {
        operationId: 'listOrders',
        summary: 'List orders',
        description: 'Returns orders across all customers, most recent first. Narrow to a single customer with `customerId`, or a lifecycle stage with `status`.',
        tags: ['Orders'],
        parameters: [
          { name: 'status', in: 'query', required: false, description: 'One of pending, paid, shipped, delivered, cancelled.', schema: { type: 'string', example: 'pending' } },
          { name: 'customerId', in: 'query', required: false, description: 'Restrict to orders placed by this user id.', schema: { type: 'integer', example: 1 } },
        ],
        responses: {
          '200': {
            description: 'A page of orders.',
            content: {
              'application/json': {
                example: {
                  data: [
                    { id: 5001, customerId: 1, status: 'pending', totalCents: 8999, items: [{ productId: 101, quantity: 1 }], createdAt: '2026-08-10T12:30:00Z' },
                  ],
                  total: 1,
                },
              },
            },
          },
        },
      },
      post: {
        operationId: 'createOrder',
        summary: 'Place an order',
        description: 'Creates a new order from a cart of product/quantity pairs. Stock is reserved immediately; the order starts in `pending` status until payment succeeds.',
        tags: ['Orders'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object' },
              example: { customerId: 1, items: [{ productId: 101, quantity: 1 }, { productId: 102, quantity: 1 }] },
            },
          },
        },
        responses: {
          '201': {
            description: 'Order created.',
            content: { 'application/json': { example: { id: 5002, customerId: 1, status: 'pending', totalCents: 51998, createdAt: '2026-08-12T10:05:00Z' } } },
          },
          '409': { description: 'Insufficient stock for one or more items.' },
        },
      },
    },
    '/echo/orders/{id}': {
      get: {
        operationId: 'getOrder',
        summary: 'Get an order',
        description: 'Returns full detail for a single order, including its line items and current status.',
        tags: ['Orders'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 5001 } }],
        responses: {
          '200': {
            description: 'The order.',
            content: {
              'application/json': {
                example: { id: 5001, customerId: 1, status: 'pending', items: [{ productId: 101, quantity: 1, priceCents: 8999 }], totalCents: 8999 },
              },
            },
          },
          '404': { description: 'No order exists with that id.' },
        },
      },
      patch: {
        operationId: 'updateOrderStatus',
        summary: 'Update order status',
        description: 'Transitions an order to a new lifecycle status (e.g. `paid` after a successful charge, `shipped` once a shipment is created). Invalid transitions are rejected.',
        tags: ['Orders'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 5001 } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' }, example: { status: 'paid' } } } },
        responses: { '200': { description: 'The updated order.' }, '422': { description: 'Not a valid status transition from the order’s current state.' } },
      },
      delete: {
        operationId: 'cancelOrder',
        summary: 'Cancel an order',
        description: 'Cancels an order and releases any reserved stock. Only orders in `pending` or `paid` status can be cancelled.',
        tags: ['Orders'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 5001 } }],
        responses: { '204': { description: 'Order cancelled - no body.' }, '409': { description: 'Order has already shipped and can no longer be cancelled.' } },
      },
    },

    '/echo/payments': {
      get: {
        operationId: 'listPayments',
        summary: 'List payments',
        description: 'Returns payment attempts across all orders, most recent first. Includes both successful charges and declines.',
        tags: ['Payments'],
        parameters: [{ name: 'orderId', in: 'query', required: false, schema: { type: 'integer', example: 5001 } }],
        responses: {
          '200': {
            description: 'A page of payments.',
            content: { 'application/json': { example: { data: [{ id: 'pay_7001', orderId: 5001, amountCents: 8999, status: 'succeeded', method: 'card' }] } } },
          },
        },
      },
      post: {
        operationId: 'createPayment',
        summary: 'Charge an order',
        description: 'Attempts to charge the given order for its total amount using the supplied payment method token. Declines are returned as a normal 200 with `status: "declined"`, not an error status.',
        tags: ['Payments'],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { orderId: 5001, methodToken: 'tok_test_visa' } } },
        },
        responses: {
          '201': { description: 'Payment attempt recorded.', content: { 'application/json': { example: { id: 'pay_7002', orderId: 5001, amountCents: 8999, status: 'succeeded' } } } },
        },
      },
    },
    '/echo/payments/{id}': {
      get: {
        operationId: 'getPayment',
        summary: 'Get a payment',
        description: 'Returns detail for a single payment attempt, including the processor response code when available.',
        tags: ['Payments'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'pay_7001' } }],
        responses: {
          '200': { description: 'The payment.', content: { 'application/json': { example: { id: 'pay_7001', orderId: 5001, amountCents: 8999, status: 'succeeded', method: 'card' } } } },
          '404': { description: 'No payment exists with that id.' },
        },
      },
    },

    '/echo/orders/{orderId}/shipment': {
      get: {
        operationId: 'getShipment',
        summary: 'Get shipment status',
        description: 'Returns the shipment associated with an order, if one has been created yet.',
        tags: ['Shipping'],
        parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'integer', example: 5001 } }],
        responses: {
          '200': { description: 'The shipment.', content: { 'application/json': { example: { orderId: 5001, carrier: 'ups', trackingNumber: '1Z999AA10123456784', status: 'in_transit' } } } },
          '404': { description: 'No shipment has been created for this order yet.' },
        },
      },
    },
    '/echo/orders/{orderId}/shipment/track': {
      post: {
        operationId: 'attachTracking',
        summary: 'Attach a tracking number',
        description: 'Registers a carrier and tracking number for an order, creating its shipment record and moving the order to `shipped` status.',
        tags: ['Shipping'],
        parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'integer', example: 5001 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { carrier: 'ups', trackingNumber: '1Z999AA10123456784' } } },
        },
        responses: { '201': { description: 'Shipment created.' } },
      },
    },

    '/echo/auth/login': {
      post: {
        operationId: 'login',
        summary: 'Log in',
        description: 'Exchanges an email/password pair for a bearer access token and a longer-lived refresh token.',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object' }, example: { email: 'ada@example.com', password: 'correct-horse-battery-staple' } } },
        },
        responses: {
          '200': { description: 'Authenticated.', content: { 'application/json': { example: { accessToken: 'eyJhbGciOi...', refreshToken: 'rt_9f8e7d...', expiresIn: 3600 } } } },
          '401': { description: 'Email or password is incorrect.' },
        },
      },
    },
    '/echo/auth/refresh': {
      post: {
        operationId: 'refreshToken',
        summary: 'Refresh an access token',
        description: 'Exchanges a still-valid refresh token for a new access token, without requiring the password again.',
        tags: ['Auth'],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' }, example: { refreshToken: 'rt_9f8e7d...' } } } },
        responses: {
          '200': { description: 'New access token.', content: { 'application/json': { example: { accessToken: 'eyJhbGciOi...', expiresIn: 3600 } } } },
          '401': { description: 'Refresh token is expired or has been revoked.' },
        },
      },
    },
    '/echo/auth/logout': {
      post: {
        operationId: 'logout',
        summary: 'Log out',
        description: 'Revokes the current refresh token. The access token remains valid until it naturally expires (it is not revocable).',
        tags: ['Auth'],
        parameters: [{ name: 'Authorization', in: 'header', required: true, description: 'Bearer access token to log out.', schema: { type: 'string', example: 'Bearer eyJhbGciOi...' } }],
        responses: { '204': { description: 'Logged out - no body.' } },
      },
    },

    '/echo/notifications': {
      get: {
        operationId: 'listNotifications',
        summary: 'List notifications',
        description: 'Returns the current user’s notifications, most recent first, including whether each has been read.',
        tags: ['Notifications'],
        parameters: [{ name: 'unreadOnly', in: 'query', required: false, schema: { type: 'boolean', example: true } }],
        responses: {
          '200': {
            description: 'A page of notifications.',
            content: {
              'application/json': {
                example: {
                  data: [
                    { id: 'ntf_1', type: 'order_shipped', body: 'Your order #5001 has shipped.', read: false, createdAt: '2026-08-12T09:00:00Z' },
                  ],
                },
              },
            },
          },
        },
      },
    },
    '/echo/notifications/{id}/read': {
      post: {
        operationId: 'markNotificationRead',
        summary: 'Mark a notification as read',
        description: 'Marks a single notification as read. Idempotent - calling it again on an already-read notification is a no-op.',
        tags: ['Notifications'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'ntf_1' } }],
        responses: { '200': { description: 'The updated notification.', content: { 'application/json': { example: { id: 'ntf_1', read: true } } } } },
      },
    },
    '/echo/notifications/{id}': {
      delete: {
        operationId: 'dismissNotification',
        summary: 'Dismiss a notification',
        description: 'Permanently removes a notification from the user’s list.',
        tags: ['Notifications'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'ntf_1' } }],
        responses: { '204': { description: 'Notification dismissed - no body.' } },
      },
    },
  },
};
