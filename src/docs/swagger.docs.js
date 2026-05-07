/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     Error:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Invalid request
 *     Address:
 *       type: object
 *       required: [street, number, postal, city, province]
 *       properties:
 *         street:
 *           type: string
 *           example: Gran Via
 *         number:
 *           type: string
 *           example: "10"
 *         postal:
 *           type: string
 *           example: "28013"
 *         city:
 *           type: string
 *           example: Madrid
 *         province:
 *           type: string
 *           example: Madrid
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6634f0dd4f2b5d5dd3f03a21
 *         email:
 *           type: string
 *           example: user@example.com
 *         role:
 *           type: string
 *           enum: [admin, guest]
 *         status:
 *           type: string
 *           enum: [pending, verified]
 *         company:
 *           type: string
 *           nullable: true
 *         name:
 *           type: string
 *           example: Javier
 *         lastName:
 *           type: string
 *           example: Suarez
 *         phone:
 *           type: string
 *           example: "612345678"
 *         nif:
 *           type: string
 *           example: 12345678A
 *         birthDate:
 *           type: string
 *           format: date-time
 *         address:
 *           $ref: '#/components/schemas/Address'
 *     Company:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         cif:
 *           type: string
 *           example: B12345678
 *         name:
 *           type: string
 *           example: Bildy Construction
 *         owner:
 *           type: string
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         isFreelance:
 *           type: boolean
 *         logo:
 *           type: string
 *           nullable: true
 *     Client:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           type: string
 *         company:
 *           type: string
 *         name:
 *           type: string
 *           example: Construcciones Garcia
 *         cif:
 *           type: string
 *           example: B12345678
 *         email:
 *           type: string
 *           example: client@example.com
 *         phone:
 *           type: string
 *           example: "612345678"
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         deleted:
 *           type: boolean
 *     Project:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           type: string
 *         company:
 *           type: string
 *         client:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/Client'
 *         name:
 *           type: string
 *           example: Office Renovation
 *         projectCode:
 *           type: string
 *           example: PRJ-001
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         email:
 *           type: string
 *           example: project@example.com
 *         notes:
 *           type: string
 *         active:
 *           type: boolean
 *         deleted:
 *           type: boolean
 *     DeliveryNote:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/User'
 *         company:
 *           type: string
 *         client:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/Client'
 *         project:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/Project'
 *         format:
 *           type: string
 *           enum: [material, hours]
 *         description:
 *           type: string
 *           example: Painting and installation work
 *         workDate:
 *           type: string
 *           format: date-time
 *         material:
 *           type: string
 *         quantity:
 *           type: number
 *         unit:
 *           type: string
 *         materials:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               material:
 *                 type: string
 *               quantity:
 *                 type: number
 *               unit:
 *                 type: string
 *         hours:
 *           type: number
 *         workers:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               hours:
 *                 type: number
 *         signed:
 *           type: boolean
 *         signedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         signatureData:
 *           type: string
 *         pdfPath:
 *           type: string
 *         deleted:
 *           type: boolean
 *     Pagination:
 *       type: object
 *       properties:
 *         totalItems:
 *           type: integer
 *           example: 42
 *         totalPages:
 *           type: integer
 *           example: 5
 *         currentPage:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 */

/**
 * @swagger
 * tags:
 *   - name: User
 *   - name: Client
 *   - name: Project
 *   - name: DeliveryNote
 */

/**
 * @swagger
 * /:
 *   get:
 *     summary: API health check
 *     tags: [User]
 *     responses:
 *       200:
 *         description: API is running
 */

/**
 * @swagger
 * /api/user/register:
 *   post:
 *     summary: Register a new user
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       201:
 *         description: User registered
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: User already exists
 */

/**
 * @swagger
 * /api/user/validation:
 *   put:
 *     summary: Validate user account with a six-digit code
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Account verified
 *       400:
 *         description: Invalid code
 *       401:
 *         description: Invalid token
 *       429:
 *         description: No attempts remaining
 */

/**
 * @swagger
 * /api/user/login:
 *   post:
 *     summary: Login and receive access and refresh tokens
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid credentials or unverified user
 */

/**
 * @swagger
 * /api/user/register:
 *   put:
 *     summary: Complete the authenticated user's profile
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, lastName, phone, nif, birthDate, address]
 *             properties:
 *               name:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               nif:
 *                 type: string
 *               birthDate:
 *                 type: string
 *                 format: date
 *               address:
 *                 $ref: '#/components/schemas/Address'
 *     responses:
 *       200:
 *         description: Profile completed
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/user/company:
 *   patch:
 *     summary: Create or assign a company to the authenticated user
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cif, name, address, isFreelance]
 *             properties:
 *               cif:
 *                 type: string
 *               name:
 *                 type: string
 *               address:
 *                 $ref: '#/components/schemas/Address'
 *               isFreelance:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Company assigned
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/user/logo:
 *   patch:
 *     summary: Upload the authenticated user's company logo
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Logo uploaded
 *       400:
 *         description: Missing or invalid file
 *       403:
 *         description: Only owner can upload logo
 */

/**
 * @swagger
 * /api/user:
 *   get:
 *     summary: Get the authenticated user
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user
 *       401:
 *         description: Invalid token
 *   delete:
 *     summary: Delete the authenticated user
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: soft
 *         schema:
 *           type: boolean
 *         description: Use true for soft delete
 *     responses:
 *       200:
 *         description: User deleted
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/user/refresh:
 *   post:
 *     summary: Refresh JWT tokens
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tokens refreshed
 *       401:
 *         description: Invalid refresh token
 */

/**
 * @swagger
 * /api/user/logout:
 *   post:
 *     summary: Logout the authenticated user
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/user/password:
 *   put:
 *     summary: Change the authenticated user's password
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password changed
 *       400:
 *         description: Current password is incorrect
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/user/invite:
 *   post:
 *     summary: Invite a guest user to the authenticated admin's company
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: User invited
 *       403:
 *         description: Admin role required
 *       409:
 *         description: User already exists
 */

/**
 * @swagger
 * /api/client:
 *   post:
 *     summary: Create a client
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, cif, email, address]
 *             properties:
 *               name:
 *                 type: string
 *               cif:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 $ref: '#/components/schemas/Address'
 *     responses:
 *       201:
 *         description: Client created
 *       400:
 *         description: Validation error or missing company
 *       401:
 *         description: Invalid token
 *       409:
 *         description: Client CIF already exists in company
 *   get:
 *     summary: List company clients
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           example: -createdAt
 *     responses:
 *       200:
 *         description: Client list
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/client/archived:
 *   get:
 *     summary: List archived company clients
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Archived clients
 *       401:
 *         description: Invalid token
 */

/**
 * @swagger
 * /api/client/{id}:
 *   get:
 *     summary: Get one client
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Client found
 *       400:
 *         description: Invalid client id
 *       404:
 *         description: Client not found
 *   put:
 *     summary: Update one client
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Client'
 *     responses:
 *       200:
 *         description: Client updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Client not found
 *       409:
 *         description: Client CIF already exists
 *   delete:
 *     summary: Delete or archive one client
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: soft
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Client deleted or archived
 *       404:
 *         description: Client not found
 */

/**
 * @swagger
 * /api/client/{id}/restore:
 *   patch:
 *     summary: Restore an archived client
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Client restored
 *       404:
 *         description: Client not found
 */

/**
 * @swagger
 * /api/project:
 *   post:
 *     summary: Create a project
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [client, name, projectCode, address, email]
 *             properties:
 *               client:
 *                 type: string
 *               name:
 *                 type: string
 *               projectCode:
 *                 type: string
 *               address:
 *                 $ref: '#/components/schemas/Address'
 *               email:
 *                 type: string
 *               notes:
 *                 type: string
 *               active:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Project created
 *       400:
 *         description: Validation error
 *       404:
 *         description: Client not found
 *       409:
 *         description: Project code already exists
 *   get:
 *     summary: List company projects
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: client
 *         schema:
 *           type: string
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           example: -createdAt
 *     responses:
 *       200:
 *         description: Project list
 */

/**
 * @swagger
 * /api/project/archived:
 *   get:
 *     summary: List archived company projects
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Archived projects
 */

/**
 * @swagger
 * /api/project/{id}:
 *   get:
 *     summary: Get one project
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project found
 *       404:
 *         description: Project not found
 *   put:
 *     summary: Update one project
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Project'
 *     responses:
 *       200:
 *         description: Project updated
 *       404:
 *         description: Project not found
 *       409:
 *         description: Project code already exists
 *   delete:
 *     summary: Delete or archive one project
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: soft
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Project deleted or archived
 *       404:
 *         description: Project not found
 */

/**
 * @swagger
 * /api/project/{id}/restore:
 *   patch:
 *     summary: Restore an archived project
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project restored
 *       404:
 *         description: Project not found
 */

/**
 * @swagger
 * /api/deliverynote:
 *   post:
 *     summary: Create a delivery note
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [project, format, description, workDate]
 *             properties:
 *               project:
 *                 type: string
 *               format:
 *                 type: string
 *                 enum: [material, hours]
 *               description:
 *                 type: string
 *               workDate:
 *                 type: string
 *                 format: date
 *               material:
 *                 type: string
 *               quantity:
 *                 type: number
 *               unit:
 *                 type: string
 *               hours:
 *                 type: number
 *               workers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     hours:
 *                       type: number
 *     responses:
 *       201:
 *         description: Delivery note created
 *       400:
 *         description: Validation error
 *       404:
 *         description: Project or client not found
 *   get:
 *     summary: List delivery notes
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: project
 *         schema:
 *           type: string
 *       - in: query
 *         name: client
 *         schema:
 *           type: string
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [material, hours]
 *       - in: query
 *         name: signed
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           example: -workDate
 *     responses:
 *       200:
 *         description: Delivery note list
 */

/**
 * @swagger
 * /api/deliverynote/{id}:
 *   get:
 *     summary: Get one delivery note with populated user, client, and project
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Delivery note found
 *       404:
 *         description: Delivery note not found
 *   delete:
 *     summary: Delete an unsigned delivery note
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: soft
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Delivery note deleted
 *       400:
 *         description: Signed delivery notes cannot be deleted
 *       404:
 *         description: Delivery note not found
 */

/**
 * @swagger
 * /api/deliverynote/pdf/{id}:
 *   get:
 *     summary: Download a delivery note PDF
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: PDF stream
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       403:
 *         description: User cannot download this PDF
 *       404:
 *         description: Delivery note not found
 */

/**
 * @swagger
 * /api/deliverynote/{id}/sign:
 *   patch:
 *     summary: Sign a delivery note and generate its PDF
 *     tags: [DeliveryNote]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [signatureData]
 *             properties:
 *               signatureData:
 *                 type: string
 *                 example: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB
 *     responses:
 *       200:
 *         description: Delivery note signed
 *       400:
 *         description: Already signed or invalid signature
 *       404:
 *         description: Delivery note not found
 */
