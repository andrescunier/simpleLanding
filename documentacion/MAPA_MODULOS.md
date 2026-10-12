# Mapa de módulos: contrato, código y capacidades declaradas

Estado: inventario editorial contrastado, no certificación operativa.
Última revisión: 2026-10-06.

## Fuentes y criterio de evidencia

- Catálogo vigente: [../src/businessModules.js](../src/businessModules.js), **36 módulos**, con los IDs anteriores conservados. El módulo `commercial` se agregó el 2026-10-06. Sus pasos son recorridos explicativos, no prueba de ejecución automática.
- Montaje local: [routers de la aplicación](../../fastapi/app/main.py#L244). Los repos son independientes según [../../cumar.manifest.json](../../cumar.manifest.json). Desde la raíz de landing el backend es `../fastapi`; desde este documento los enlaces correctos empiezan por `../../fastapi/`.
- Contrato público: [OpenAPI](https://api.cumar.com.ar/openapi.json), consultado mediante **un GET del esquema**, sin autenticación ni acceso a datos de negocio. El recuento del 2026-09-19 fue **351 operaciones GET/POST/PUT/PATCH/DELETE** (352 con el OPTIONS de versión frontend). Ese número no se volvió a contar. Las **36 combinaciones método/ruta del catálogo** describen el código local; `commercial` está en producción y no formaba parte del recuento de septiembre.
- Capacidades de chat: [../../agents/capabilities.json](../../agents/capabilities.json). Se documentan **declaraciones**, no su ejecución, despliegue, autorización efectiva ni disponibilidad por cuenta. `owner`, `also`, `risk` y `exec` no se verificaron mediante conversaciones reales. Una descripción de puesto no equivale a una capacidad habilitada.
- Código de negocio: routers enlazados en cada módulo; lectura adicional de persistencia en RMA, campañas, compras, créditos, préstamos y suscripciones. El contrato publicado y el árbol local son evidencias distintas; esta revisión no certifica que correspondan al mismo commit desplegado.

**Durante el inventario no se ejecutaron builds, tests de frontend/backend, llamadas de negocio, workflows ni deploys.** La posterior validación y publicación del frontend se documentan en [RELEASE_MODULOS_2026-09-19.md](RELEASE_MODULOS_2026-09-19.md). No se afirma que los módulos backend estén listos para producción, que todas las reglas estén probadas o que los recorridos sean completamente automáticos. Este mapa sustituye las conclusiones del informe anterior sobre estas materias; aquel no es una fuente de evidencia.

### Convenciones

- `A` significa `/api/accounts/{account_id}`. Por ejemplo, `GET A/products` es `GET /api/accounts/{account_id}/products`.
- `GET/POST` enumera dos métodos sobre la misma ruta; no implica otros métodos. Las rutas con `/api/` o `/internal/` ya están completas y no llevan `A`.
- **Chat declarado** enumera IDs del catálogo de capacidades. `read`, `low` y `high` son su clasificación declarada, no resultados de una prueba de seguridad. Según el propio catálogo, `low` pide confirmación simple y `high` código CONFIRMAR; no se comprobó aquí la aplicación de esos controles.
- **Sin capacidad específica declarada** no significa API ausente. Tampoco una capacidad relacionada cubre todos los endpoints de un módulo. El campo `capability` de la landing es un ejemplo, no una matriz de permisos.
- Las rutas describen el contrato publicado; los requisitos de payload, roles, estados, filtros y errores se consultan en OpenAPI y código. No se autoriza a recorrerlas con datos reales para validar esta documentación.

## Los 36 módulos

### 01. catalog — Catálogo y precios

- **Fuente primaria:** [router de productos](../../fastapi/app/api/products.py#L1); aliases comerciales en [logística](../../fastapi/app/api/logistics.py#L1).
- **Métodos/rutas:** `GET/POST A/products`; `GET/PATCH/DELETE A/products/{product_id}`; `GET A/products/public`; `GET/PUT A/products/public-fields-config`; `POST A/products/upload-image`; `PATCH A/products/{product_id}/stock`; `GET A/products/low-stock`. Aliases: `GET/POST /api/product-aliases`, `DELETE /api/product-aliases/{alias_id}`.
- **Recorrido:** buscar artículo → revisar ficha/precio → comprobar condiciones → preparar oferta. Catálogo común para productos físicos, servicios, alquileres y digitales; los campos públicos dependen de la cuenta.
- **Chat declarado:** `product_list`, `product_search`, `product_detail`, `stock_product` (read); `create_product`, `update_product` (low). El ejemplo de landing es `product_detail`.
- **Límite:** una ficha o metadata de precios no acredita reglas universales de pricing ni sincronización automática con marketplaces.

### 02. sales — Ventas y pedidos

- **Fuente primaria:** [router de ventas](../../fastapi/app/api/sales_orders.py#L1).
- **Métodos/rutas:** `GET/POST A/sales-orders`; `GET/PATCH/DELETE A/sales-orders/{order_id}`; `POST A/sales-orders/{order_id}/items`; `PATCH A/sales-orders/{order_id}/notes`; `POST A/sales-orders/validate-stock`; `POST A/sales-orders/{order_id}/submit`; `POST A/sales-orders/{order_id}/confirm`; `POST A/sales-orders/{order_id}/confirm-payment`; `POST A/sales-orders/{order_id}/ship`; `POST A/sales-orders/{order_id}/deliver`; `POST A/sales-orders/{order_id}/complete`; `POST A/sales-orders/{order_id}/cancel`; `POST A/sales-orders/{order_id}/cancel-v2`; `POST A/sales-orders/{order_id}/transition`; `GET A/sales-orders/{order_id}/status-history`; `GET A/sales-orders/{order_id}/valid-transitions`.
- **Recorrido:** crear borrador → validar stock → enviar/confirmar según estado → seguir entrega y cobro. Facturación, RMA y prestación de servicios se detallan en sus módulos; comparten este router.
- **Chat declarado:** `orders_summary`, `order_detail`, `orders_search` (read); `create_sales_order`, `order_submit`, `order_confirm` (low); `order_cancel` (high). `create_sales_order` no equivale a ejecutar todas las transiciones.
- **Límite:** reserva, descuento de stock y transiciones dependen de reglas, ítems y estado. No se verificó un circuito venta-a-cobro de extremo a extremo.

### commercial — Precios por objetivo, descuentos y contratos

- **Fuente primaria:** [términos comerciales](../../fastapi/app/api/commercial.py#L1). La aplicación al pedido está en [ventas](../../fastapi/app/api/sales_orders.py#L1) y el costo acordado de compra en [compras](../../fastapi/app/api/purchase_orders.py#L1).
- **Métodos/rutas:** `GET/POST A/price-objectives`; `PATCH A/price-objectives/{objective_id}`; `GET A/price-objectives/quote`; `GET/POST A/discount-codes`; `PATCH A/discount-codes/{code_id}`; `GET/PUT A/sale-contracts/settings`; `GET A/sale-contracts`.
- **Recorrido:** acordar precio con cliente o proveedor → cotizar → aplicar un código con vencimiento y tope de usos → al confirmar, guardar el contrato y su huella SHA-256. El descuento se aplica después del precio acordado y baja la base imponible y el IVA en la misma proporción. Un precio tipeado distinto de la lista y del acuerdo se conserva.
- **Chat declarado:** `quote_partner_price`, `list_price_objectives`, `create_price_objective`, `list_discount_codes`, `create_discount_code`, `set_sale_contract_settings`, `get_sale_contract`. `get_sale_contract` no devuelve el CUIT.
- **Límite:** la huella queda en la cuenta (`anchor_status` local). No hay una red pública conectada. El comprobante fiscal sigue siendo la factura. El token, si la cuenta lo activa, es un identificador interno del crédito (`CR-` más un prefijo de la huella), no una moneda. Cancelar el pedido libera el uso del código.

### 03. crm — Clientes y CRM operativo

- **Fuentes primarias:** [socios comerciales](../../fastapi/app/api/business_partners.py#L1), [usuarios vinculados al socio](../../fastapi/app/api/partner_users.py#L1).
- **Métodos/rutas:** `GET/POST A/business-partners`; `GET/PATCH/DELETE A/business-partners/{partner_id}`; `GET/POST A/business-partners/{partner_id}/users`; `PATCH/DELETE A/business-partners/{partner_id}/users/{link_id}`.
- **Recorrido:** identificar contacto → revisar cliente/proveedor → consultar operaciones → preparar seguimiento.
- **Chat declarado:** `customers`, `customer_detail` (read), `create_customer` (low; admite cliente/proveedor). El ejemplo de landing es `customer_detail`.
- **Límite:** maestro comercial y vínculos no acreditan CRM de campañas, scoring ni sincronización con CRM externo.

### 04. storefront — Ecommerce y experiencia de compra

- **Fuentes primarias:** [carrito](../../fastapi/app/api/customer_carts.py#L1), [favoritos](../../fastapi/app/api/customer_favorites.py#L1), [reseñas](../../fastapi/app/api/product_reviews.py#L1), [configuración ecommerce](../../fastapi/app/api/ecommerce_config.py#L1), [registro público](../../fastapi/app/api/simple_registration.py#L1), [estado de pedido](../../fastapi/app/api/sales_orders.py#L1).
- **Métodos/rutas:** `GET/PUT/DELETE A/customers/{business_partner_id}/cart`; `GET/POST A/customers/{business_partner_id}/favorites`; `DELETE A/customers/{business_partner_id}/favorites/{product_id}`; `GET/POST A/products/{product_id}/reviews`; `GET A/products/{product_id}/reviews/summary`; `GET/PUT A/ecommerce-config`; `GET A/sales-orders/{order_id}/storefront-status`. Alta comercial: `POST /api/simple/register-customer`, `POST /api/simple/register-supplier`, `POST /api/simple/quick-register`; auxiliares: `GET /api/simple/check-email/{email}`, `GET /api/simple/registration-stats`.
- **Recorrido:** explorar catálogo → guardar carrito/favoritos → crear pedido → consultar estado. El carrito es persistente; el pedido pertenece a `sales`.
- **Chat declarado:** `store_config` (read) consulta configuración, no maneja por sí solo carrito, checkout ni reseñas.
- **Límite:** catálogo, publicación, medios de pago y permisos requieren habilitación por tienda. Registro de cliente/proveedor no es KYC. Auth y health son soporte, no módulos adicionales.

### 05. conversations — Conversaciones y atención

- **Fuente primaria:** [conversaciones](../../fastapi/app/api/conversations.py#L1).
- **Métodos/rutas:** `POST A/conversations/from-order/{order_id}`; `GET A/conversations`; `GET A/conversations/{conversation_id}`; `GET/POST A/conversations/{conversation_id}/messages`; `POST A/conversations/{conversation_id}/close`; `POST A/conversations/{conversation_id}/moderate`.
- **Recorrido:** abrir conversación desde pedido → consultar mensajes → responder → cerrar/moderar.
- **Chat declarado:** sin capacidad específica de estas rutas en el catálogo. El proxy del elenco no demuestra conexión con estas conversaciones.
- **Límite:** mensajería de pedidos no garantiza WhatsApp, email o Instagram conectados ni atención autónoma omnicanal.

### 06. rma — Postventa y devoluciones

- **Fuente primaria:** [alta RMA persistente](../../fastapi/app/api/sales_orders.py#L508), [procesamiento de devoluciones](../../fastapi/app/api/sales_orders.py#L2204).
- **Métodos/rutas:** `POST A/sales-orders/rma-standalone`; `GET A/sales-orders/rma-queue`; `GET A/sales-orders/{order_id}/return-items`; `POST A/sales-orders/{order_id}/return`; historial/transiciones en `sales`.
- **Recorrido:** registrar caso con artículos → revisar cola → procesar devolución → consultar decisión/estado. El alta crea una orden `return_request` y persiste con `db.commit()`. La devolución procesa ítems, puede reponer vendibles y crear nota de crédito según rol/resultado; también persiste. **No es un stub ni solo consulta.**
- **Chat declarado:** sin capacidad RMA específica. La API de escritura existe independientemente de esa ausencia.
- **Límite:** el alta sin compra requiere cliente vinculado y aplica reglas del socio; el tratamiento depende de condición, permisos y estado. No garantiza reintegro bancario, aceptación automática de garantía ni autorización fiscal de la nota de crédito.

### 07. inventory — Stock e inventario

- **Fuentes primarias:** [inventario](../../fastapi/app/api/inventory.py#L1), [ajuste de producto](../../fastapi/app/api/products.py#L1).
- **Métodos/rutas:** `GET A/inventory/summary`; `GET A/inventory/low-stock`; `GET/POST A/inventory/movements`; `POST A/inventory/move-to-loss`; `PATCH A/products/{product_id}/stock`.
- **Recorrido:** consultar existencias → detectar faltante → revisar ajuste/merma → registrar movimiento.
- **Chat declarado:** `stock_product`, `stock_overview`, `stock_movements`, `inventory_summary` (read); `adjust_stock` (low); `stock_loss` (high).
- **Límite:** una escritura modifica stock y requiere validar cuenta, cantidades y permisos. No implica reposición autónoma ni exactitud respecto de un conteo físico no registrado.

### 08. warehouses — Depósitos y transferencias

- **Fuentes primarias:** [logística](../../fastapi/app/api/logistics.py#L1), [transferencias](../../fastapi/app/api/inventory.py#L1).
- **Métodos/rutas:** `GET/POST /api/warehouses`; `GET/PATCH /api/warehouses/{warehouse_id}`; `GET/POST /api/inventory-levels`; `PATCH /api/inventory-levels/{inventory_id}`; `GET/POST A/inventory/transfers`; `POST A/inventory/transfers/{transfer_id}/dispatch`; `POST A/inventory/transfers/{transfer_id}/complete`; `POST A/inventory/transfers/{transfer_id}/cancel`.
- **Recorrido:** elegir origen/destino → crear transferencia → despachar → confirmar recepción. Las rutas de logística no tienen el mismo prefijo que inventario: no añadirles `A`.
- **Chat declarado:** `warehouses`, `stock_transfers_list` (read); `stock_transfer` (high).
- **Límite:** no se acredita WMS avanzado, picking/packing, optimización de ubicaciones ni traslado físico automático.

### 09. purchases — Compras y abastecimiento

- **Fuente primaria:** [creación, confirmación y recepción](../../fastapi/app/api/purchase_orders.py#L84), [factura recibida](../../fastapi/app/api/purchase_orders.py#L541).
- **Métodos/rutas:** `GET/POST A/purchase-orders`; `GET/PATCH/DELETE A/purchase-orders/{order_id}`; `POST A/purchase-orders/{order_id}/confirm`; `POST A/purchase-orders/{order_id}/receive`; `POST A/purchase-orders/{order_id}/invoice`; `POST A/purchase-orders/{order_id}/cancel`.
- **Recorrido:** crear orden → confirmar → recibir parcial/completa → registrar factura del proveedor. El código persiste alta y confirmación; recepción actualiza cantidades, stock/movimientos cuando corresponde y estado; `/invoice` registra un comprobante recibido. **Hay escritura real del flujo en la API.**
- **Chat declarado:** `purchase_orders` (read, `search_purchase_orders`). **Consulta de compras por agente; escritura por API.** No se declara una capacidad específica de crear/confirmar/recibir/facturar compras por chat.
- **Límite:** no se deduce que el agente ejecute abastecimiento autónomo, negocie con proveedores o autorice pagos; aplican restricciones de estado, proveedor, producto y depósito.

### 10. suppliers — Proveedores y cuentas a pagar

- **Fuentes primarias:** [cuentas de proveedor](../../fastapi/app/api/supplier_accounts.py#L1), [maestro comercial](../../fastapi/app/api/business_partners.py#L1).
- **Métodos/rutas:** `GET/POST A/supplier-accounts`; `GET/PATCH A/supplier-accounts/{supplier_account_id}`; `GET/POST A/supplier-accounts/{supplier_account_id}/movements`; `GET A/supplier-accounts/{supplier_account_id}/balance`.
- **Recorrido:** consultar proveedor → revisar movimientos → ver saldo → organizar pago.
- **Chat declarado:** sin capacidad específica de cuentas a pagar; `customer_detail` y `create_customer` cubren datos del socio proveedor, no toda su cuenta corriente.
- **Límite:** consultar o registrar deuda no ejecuta una transferencia bancaria.

### 11. deliveries — Envíos y entregas

- **Fuentes primarias:** [entregas](../../fastapi/app/api/deliveries.py#L1), [asignación logística](../../fastapi/app/api/logistics.py#L1), [despacho de pedido](../../fastapi/app/api/sales_orders.py#L1).
- **Métodos/rutas:** `GET/POST A/deliveries`; `GET/PATCH/DELETE A/deliveries/{delivery_id}`; `POST A/deliveries/{delivery_id}/complete`; `POST A/deliveries/{delivery_id}/ship`; `POST A/deliveries/{delivery_id}/deliver`; `POST A/deliveries/{delivery_id}/cancel`; `PATCH /api/deliveries/{delivery_id}/carrier`.
- **Recorrido:** preparar entrega → asignar transportista → registrar despacho/tracking → confirmar entrega.
- **Chat declarado:** `deliveries` (read); `order_ship`, `order_deliver` (low) actúan sobre pedidos, no acreditan todas las escrituras del router de entregas.
- **Límite:** una referencia de tracking no prueba seguimiento en tiempo real, generación de etiquetas ni optimización de rutas.

### 12. invoices — Facturación

- **Fuentes primarias:** [comprobantes](../../fastapi/app/api/invoices.py#L1), [factura desde venta](../../fastapi/app/api/sales_orders.py#L1), [factura de compra](../../fastapi/app/api/purchase_orders.py#L541).
- **Métodos/rutas:** `GET/POST A/invoices`; `GET/PATCH/DELETE A/invoices/{invoice_id}`; `POST A/invoices/{invoice_id}/items`; `POST A/invoices/{invoice_id}/send`; `POST A/invoices/{invoice_id}/void`; `POST A/sales-orders/{order_id}/invoice`; factura recibida en `purchases`.
- **Recorrido:** revisar pedido → crear comprobante → revisar importes → registrar estado. **La ruta de ejemplo del catálogo se define en el router de ventas**, aunque su campo `source` señale comprobantes; ambos se documentan aquí.
- **Chat declarado:** `invoices` (read); `invoice_from_order`, `invoice_send` (low); `invoice_void` (high).
- **Límite:** `send` marca estado; no acredita entrega de email. Crear un comprobante no acredita CAE ni certifica emisión/cumplimiento AFIP/ARCA; se valida proveedor, jurisdicción y configuración fiscal.

### 13. collections — Cobranzas y pagos

- **Fuente primaria:** [pagos e imputaciones](../../fastapi/app/api/payments.py#L1).
- **Métodos/rutas:** `GET/POST A/payments`; `GET/PATCH/DELETE A/payments/{payment_id}`; `GET/POST A/payments/{payment_id}/applications`; `DELETE A/payments/{payment_id}/applications/{application_id}`.
- **Recorrido:** revisar pendiente → verificar importe/moneda → registrar cobro → aplicar a comprobante.
- **Chat declarado:** `receivables`, `pending_payments`, `payments` (read); `register_payment` (low). El registro declarado no acredita todas las aplicaciones por chat.
- **Límite:** registrar un pago no demuestra liquidación de pasarela, débito bancario ni conciliación externa automática.

### 14. ledger — Cuenta corriente de clientes

- **Fuentes primarias:** [cuenta corriente](../../fastapi/app/api/customer_accounts.py#L1), [estado de cuenta del socio](../../fastapi/app/api/partners_statement.py#L1).
- **Métodos/rutas:** `GET/POST A/customer-accounts`; `GET A/customer-accounts/{ledger_id}`; `GET/POST A/customer-accounts/{ledger_id}/entries`; `GET A/partners/{partner_id}/statement`.
- **Recorrido:** elegir cliente → consultar cargos/créditos → identificar saldo/vencimientos → preparar seguimiento.
- **Chat declarado:** `receivables`, `customer_detail` (read). No se declara escritura específica de asientos de cuenta corriente.
- **Límite:** los saldos dependen de registros, imputaciones y moneda; no son una verificación externa de solvencia.

### 15. cash — Cajas

- **Fuente primaria:** [cajas operativas](../../fastapi/app/api/cash_registers.py#L1).
- **Métodos/rutas:** `GET/POST A/cash-registers`; `GET A/cash-registers/{register_id}`; `POST A/cash-registers/{register_id}/open`; `POST A/cash-registers/{register_id}/close`; `POST A/cash-registers/{register_id}/movements`.
- **Recorrido:** abrir caja → registrar movimientos → revisar saldo → cerrar.
- **Chat declarado:** `cash`, `cash_registers` (read). No se declara capacidad específica para abrir/cerrar cajas aunque la API tenga esas escrituras.
- **Límite:** el cierre registrado no sustituye arqueo físico ni acredita terminal POS, cajón o modo offline integrado.

### 16. banks — Bancos y conciliaciones

- **Fuentes primarias:** [cuentas bancarias](../../fastapi/app/api/bank_accounts.py#L1), [conciliaciones](../../fastapi/app/api/bank_reconciliations.py#L1), [bloqueo declarado de chat](../../agents/capabilities.json#L1).
- **Métodos/rutas:** `GET/POST A/bank-accounts`; `POST A/bank-accounts/{bank_id}/transactions`; `GET/POST A/bank-reconciliations`.
- **Recorrido:** elegir cuenta → revisar movimientos → comparar registros → registrar conciliación.
- **Chat declarado:** `bank_accounts` existe, pero su ejecución declarada es **`hub.bank_denied`**: no lista cuentas/CBU por chat y remite al dashboard. No es una capacidad bancaria habilitada; por eso el catálogo comercial tiene `capability: null`.
- **Límite:** no se afirma conexión bancaria automática ni ejecución de transferencias. La consulta agregada `treasury` no elimina este bloqueo de detalle bancario.

### 17. treasury — Tesorería y flujo de caja

- **Fuente primaria:** [tesorería](../../fastapi/app/api/treasury.py#L1).
- **Métodos/rutas:** `GET A/treasury/summary`; `GET A/treasury/summary-by-currency`; `GET A/treasury/cash-flow`; `GET A/treasury/pending-payments`; `POST A/treasury/bootstrap`.
- **Recorrido:** definir período/moneda → consultar disponibilidades → revisar flujo y pendientes → priorizar decisiones. `bootstrap` es una escritura de inicialización, no una consulta.
- **Chat declarado:** `treasury`, `cash`, `pending_payments` (read).
- **Límite:** agregación sobre datos registrados, no garantía de liquidez futura ni autorización para operar una cuenta bancaria.

### 18. expenses — Gastos y movimientos

- **Fuente primaria:** [transacciones](../../fastapi/app/api/transactions.py#L1).
- **Métodos/rutas:** `GET/POST A/transactions`.
- **Recorrido:** identificar ingreso/egreso → clasificar concepto → revisar importe/moneda → registrar.
- **Chat declarado:** `transactions` (read), `register_expense` (low, llamada API declarada).
- **Límite:** el asiento de un gasto no autoriza ni ejecuta un pago externo.

### 19. credit — Créditos y cuotas

- **Fuente primaria:** [créditos y cuotas](../../fastapi/app/api/credits.py#L1).
- **Métodos/rutas:** `GET/POST A/credits`; `GET/PATCH A/credits/{credit_id}`; `POST A/credits/{credit_id}/approve`; `POST A/credits/{credit_id}/activate`; `POST A/credits/{credit_id}/cancel`; `GET A/credits/{credit_id}/installments`; `GET/POST A/credits/{credit_id}/installments/{installment_id}/payments`; `GET A/credits/collectible-installments`.
- **Recorrido:** registrar crédito → revisar/aprobar → activar y consultar cuotas → registrar cobros. El código contiene escrituras y commits; no es un mero frente ilustrativo.
- **Chat declarado:** sin capacidad específica de créditos. Esto **no niega la API real**.
- **Límite:** aprobación de estado no acredita scoring verificado, KYC/AML, decisión crediticia autónoma ni cumplimiento financiero de una jurisdicción.

### 20. loans — Préstamos

- **Fuente primaria:** [préstamos y pagos](../../fastapi/app/api/loans.py#L1).
- **Métodos/rutas:** `GET/POST A/loans`; `GET/PATCH A/loans/{loan_id}`; `GET/POST A/loans/{loan_id}/payments`.
- **Recorrido:** registrar préstamo y condiciones → revisar ficha → registrar pago → consultar historial. Altas, cambios y pagos tienen persistencia en el código.
- **Chat declarado:** sin capacidad específica de préstamos; API de negocio presente.
- **Límite:** no se infiere desembolso bancario, scoring, verificación de identidad ni licencias regulatorias a partir de estas rutas.

### 21. subscriptions — Suscripciones y recurrencia

- **Fuente primaria:** [suscripciones y corridas](../../fastapi/app/api/subscriptions.py#L1).
- **Métodos/rutas:** `GET/POST A/subscriptions/plans`; `GET/POST A/subscriptions`; `POST A/subscriptions/billing-runs`.
- **Recorrido:** crear plan → asociar cliente → revisar vencimiento → solicitar corrida. La implementación crea comprobantes, actualiza períodos y persiste la corrida; contempla `run_key` para evitar repetir una corrida existente.
- **Chat declarado:** sin capacidad específica; **la facturación recurrente sí tiene API de escritura**.
- **Límite:** la existencia de la corrida no prueba que haya un scheduler habilitado, débito automático, cobro exitoso o emisión fiscal autorizada.

### 22. fiscal — Configuración fiscal y monedas

- **Fuentes primarias:** [perfil y numeración](../../fastapi/app/api/fiscal.py#L1), [tipos de cambio](../../fastapi/app/api/exchange_rates.py#L1).
- **Métodos/rutas:** `GET/PUT A/fiscal/profile`; `GET/POST A/fiscal/sequences`; `POST A/fiscal/sequences/{sequence_id}/next`; `GET/POST A/exchange-rates`; `GET A/exchange-rates/latest`.
- **Recorrido:** revisar perfil → definir moneda/tasa → registrar tipo de cambio → controlar numeración. Consumir `/next` modifica el numerador, no es una lectura.
- **Chat declarado:** sin capacidad específica de perfil fiscal o tasas. Los roles fiscales del elenco no prueban una integración tributaria habilitada.
- **Límite:** **perfil, numeradores y multi-moneda no certifican AFIP/ARCA, cumplimiento automático ni adecuación legal internacional**. No se verificaron KYC/AML ni scoring; requieren alcance y servicios específicos.

### 23. hotel — Hotelería y reservas

- **Fuente primaria:** [router hotelero y router de reservas del cliente](../../fastapi/app/api/hotel.py#L1), ambos montados en [main](../../fastapi/app/main.py#L300).
- **Métodos/rutas:** `GET A/hotel/properties`; `GET A/hotel/properties/{property_id}`; `GET A/hotel/room-types`; `GET A/hotel/room-types/{room_type_id}`; `GET A/hotel/room-types/{room_type_id}/availability`; `POST A/hotel/availability/search`; `POST A/hotel/reservations/validate-availability`; `POST A/hotel/reservations`; `GET A/hotel/reservations/{reservation_id}`; `POST A/hotel/reservations/{reservation_id}/cancel`; `GET A/customers/{business_partner_id}/reservations`.
- **Recorrido:** elegir fechas → buscar disponibilidad → validar condiciones → registrar reserva.
- **Chat declarado:** sin capacidad específica de este router. `bookings`, `availability` y `create_booking` apuntan a herramientas de **alquileres**, no acreditan todas las funciones hoteleras.
- **Límite:** no se deduce channel manager, OTA activa, tarifas dinámicas ni confirmación de cobro. No atribuir CRUD de propiedades/habitaciones a un contrato que aquí expone consultas.

### 24. rentals — Alquileres

- **Fuente primaria:** [alquileres](../../fastapi/app/api/rentals.py#L1).
- **Métodos/rutas:** `POST A/rentals/availability`; `GET/POST A/rentals/bookings`; `GET/PATCH A/rentals/bookings/{booking_id}`; `POST A/rentals/bookings/{booking_id}/confirm`; `POST A/rentals/bookings/{booking_id}/check-in`; `POST A/rentals/bookings/{booking_id}/complete`; `POST A/rentals/bookings/{booking_id}/cancel`; `POST A/rentals/bookings/{booking_id}/no-show`.
- **Recorrido:** consultar período → reservar unidad/cantidad → registrar ingreso → completar alquiler.
- **Chat declarado:** `bookings`, `availability` (read), `create_booking` (high). No se declaran aquí todas las transiciones por chat.
- **Límite:** depende de unidades y reglas cargadas; no garantiza entrega física, acceso al alojamiento ni cobro.

### 25. marketplace — Servicios y marketplace

- **Fuentes primarias:** [flujo de servicios en ventas](../../fastapi/app/api/sales_orders.py#L1), [alta de proveedores](../../fastapi/app/api/simple_registration.py#L1), [socios](../../fastapi/app/api/business_partners.py#L1).
- **Métodos/rutas:** `POST A/sales-orders/{order_id}/supplier-respond`; `POST A/sales-orders/{order_id}/quality-ok`; alta/pedido en `storefront` y `sales`, conversación en `conversations`.
- **Recorrido:** solicitar servicio → recibir respuesta del proveedor → seguir prestación → registrar conformidad.
- **Chat declarado:** sin capacidad específica de respuesta de proveedor/conformidad. Capacidades de pedidos relacionadas no acreditan matching.
- **Límite:** no se garantiza calidad del prestador, identidad verificada, asignación automática, escrow ni cumplimiento regulatorio de cada marketplace.

### 26. tasks — Tareas y recordatorios

- **Fuente primaria:** [tareas](../../fastapi/app/api/tasks.py#L1); recordatorios, declaración del [catálogo de chat](../../agents/capabilities.json#L1).
- **Métodos/rutas:** `GET/POST A/tasks`; `GET A/tasks/mine`; `GET/PATCH/DELETE A/tasks/{task_id}`; `POST A/tasks/{task_id}/comments`; `POST A/tasks/{task_id}/attachments`; `PUT A/tasks/{task_id}/recurrence`.
- **Recorrido:** crear tarea → asignar responsable → actualizar avance → cerrar/repetir.
- **Chat declarado:** `tasks` (read); `task_add`, `task_done`, `task_progress`, `task_assign` (low); `reminder` figura con `risk: read` y `exec: hub.schedule`. Se conserva esa clasificación declarada sin reinterpretarla como garantía de no efectos.
- **Límite:** la recurrencia no prueba entrega efectiva de notificaciones externas; no implica suite de proyectos avanzada o gestión de RRHH.

### 27. training — Capacitaciones

- **Fuente primaria:** [capacitaciones](../../fastapi/app/api/capacitaciones.py#L1).
- **Métodos/rutas:** `GET A/capacitaciones/providers`; `GET/POST A/capacitaciones`; `GET/PATCH A/capacitaciones/{capacitacion_id}`.
- **Recorrido:** crear actividad → seleccionar proveedores/destinatarios → revisar contenido → actualizar estado.
- **Chat declarado:** sin capacidad específica; las capacidades de tareas no acreditan todo este dominio.
- **Límite:** no es evidencia de nómina, sueldos, reclutamiento, certificación académica ni LMS completo. `positions` no pertenece a RRHH.

### 28. campaigns — Campañas y promociones

- **Fuente primaria:** [registro y giro persistentes](../../fastapi/app/api/campaign_participants.py#L1).
- **Métodos/rutas:** `POST A/campaign-participants`; `GET A/campaign-participants/{public_code}`; `POST A/campaign-participants/{public_code}/spin`.
- **Recorrido:** registrar participante → devolver código → comprobar giros disponibles → elegir y guardar premio. El registro crea participante y entidades vinculadas; `spin` actualiza `spins_used` y `last_prize`; **ambos hacen commit**. No es solo listado o captura visual.
- **Chat declarado:** sin capacidad específica en el catálogo revisado. El comentario «alta por agente» del router no demuestra una capacidad de chat registrada.
- **Límite:** requiere premios, pesos, condiciones y límites configurados. No acredita entrega del premio, notificación efectiva, automatización publicitaria universal ni revisión legal del sorteo.

### 29. publishing — Contenido y publicaciones

- **Fuente primaria:** [adaptador HTTP de Buffer](../../fastapi/app/api/buffer.py#L1), incluido por [integraciones](../../fastapi/app/api/integrations.py#L1).
- **Métodos/rutas:** `POST A/integrations/{integration_id}/buffer/test-connection`; `GET A/integrations/{integration_id}/buffer/account`; `GET A/integrations/{integration_id}/buffer/channels`; `GET/POST A/integrations/{integration_id}/buffer/posts`.
- **Recorrido:** elegir canal → preparar contenido → revisar publicación → enviar solicitud a Buffer. El código resuelve credenciales y usa `BufferGraphQLClient`, incluido `create_post`; **no es un buffer genérico de eventos ni un stub de staging**.
- **Chat declarado:** sin capacidad específica de publicación Buffer en este catálogo. `drive_send` envía archivos y no equivale a publicar en redes.
- **Límite:** requiere credenciales, roles, canales y plan de Buffer; no se probó conexión ni publicación real. No se infiere generación o publicación autónoma de contenido.

### 30. documents — Documentos y conocimiento

- **Fuente primaria:** [Drive de tenant](../../fastapi/app/api/tenant_drive.py#L1), [capacidades de documentos](../../agents/capabilities.json#L1).
- **Métodos/rutas:** `GET A/drive/tenant`; `POST A/drive/business-profile`; `POST A/drive/docs`.
- **Recorrido:** recibir consulta → localizar archivo/evidencia → revisar contenido → preparar respuesta/documento.
- **Chat declarado:** `drive_search`, `drive_send`, `media_interpret` (read según catálogo, ejecutores hub distintos). Buscar, enviar e interpretar son declaraciones separadas; no confundir sus efectos.
- **Límite:** la búsqueda por chat no es una ruta REST `/drive/search` de este router. Drive, interpretación y envío requieren sus servicios y permisos; no se comprobó corpus, entrega ni calidad de extracción.

### 31. analytics — Reportes y análisis de datos

- **Fuentes primarias:** [dashboard](../../fastapi/app/api/dashboard.py#L1), [reportes](../../fastapi/app/api/reports.py#L1), [resultado operativo](../../fastapi/app/api/operating.py#L1), [asientos](../../fastapi/app/api/journals.py#L1), [posiciones](../../fastapi/app/api/positions.py#L1), [snapshots](../../fastapi/app/api/snapshots.py#L1).
- **Métodos/rutas:** `GET A/dashboard/summary`; `GET A/reports/sales-detail`; `GET A/reports/kpis`; `GET A/reports/daily-sales`; `GET A/reports/bi/{dataset}`; `GET A/reports/meta`; `POST A/reports/refresh`; `GET A/reports/metrics/snapshots`; `POST A/reports/metrics/recalculate`; `GET A/operating/period-result`; `POST A/operating/period-result/rebuild`; `GET A/operating/scope`; `GET A/journals`; `GET A/journals/{journal_id}`; `GET A/positions/stock`; `GET A/positions/financial`; `POST A/positions/rebuild`; `GET A/snapshots/{snapshot_type}`; `GET A/snapshots/{snapshot_type}/latest`; `POST A/snapshots/{snapshot_type}/rebuild`.
- **Recorrido:** definir período/moneda → consultar fuente y vigencia → comparar indicadores → revisar decisión. **`positions` son cortes de stock y saldos financieros, no puestos, organigramas ni RRHH.** Los rebuild/refresh son escrituras de proyecciones, no evidencia de entrenamiento ML.
- **Chat declarado:** `summary`, `dashboard`, `period_result`, `counterparties`, `top_products` (read).
- **Límite:** actualidad y cobertura dependen de fuentes/proyecciones; no mezclar monedas sin conversión. Consultar asientos no acredita creación contable universal, balances auditados ni decisiones autónomas.

### 32. predictions — Predicciones registradas

- **Fuente primaria:** [consulta ML](../../fastapi/app/api/ml_predictions.py#L1).
- **Métodos/rutas:** `GET A/ml/predictions`; `GET A/ml/models`.
- **Recorrido:** seleccionar dominio → consultar resultado almacenado → revisar modelo/fecha → evaluar con el equipo. El código consulta `ml.predictions` y `ml.model_registry` del plano analítico; las predicciones aceptan dominios `stock` y `churn`.
- **Chat declarado:** sin capacidad específica. El nombre Brainiac o la existencia del campo `score` no prueban scoring crediticio.
- **Límite:** **consulta, no entrenamiento**. No se verificaron modelo activo, precisión, frescura, KYC ni aplicación automática de decisiones; sin configuración analítica el router puede responder 503.

### 33. imports — Importación de datos

- **Fuente primaria:** [importaciones](../../fastapi/app/api/imports.py#L1).
- **Métodos/rutas:** `GET A/imports/entities`; `POST A/imports/upload`; `POST A/imports/upload-base64`; `GET A/imports`; `GET A/imports/{job_id}`; `POST A/imports/{job_id}/confirm`; `POST A/imports/{job_id}/cancel`; `POST A/imports/received-invoice`.
- **Recorrido:** revisar entidades admitidas → cargar archivo → revisar trabajo/corregir origen → confirmar importación. La factura recibida también se relaciona con `purchases`/`invoices`.
- **Chat declarado:** sin capacidad específica de importación.
- **Límite:** confirmar tiene efectos; se validan formatos, entidades, permisos y datos antes de migrar. No se promete migración universal, extracción infalible ni sincronización incremental automática.

### 34. integrations — Integraciones, API y eventos

- **Fuentes primarias:** [integraciones y webhooks](../../fastapi/app/api/integrations.py#L1), [suscripciones a eventos](../../fastapi/app/api/event_subscriptions.py#L1). Buffer se desarrolla en `publishing`.
- **Métodos/rutas:** `GET/POST A/integrations`; `PATCH A/integrations/{integration_id}`; `POST A/integrations/{integration_id}/secrets/{secret_name}/revoke`; `GET A/integrations/{integration_id}/health`; `POST A/integrations/{integration_id}/sync`; `POST /api/webhooks/{provider}`; `GET A/events`; `GET A/brainiac/decisions`; `GET/POST A/event-subscriptions`; `PATCH/DELETE A/event-subscriptions/{subscription_id}`; `POST A/event-subscriptions/{subscription_id}/redeliver/{delivery_id}`.
- **Recorrido:** configurar conexión → recibir/consultar evento → revisar procesamiento → consultar resultado.
- **Chat declarado:** sin capacidad específica de administración de conectores/webhooks. Una pasarela MCP genérica o un prompt de agente no demuestra que estas acciones estén habilitadas desde chat.
- **Límite:** una ruta `/sync`, un health o decisiones almacenadas no garantizan conector activo, actualización de todos los canales ni workflow autónomo. Requiere validar proveedor, secretos, permisos y workers; el outbox interno es soporte técnico y queda fuera del catálogo comercial.

### 35. accounts — Cuentas, personas y permisos

- **Fuentes primarias:** [cuentas y membresías](../../fastapi/app/api/accounts.py#L1), [configuración](../../fastapi/app/api/account_settings.py#L1), [usuarios](../../fastapi/app/api/users.py#L1), [roles](../../fastapi/app/api/account_roles.py#L1), [permisos API](../../fastapi/app/api/api_permissions.py#L1), [personas](../../fastapi/app/api/people.py#L1), [documentos de persona](../../fastapi/app/api/person_documents.py#L1), [domicilios](../../fastapi/app/api/addresses.py#L1).
- **Métodos/rutas de cuentas:** `GET/POST /api/accounts`; `GET/PATCH/DELETE /api/accounts/{account_id}`; `GET A/children`; `GET A/tree`; `GET/POST A/memberships`; `PATCH/DELETE A/memberships/{membership_id}`.
- **Usuarios y acceso:** `GET/POST A/users`; `GET A/users/audit`; `GET/PATCH/DELETE A/users/{user_id}`; `GET/POST A/roles`; `GET/PATCH/DELETE A/roles/{role_id}`; `GET A/api-permissions`; `POST A/api-permissions/sync`; `PATCH A/api-permissions/{permission_id}`.
- **Maestros y settings:** `GET/POST A/people`; `GET/PATCH/DELETE A/people/{person_id}`; `GET/POST A/people/{person_id}/documents`; `PATCH/DELETE A/people/{person_id}/documents/{document_id}`; `GET/POST A/addresses`; `GET/PATCH/DELETE A/addresses/{address_id}`; `GET A/settings`; `GET/PUT A/settings/{namespace}`; `POST A/settings/messaging/test`.
- **Recorrido:** elegir cuenta → asignar acceso → configurar operación → revisar usuarios y maestros. El endpoint de prueba de mensajería se incluye solo en el inventario; **no fue invocado**.
- **Chat declarado:** `users` (read). No implica administración de todos los permisos por chat.
- **Límite:** personas/documentos son registros, no verificación de identidad ni RRHH. Multitenancy no implica acceso compartido entre empresas. Auth es soporte de acceso, no un módulo comercial adicional.

## Cobertura de routers y exclusiones

La unidad de control es cada módulo Python con `APIRouter` en el árbol local y su inclusión. Se encontraron **59 archivos con routers**, incluidos los routers secundarios de hotel y outbox en sus respectivos archivos. Esta tabla asigna cada uno a módulos o soporte; no convierte infraestructura en oferta comercial. Todos los routers de negocio tienen ficha arriba y fuente primaria enlazada.

| Router (identificador local) | Módulo(s) / clasificación |
|---|---|
| `accounts` | accounts |
| `account_roles` | accounts |
| `account_settings` | accounts |
| `addresses` | accounts; soporte a crm/deliveries |
| `api_permissions` | accounts; control de acceso, no producto separado |
| `auth` | Soporte transversal de accounts/storefront; fuera del catálogo comercial |
| `bank_accounts` | banks |
| `bank_reconciliations` | banks |
| `buffer` | publishing; integrado mediante integrations |
| `business_partners` | crm; compartido con suppliers/marketplace |
| `campaign_participants` | campaigns |
| `capacitaciones` | training |
| `cash_registers` | cash |
| `conversations` | conversations |
| `credits` | credit |
| `customer_accounts` | ledger |
| `customer_carts` | storefront |
| `customer_favorites` | storefront |
| `dashboard` | analytics |
| `deliveries` | deliveries |
| `ecommerce_config` | storefront; configuración usada por campaigns/hotel |
| `elenco` | Soporte transversal del elenco; no módulo de negocio adicional |
| `event_subscriptions` | integrations |
| `exchange_rates` | fiscal |
| `fiscal` | fiscal |
| `frontend_versions` | Infraestructura de versiones; fuera del catálogo comercial |
| `hotel` (`router` y `customer_router`) | hotel |
| `imports` | imports; factura recibida relacionada con purchases/invoices |
| `integrations` | integrations; incluye buffer → publishing |
| `internal_outbox` (`router` y `account_router`) | Infraestructura de eventos; fuera del catálogo comercial |
| `inventory` | inventory, warehouses |
| `invoices` | invoices |
| `journals` | analytics |
| `loans` | loans |
| `logistics` | warehouses; aliases → catalog; carrier → deliveries |
| `ml_predictions` | predictions |
| `operating` | analytics |
| `ops_agent` | Soporte técnico/operativo; fuera del catálogo comercial |
| `partners_statement` | ledger |
| `partner_users` | crm; vínculo con accounts |
| `payments` | collections |
| `people` | accounts |
| `person_documents` | accounts |
| `positions` | analytics; posiciones de stock/financieras, NO RRHH |
| `products` | catalog; stock relacionado con inventory |
| `product_reviews` | storefront |
| `purchase_orders` | purchases |
| `rentals` | rentals |
| `reports` | analytics |
| `sales_orders` | sales, rma, marketplace; factura → invoices; estado → storefront |
| `simple_registration` | storefront, marketplace; health es soporte |
| `snapshots` | analytics |
| `subscriptions` | subscriptions |
| `supplier_accounts` | suppliers |
| `tasks` | tasks |
| `tenant_drive` | documents |
| `transactions` | expenses |
| `treasury` | treasury |
| `users` | accounts |

### Fuentes de soporte (no módulos comerciales)

- [Auth](../../fastapi/app/api/auth.py#L1): `POST /api/auth/token`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/switch-account`, `GET /api/auth/me`, `GET /api/auth/my-accounts`.
- [Elenco](../../fastapi/app/api/elenco.py#L1): `GET /api/elenco/roster`, `POST /api/elenco/turn`, `GET /api/elenco/thread`, `GET/POST /api/elenco/lexicon`, `DELETE /api/elenco/lexicon/{entry_id}`. Es superficie de acceso al elenco; no acredita cada puesto ilustrado en landing.
- [Ops agent](../../fastapi/app/api/ops_agent.py#L1): estado, chat técnico, MFA, jobs y sesiones bajo `/api/ops-agent`. No se vende como una función financiera o comercial por contar sus endpoints.
- [Versiones frontend](../../fastapi/app/api/frontend_versions.py#L1): `GET/OPTIONS /api/public/frontend-version`, `POST /api/internal/frontend-version`.
- [Outbox interno](../../fastapi/app/api/internal_outbox.py#L1): `GET A/outbox-events`, `POST /internal/outbox/process`, `POST /internal/outbox/cleanup`, `GET /internal/outbox/metrics`. Mecanismo de entrega/operación, no un módulo comercial.
- [Sistema y montaje](../../fastapi/app/main.py#L1): versión, health/liveness/readiness, middleware, documentación y métricas son infraestructura; [health de registro](../../fastapi/app/api/simple_registration.py#L1) tampoco suma un módulo.

## Límites editoriales transversales

1. **Fiscal:** comprobantes, perfiles y numeración no certifican AFIP/ARCA ni cumplimiento automático por país. Se requiere validación tributaria y del proveedor fiscal correspondiente.
2. **Crédito e identidad:** hay APIs de créditos/préstamos/cuotas/pagos; no se verificó KYC/AML ni scoring crediticio. Un documento personal o un `score` de stock/churn no lo reemplazan.
3. **ML:** se consultan predicciones/modelos almacenados; no se demostró entrenamiento activo, precisión ni decisiones autónomas.
4. **Chat:** las capacidades aquí son solo declaradas. Bancos declara denegación de detalle por chat; compras declara consulta, aunque la API permite escritura. No trasladar permisos entre puestos, tenants o módulos por similitud de nombres.
5. **Escritura no es automatización completa:** RMA, campañas, compras, créditos, préstamos y suscripciones tienen rutas de escritura; no deben degradarse a «solo lectura» por carecer de chat, ni elevarse a circuitos autónomos por tener POST.
6. **Integraciones:** endpoint, catálogo de marcas, prompt o configuración no equivalen a conector operativo. Validar datos, permisos, credenciales, proveedor, canal y responsables antes de ofrecer un alcance.
7. **Identidad del elenco:** se conservan nombres, roles propuestos y escenarios de los 19 agentes de landing. El aviso de las fichas distingue propuesta/ilustración de capacidades habilitadas y remite a `/#modulos`; no modifica prompts ni declara ejecución real de los ejemplos.

## Mantenimiento y alcance de esta edición

- Edición limitada a este documento, [../src/locales.es.js](../src/locales.es.js), [../src/locales.en.js](../src/locales.en.js) y [../src/components/ActorPage.jsx](../src/components/ActorPage.jsx). El catálogo, tests, prompts y demás archivos no se editaron en esta tarea.
- En traducciones: corrección puntual de claims fiscales/KYC/scoring en fronts y plataforma; claves existentes preservadas. En fichas: un aviso bilingüe de escenarios ilustrativos/roles propuestos y habilitación según datos, permisos y conectores.
- Para una revisión futura, comparar de nuevo las rutas editoriales con OpenAPI y el montaje local; revisar capacidades como declaraciones, sin extrapolar desde resultados anteriores. La evidencia de operación real requiere una verificación separada y autorizada.