/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: Listar todos os eventos
 *     tags:
 *       - Eventos
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *         description: Número da página (padrão 1)
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *         description: Eventos por página (padrão 10)
 *     responses:
 *       200:
 *         description: Lista de eventos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 events:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *       500:
 *         description: Erro no servidor
 *
 *   post:
 *     summary: Criar novo evento (Admin)
 *     tags:
 *       - Eventos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Conferência PAWA 2026
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               image_url:
 *                 type: string
 *               isPaid:
 *                 type: boolean
 *               price:
 *                 type: number
 *             required:
 *               - title
 *               - description
 *               - date
 *     responses:
 *       201:
 *         description: Evento criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Event'
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Sem permissão (requer admin)
 *       500:
 *         description: Erro no servidor
 *
 * /api/events/{id}:
 *   get:
 *     summary: Obter detalhes de um evento
 *     tags:
 *       - Eventos
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalhes do evento
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Event'
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro no servidor
 *
 *   delete:
 *     summary: Eliminar evento (Admin)
 *     tags:
 *       - Eventos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Evento eliminado com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Sem permissão (requer admin)
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro no servidor
 */
