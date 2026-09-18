const CONTACT = {
  brand: 'Simple Intelligent Innovation',
  operator: 'CUMAR',
  site: 'https://simple.cumar.com.ar',
  api: 'https://api.cumar.com.ar',
  city: 'Buenos Aires, República Argentina',
  form: '/contacto',
  privacyEmail: 'privacidad@cumar.com.ar',
  legalEmail: 'legal@cumar.com.ar',
  whatsapp: '+54 9 11 7030-3709',
  updated: '12 de septiembre de 2026',
  updatedEn: '12 September 2026',
}

export const legal = {
  es: {
    privacy: {
      eyebrow: 'Legal',
      title: 'Política de privacidad',
      updated: `Vigente desde el ${CONTACT.updated}`,
      intro:
        'Esta política explica qué datos personales trata Simple, con qué fines, con quién se comparten y qué derechos tenés. Está redactada para el sitio simple.cumar.com.ar y para el uso de la plataforma, el staff digital, la API y los canales conectados (incluido WhatsApp). Buscamos el estándar de la Ley 25.326 (Argentina), las buenas prácticas de la AAIP y, cuando el tratamiento lo justifica, principios equivalentes al Reglamento (UE) 2016/679.',
      otherHref: '/terminos',
      otherLabel: 'Condiciones de uso',
      sections: [
        {
          id: 'responsable',
          title: '1. Quién es el responsable',
          paragraphs: [
            `${CONTACT.brand} (“Simple”, “nosotros”) es la marca con la que ${CONTACT.operator} opera este sitio y la plataforma desde ${CONTACT.city}.`,
            `Sitio: ${CONTACT.site}. API: ${CONTACT.api}. Contacto de privacidad: ${CONTACT.privacyEmail}. También podés escribir por el formulario de ${CONTACT.form} o por WhatsApp ${CONTACT.whatsapp}.`,
            'Los datos de facturación, CUIT y domicilio fiscal se indican en la propuesta comercial y en los comprobantes que emitamos. Si necesitás la identificación registral completa, pedila a legal@cumar.com.ar.',
          ],
        },
        {
          id: 'roles',
          title: '2. Dos roles distintos (visitante vs. cliente)',
          paragraphs: [
            'Hay que separar dos situaciones. No son lo mismo y no usamos un rol para tapar el otro.',
            'Visitantes y leads del sitio: Simple es responsable del tratamiento (formulario de reunión, idioma guardado en el navegador, logs técnicos).',
            'Clientes de la plataforma (cuentas / tenants): vos sos el responsable de los datos de tu operación (empleados, clientes finales, stock, conversaciones). Simple actúa como encargado / procesador: tratamos esos datos solo para prestarte el servicio, según tu instrucción y el contrato.',
            'Si un consumidor final te escribe por un canal que Simple atiende para tu cuenta, la relación de privacidad principal es con tu empresa. Nosotros te ayudamos a cumplir; no nos apropiamos de esa base.',
          ],
        },
        {
          id: 'datos',
          title: '3. Qué datos tratamos',
          paragraphs: [
            'Solo los necesarios para cada fin. Según cómo uses Simple, pueden incluir:',
          ],
          bullets: [
            'Identificación y contacto: nombre, email, empresa, teléfono o WhatsApp, cargo.',
            'Datos de cuenta: usuarios, roles, tenants, preferencias, registros de acceso.',
            'Datos operativos que vos conectás: ERP, tienda, planillas, reservas, cobranza, inventario, contabilidad.',
            'Comunicaciones: mensajes de WhatsApp, email u otros canales que habilites; metadatos de entrega.',
            'Contenido que cargás o que generan los agentes (borradores, reportes, alertas).',
            'Datos técnicos: IP, user-agent, fecha, URL, errores, identificadores de sesión estrictamente necesarios.',
            'Facturación y contrato: propuestas, órdenes, medios de pago tokenizados por el procesador (no guardamos el PAN completo).',
          ],
        },
        {
          id: 'fines',
          title: '4. Para qué y con qué base',
          paragraphs: [
            'No hay un “porque sí”. Cada tratamiento tiene fin y base:',
          ],
          bullets: [
            'Responder consultas y coordinar reuniones — consentimiento y/o medidas precontractuales.',
            'Prestar y mejorar el servicio contratado (plataforma, staff, API, alertas) — ejecución de contrato.',
            'Seguridad, prevención de abuso, continuidad y registros de auditoría — interés legítimo y deber legal.',
            'Facturación, impuestos y reclamos — obligación legal.',
            'Informarte cambios del servicio o de esta política — ejecución de contrato e interés legítimo.',
            'Estadísticas agregadas y no identificatorias para operar el producto — interés legítimo, sin vender perfiles publicitarios.',
          ],
          after:
            'No usamos tus datos para publicidad comportamental de terceros. No vendemos bases. El idioma del sitio se guarda en localStorage (`simple-lang`) para recordarlo; es preferencia, no tracking publicitario.',
        },
        {
          id: 'ia',
          title: '5. Inteligencia artificial y decisiones automatizadas',
          paragraphs: [
            'Simple incluye staff digital y un motor de decisión operativa (Brainiac). Eso implica tratamiento automatizado de textos, eventos y datos de tu cuenta.',
            'Los modelos pueden equivocarse. Las salidas son apoyo operativo, no dictamen legal, contable ni médico. Las decisiones de alto impacto (crédito, despidos, bloqueos masivos, publicaciones externas) requieren tu política de cuenta y, cuando corresponda, confirmación humana. El diseño del producto contempla escalamiento a personas.',
            'No entrenamos modelos públicos de terceros con el contenido de tu tenant para que otros clientes se beneficien. El uso de proveedores de modelo (cuando aplica) se limita a inferencia para tu cuenta, con medidas contractuales y técnicas razonables.',
            'Tenés derecho a pedir revisión humana de una decisión que te afecte de forma significativa y a oponerte a un tratamiento automatizado cuando la ley lo permita.',
          ],
        },
        {
          id: 'canales',
          title: '6. WhatsApp, Meta y otros canales',
          paragraphs: [
            'Si conectás WhatsApp u otros canales, el mensaje circula por la infraestructura de ese proveedor (por ejemplo Meta) además de la nuestra (Evolution API, n8n, gateways). Esas empresas tienen sus propias políticas.',
            'Solo procesamos conversaciones de números e instancias que vos autorices. No rastreamos tu libreta personal más allá de lo que el canal y tu configuración envían.',
            'La calidad, retención y moderación de Meta u otros proveedores escapan a nuestro control. Si un canal corta el servicio, Simple no puede garantizar la entrega.',
          ],
        },
        {
          id: 'encargados',
          title: '7. Encargados y destinatarios',
          paragraphs: [
            'Compartimos datos solo con quienes hace falta para operar:',
          ],
          bullets: [
            'Infraestructura: hosting, contenedores, copias, red (incluido Cloudflare y el entorno donde corre CUMAR).',
            'Mensajería y voz: WhatsApp / Meta, proveedores de email o SMS si los habilitás.',
            'Modelos de IA y herramientas que el contrato o la cuenta activen.',
            'Medios de pago y facturación electrónica, si aplica.',
            'Asesores profesionales (legales, contables) bajo secreto.',
            'Autoridad competente cuando una norma o una orden válida lo exija.',
          ],
          after:
            'A tus usuarios y a integraciones que vos conectes (Tango, Xubio, Buffer, ERPs, tiendas) les llega lo que tu cuenta autoriza. Eso no es una “cesión” nuestra: es tu instrucción.',
        },
        {
          id: 'transferencias',
          title: '8. Transferencias internacionales',
          paragraphs: [
            'Parte de la infraestructura o de los modelos puede estar fuera de Argentina. Cuando eso ocurra, aplicamos las salvaguardas disponibles: contratos de encargo, cláusulas tipo cuando existan, cifrado en tránsito y minimización.',
            'Si tu cuenta exige residencia estricta de ciertos datos, hay que pactarlo por escrito antes. El default de Simple es operar el cluster en la infraestructura que CUMAR declara en sus runbooks (hoy, entorno propio en Argentina / WSL del operador), sin perjuicio de SaaS de borde o IA en otras jurisdicciones.',
          ],
        },
        {
          id: 'plazos',
          title: '9. Plazos de conservación',
          paragraphs: [
            'Conservamos lo mínimo compatible con el fin y con la ley:',
          ],
          bullets: [
            'Leads del formulario: mientras dure la conversación comercial y hasta 24 meses de inactividad, salvo que pidas la baja antes.',
            'Cuentas activas: mientras el contrato esté vigente.',
            'Tras la baja: copias de seguridad y logs el tiempo técnico razonable (en la práctica, ciclos de backup vigentes) y lo exigido por normas fiscales o de defensa del consumidor.',
            'Reclamos y seguridad: el plazo de prescripción aplicable.',
          ],
          after: 'Cuando vence el plazo, borramos o anonimizamos. Las copias cifradas off-box se rotan según la política de backups.',
        },
        {
          id: 'derechos',
          title: '10. Tus derechos',
          paragraphs: [
            'Podés solicitar, de forma gratuita y a intervalos razonables:',
          ],
          bullets: [
            'Acceso e información sobre el tratamiento.',
            'Rectificación de datos inexactos.',
            'Supresión o bloqueo cuando corresponda.',
            'Oposición y limitación.',
            'Portabilidad de los datos que nos hayas facilitado, en un formato de uso común cuando sea técnico y legalmente posible.',
            'Revocación del consentimiento, sin efecto retroactivo.',
            'Revisión humana de decisiones automatizadas significativas.',
          ],
          after:
            `Para ejercerlos: ${CONTACT.privacyEmail} o ${CONTACT.form}. Vamos a pedirte datos suficientes para verificar la identidad. Responderemos en los plazos de la Ley 25.326 (en la práctica, apuntamos a 10 días hábiles, o te diremos por qué necesitamos más). También podés reclamar ante la Agencia de Acceso a la Información Pública (AAIP), Av. Pte. Gral. Julio A. Roca 710, piso 3°, CABA, https://www.argentina.gob.ar/aaip.`,
        },
        {
          id: 'seguridad',
          title: '11. Seguridad',
          paragraphs: [
            'Aplicamos medidas razonables: control de acceso, secretos fuera del código, cifrado en tránsito (TLS), separación de ambientes, registros y backups. Ningún sistema es invulnerable. Si ocurre un incidente que afecte tus datos, te notificaremos cuando la ley o el riesgo lo exijan, con lo que sepamos en ese momento.',
            'Vos también tenés deberes: credenciales fuertes, usuarios al día, no compartir tokens, y avisar si sospechás un compromiso.',
          ],
        },
        {
          id: 'menores',
          title: '12. Niños, niñas y adolescentes',
          paragraphs: [
            'Simple es un servicio B2B. El sitio y la plataforma no están dirigidos a menores de 18 años. Si detectamos un alta o un lead de un menor sin representación suficiente, lo daremos de baja.',
          ],
        },
        {
          id: 'cookies',
          title: '13. Cookies y almacenamiento local',
          paragraphs: [
            'En el sitio público usamos almacenamiento esencial: idioma (`simple-lang`) y lo que el navegador o Cloudflare necesiten para entregar la página. A la fecha de esta política no instalamos píxeles publicitarios ni analítica de terceros en simple.cumar.com.ar.',
            'La plataforma autenticada puede usar cookies de sesión y preferencias. Esas cookies son necesarias para el servicio. Si en el futuro incorporamos analítica no esencial, lo diremos acá y pediremos consentimiento cuando corresponda.',
          ],
        },
        {
          id: 'cambios',
          title: '14. Cambios',
          paragraphs: [
            'Si cambia el tratamiento de forma relevante, actualizamos esta página y, si tenés cuenta, te avisamos por el canal contractual. El uso continuado después de la vigencia implica que tomaste conocimiento. Si el cambio exige un consentimiento nuevo, lo pediremos.',
          ],
        },
      ],
    },
    terms: {
      eyebrow: 'Legal',
      title: 'Condiciones de uso',
      updated: `Vigentes desde el ${CONTACT.updated}`,
      intro:
        'Estas condiciones rigen el acceso a simple.cumar.com.ar y, junto con la propuesta comercial aceptada, el uso de la plataforma Simple, el staff digital, la API y los servicios conexos. Si hay conflicto entre una propuesta firmada y este texto, prevalece la propuesta en lo comercial; este texto completa lo no pactado.',
      otherHref: '/privacidad',
      otherLabel: 'Política de privacidad',
      sections: [
        {
          id: 'aceptacion',
          title: '1. Aceptación',
          paragraphs: [
            'Al usar el sitio, pedir una reunión, crear una cuenta o usar un canal conectado a Simple, aceptás estas condiciones y la Política de privacidad. Si no estás de acuerdo, no uses el servicio.',
            'Si actuás en nombre de una empresa, declarás que tenés facultad para obligarla.',
          ],
        },
        {
          id: 'servicio',
          title: '2. Qué es Simple',
          paragraphs: [
            'Simple es software y operación asistida por IA para pymes: tablero, reportes, alertas, staff digital por roles, integraciones y automatizaciones. No es un estudio jurídico, estudio contable, entidad financiera ni servicio de emergencia.',
            'El alcance concreto (módulos, canales, volúmenes, SLAs, onboarding) es el de la propuesta o orden aceptada. Lo que el sitio muestra como casos o demos es ilustrativo, no una garantía de resultado idéntico.',
          ],
        },
        {
          id: 'cuentas',
          title: '3. Cuentas, tenants y usuarios',
          paragraphs: [
            'Cada cliente opera en una cuenta / tenant. Sos responsable de los usuarios que invites, de los permisos y de toda acción realizada con esas credenciales.',
            'Debés mantener información de facturación y contacto al día. Podemos suspender accesos ante impago, abuso, riesgo de seguridad o requerimiento legal.',
            'No prometemos disponibilidad ilimitada de un usuario o número de WhatsApp concreto: los canales de terceros tienen sus propias reglas.',
          ],
        },
        {
          id: 'uso',
          title: '4. Uso aceptable',
          paragraphs: [
            'El servicio es para operación lícita de tu negocio. Queda prohibido, entre otros:',
          ],
          bullets: [
            'Spam, phishing, malware, acoso o contenido ilícito.',
            'Eludir límites técnicos, sondear vulnerabilidades sin autorización escrita, o extraer el sistema para competir deslealmente.',
            'Suplantar identidades o usar Simple para decidir sobre personas de forma discriminatoria o ilegal.',
            'Cargar datos que no tenés derecho a tratar.',
            'Revender el servicio sin acuerdo de partner.',
          ],
          after: 'El incumplimiento grave autoriza suspensión inmediata y, si corresponde, terminación y reclamo de daños.',
        },
        {
          id: 'datos-cliente',
          title: '5. Tus datos y contenidos',
          paragraphs: [
            'Vos retenés la titularidad de los datos que cargás o conectás. Nos otorgás una licencia limitada para tratarlos solo a efectos de prestar, asegurar y mejorar el servicio para tu cuenta, y para cumplir la ley.',
            'Garantizás que tenés base legal para esos datos (clientes finales, empleados, proveedores) y que cumplirás las normas de protección de datos frente a ellos. Nosotros actuamos como encargado respecto de ese conjunto, según la Política de privacidad.',
            'Al terminar el contrato, podés pedir una exportación razonable de tus datos en un formato de uso común, dentro de un plazo que pactaremos (si no se dice, 30 días). Después aplicamos la política de borrado y backups.',
          ],
        },
        {
          id: 'ia-terminos',
          title: '6. Staff digital, Brainiac y límites de la IA',
          paragraphs: [
            'Los agentes no son empleados humanos ni reemplazan un profesional matriculado cuando la ley exige uno. Pueden producir texto o acciones erróneas. Antes de publicar, facturar, transferir fondos o comunicar algo sensible a un tercero, corresponde tu control.',
            'Funciones de escritura en canales externos (WhatsApp, redes) pueden requerir confirmación. Desactivar esos controles es bajo tu riesgo.',
            'No garantizamos que una inferencia de IA sea única, completa ni apta para un fin particular. Si necesitás un resultado determinístico, hay que diseñarlo como regla, no como “el agente ya va a saber”.',
          ],
        },
        {
          id: 'integraciones',
          title: '7. Integraciones y terceros',
          paragraphs: [
            'Tango, Xubio, Meta, Cloudflare, procesadores de pago, ERPs y demás sistemas de terceros se rigen por sus términos. Un corte, cambio de API o bloqueo de ellos no es incumplimiento de Simple si actuamos con diligencia razonable.',
            'Las credenciales que cargues deben ser de tu titularidad. Rotar secretos es tu responsabilidad cuando un usuario se va o hay sospecha de filtración.',
          ],
        },
        {
          id: 'comercial',
          title: '8. Precio, impuestos y cambios de plan',
          paragraphs: [
            'Los importes, moneda, período de prueba y forma de pago son los de la propuesta. Los precios públicos del sitio, si los hay, son orientativos.',
            'Los impuestos aplicables (incluida IVA cuando corresponda) se suman salvo que se indique lo contrario. La mora puede generar intereses y suspensión.',
            'Podemos cambiar precios a futuro con aviso previo razonable al vencimiento del período en curso. El uso después de esa fecha constituye aceptación, salvo que rescindas a tiempo.',
          ],
        },
        {
          id: 'propiedad',
          title: '9. Propiedad intelectual',
          paragraphs: [
            'Simple, el staff, las marcas, el software, la documentación y el look & feel son de CUMAR o de sus licenciantes. No te transferimos la IP del producto.',
            'Los desarrollos específicos pactados por escrito se rigen por esa cláusula. El feedback que nos des podemos usarlo para mejorar el producto sin obligación de contraprestación, sin apropiarnos de tus datos de negocio.',
          ],
        },
        {
          id: 'confidencialidad',
          title: '10. Confidencialidad',
          paragraphs: [
            'Cada parte guarda la información no pública de la otra y solo la usa para el contrato. Excepciones: información ya pública, obtenida lícitamente de un tercero, o exigida por autoridad (avisando si es legal hacerlo).',
            'Esta obligación sobrevive 3 años a la terminación, o más si la ley o un secreto industrial lo requiere.',
          ],
        },
        {
          id: 'garantias',
          title: '11. Garantías y responsabilidad',
          paragraphs: [
            'El servicio se presta “tal como está” y “según disponibilidad”, con la diligencia de un prestador profesional de software B2B. No garantizamos incrementos de venta, rankings ni ausencia total de error.',
            'En la máxima medida permitida por el derecho argentino, la responsabilidad total de Simple por reclamos derivados del servicio en un año contrato se limita a los montos efectivamente pagados por ese servicio en los 12 meses anteriores al hecho. Quedan fuera daños indirectos, lucro cesante o pérdida de chance, salvo dolo o culpa grave.',
            'Nada de este texto pretende excluir derechos irrenunciables. Si la Ley 24.240 u otra norma imperativa aplica a tu caso, prevalece esa norma.',
          ],
        },
        {
          id: 'indemnidad',
          title: '12. Indemnidad',
          paragraphs: [
            'Vos mantenés indemne a Simple frente a reclamos de terceros que se deriven de tus contenidos, de tus clientes finales, del uso ilícito de la cuenta o de integraciones que hayas configurado, salvo que el reclamo se deba a un incumplimiento nuestro.',
          ],
        },
        {
          id: 'plazo',
          title: '13. Plazo y terminación',
          paragraphs: [
            'El contrato dura lo pactado en la propuesta (o mes a mes si no se dice). Cualquiera puede no renovar con el preaviso allí indicado; si no hay preaviso, 30 días.',
            'Por incumplimiento material no subsanado en 15 días (o de inmediato si es seguridad, ilegalidad o falta de pago reiterada) podemos resolver. Al terminar cesa el derecho de uso. Las cláusulas que por naturaleza deban sobrevivir, sobreviven.',
          ],
        },
        {
          id: 'ley',
          title: '14. Ley y jurisdicción',
          paragraphs: [
            `Estas condiciones se rigen por las leyes de la República Argentina. Para disputas, son competentes los tribunales ordinarios de la Ciudad Autónoma de Buenos Aires, sin perjuicio de normas imperativas de consumidor que fijen otro fuero.`,
            `Notificaciones: ${CONTACT.legalEmail} y el domicilio que figure en la propuesta. Las notificaciones electrónicas al email de la cuenta se consideran válidas.`,
          ],
        },
        {
          id: 'final',
          title: '15. Disposiciones finales',
          paragraphs: [
            'Si una cláusula se declara inválida, el resto sigue. La falta de ejercicio de un derecho no es renuncia. No hay terceros beneficiarios salvo lo que la ley imponga.',
            `Consultas: ${CONTACT.form} · ${CONTACT.legalEmail} · ${CONTACT.whatsapp}.`,
          ],
        },
      ],
    },
  },
  en: {
    privacy: {
      eyebrow: 'Legal',
      title: 'Privacy policy',
      updated: `Effective ${CONTACT.updatedEn}`,
      intro:
        'This policy explains what personal data Simple processes, why, with whom it is shared, and your rights. It covers simple.cumar.com.ar and use of the platform, digital staff, API and connected channels (including WhatsApp). We align with Argentina’s Data Protection Act 25.326, AAIP guidance, and, where the processing justifies it, GDPR-equivalent principles.',
      otherHref: '/terminos',
      otherLabel: 'Terms of use',
      sections: [
        {
          id: 'responsable',
          title: '1. Who is the controller',
          paragraphs: [
            `${CONTACT.brand} (“Simple”, “we”) is the brand under which ${CONTACT.operator} runs this site and platform from ${CONTACT.city}.`,
            `Site: ${CONTACT.site}. API: ${CONTACT.api}. Privacy contact: ${CONTACT.privacyEmail}. You may also use ${CONTACT.form} or WhatsApp ${CONTACT.whatsapp}.`,
            'Billing identity, tax ID and registered address appear on the commercial proposal and invoices. Ask legal@cumar.com.ar for the full registrational details if you need them.',
          ],
        },
        {
          id: 'roles',
          title: '2. Two distinct roles (visitor vs customer)',
          paragraphs: [
            'These situations are not the same.',
            'Site visitors and leads: Simple is the controller (meeting form, language preference, technical logs).',
            'Platform customers (accounts / tenants): you are the controller of your operational data. Simple is the processor: we handle that data only to provide the service, on your instructions and under the contract.',
            'If an end consumer writes on a channel Simple operates for your account, their primary privacy relationship is with your company.',
          ],
        },
        {
          id: 'datos',
          title: '3. What we process',
          paragraphs: [
            'Only what each purpose needs. Depending on how you use Simple, that may include:',
          ],
          bullets: [
            'Identity and contact: name, email, company, phone or WhatsApp, role.',
            'Account data: users, roles, tenants, preferences, access logs.',
            'Operational data you connect: ERP, store, spreadsheets, bookings, collections, inventory, accounting.',
            'Communications: WhatsApp, email or other enabled channels; delivery metadata.',
            'Content you upload or that agents generate (drafts, reports, alerts).',
            'Technical data: IP, user-agent, timestamp, URL, errors, strictly necessary session IDs.',
            'Billing: proposals, orders, payment tokens (we do not store full PAN).',
          ],
        },
        {
          id: 'fines',
          title: '4. Purposes and legal bases',
          paragraphs: [
            'Every processing has a purpose and a basis:',
          ],
          bullets: [
            'Answering enquiries and booking meetings — consent and/or pre-contractual steps.',
            'Performing the contracted service — contract.',
            'Security, abuse prevention, continuity, audit logs — legitimate interest and legal duty.',
            'Invoicing, tax and claims — legal obligation.',
            'Service or policy notices — contract and legitimate interest.',
            'Aggregated, non-identifying product stats — legitimate interest. We do not sell advertising profiles.',
          ],
          after:
            'We do not use your data for third-party behavioural ads. We do not sell lists. Site language is stored in localStorage (`simple-lang`) as a preference, not an ad tracker.',
        },
        {
          id: 'ia',
          title: '5. Artificial intelligence and automated decisions',
          paragraphs: [
            'Simple includes digital staff and an operational decision engine (Brainiac). That means automated processing of text, events and account data.',
            'Models can be wrong. Outputs are operational support, not legal, accounting or medical advice. High-impact decisions require your account policy and, where appropriate, human confirmation. The product is designed to escalate to people.',
            'We do not train public third-party models on your tenant content for other customers’ benefit. Model providers, when used, are limited to inference for your account, with reasonable contractual and technical measures.',
            'You may request human review of a decision that significantly affects you and object to automated processing where the law allows.',
          ],
        },
        {
          id: 'canales',
          title: '6. WhatsApp, Meta and other channels',
          paragraphs: [
            'If you connect WhatsApp or other channels, messages also flow through that provider (e.g. Meta) as well as our stack. Those companies have their own policies.',
            'We only process conversations from numbers and instances you authorise.',
            'We cannot guarantee delivery if a third-party channel cuts service.',
          ],
        },
        {
          id: 'encargados',
          title: '7. Processors and recipients',
          paragraphs: [
            'We share data only as needed to operate:',
          ],
          bullets: [
            'Infrastructure: hosting, containers, backups, edge (including Cloudflare and CUMAR’s environment).',
            'Messaging: WhatsApp / Meta, email or SMS providers you enable.',
            'AI model and tool vendors activated by the contract or account.',
            'Payment and e-invoicing providers, if any.',
            'Professional advisers under secrecy.',
            'Competent authorities when a valid rule or order requires it.',
          ],
          after:
            'Your users and the integrations you connect receive what your account authorises. That is your instruction, not our “sale” of data.',
        },
        {
          id: 'transferencias',
          title: '8. International transfers',
          paragraphs: [
            'Some infrastructure or models may sit outside Argentina. We then apply available safeguards: processor contracts, standard clauses where they exist, encryption in transit, and minimisation.',
            'Strict data residency must be agreed in writing first. Simple’s default is the infrastructure CUMAR documents in its runbooks, without prejudice to edge SaaS or AI in other jurisdictions.',
          ],
        },
        {
          id: 'plazos',
          title: '9. Retention',
          paragraphs: [
            'We keep data only as long as the purpose and the law require:',
          ],
          bullets: [
            'Website leads: for the commercial conversation and up to 24 months of inactivity, unless you ask us to delete sooner.',
            'Active accounts: for the life of the contract.',
            'After termination: backups and logs for a reasonable technical cycle, plus tax or consumer-law retention.',
            'Claims and security: applicable limitation periods.',
          ],
          after: 'When the period ends we delete or anonymise. Encrypted off-box copies rotate with the backup policy.',
        },
        {
          id: 'derechos',
          title: '10. Your rights',
          paragraphs: [
            'You may request, free of charge and at reasonable intervals:',
          ],
          bullets: [
            'Access and information.',
            'Rectification.',
            'Erasure or blocking where applicable.',
            'Objection and restriction.',
            'Portability of data you provided, in a common format when technically and legally feasible.',
            'Withdrawal of consent, without retroactive effect.',
            'Human review of significant automated decisions.',
          ],
          after:
            `Exercise them via ${CONTACT.privacyEmail} or ${CONTACT.form}. We will verify identity. We aim to reply within Act 25.326 timelines (in practice 10 business days, or we will explain a delay). You may also complain to Argentina’s AAIP, Av. Pte. Gral. Julio A. Roca 710, 3rd floor, CABA, https://www.argentina.gob.ar/aaip.`,
        },
        {
          id: 'seguridad',
          title: '11. Security',
          paragraphs: [
            'We apply reasonable measures: access control, secrets outside source, TLS, environment separation, logs and backups. No system is invulnerable. If an incident affects your data we will notify you when law or risk requires it.',
            'You must keep credentials strong, users current, and report suspected compromise.',
          ],
        },
        {
          id: 'menores',
          title: '12. Children',
          paragraphs: [
            'Simple is a B2B service. The site and platform are not directed at anyone under 18. We will close a lead or account if we detect a minor without sufficient representation.',
          ],
        },
        {
          id: 'cookies',
          title: '13. Cookies and local storage',
          paragraphs: [
            'On the public site we use essential storage: language (`simple-lang`) and what the browser or Cloudflare need to serve the page. As of this policy we do not run ad pixels or third-party analytics on simple.cumar.com.ar.',
            'The authenticated platform may use session and preference cookies necessary for the service. If we later add non-essential analytics we will say so here and seek consent where required.',
          ],
        },
        {
          id: 'cambios',
          title: '14. Changes',
          paragraphs: [
            'Material changes will be posted here and, if you have an account, notified on the contractual channel. Continued use after the new effective date means you have seen the update. If a new consent is required, we will ask for it.',
          ],
        },
      ],
    },
    terms: {
      eyebrow: 'Legal',
      title: 'Terms of use',
      updated: `Effective ${CONTACT.updatedEn}`,
      intro:
        'These terms govern access to simple.cumar.com.ar and, together with an accepted proposal, use of the Simple platform, digital staff, API and related services. If a signed proposal conflicts with this text, the proposal wins on commercial terms; this text fills the gaps.',
      otherHref: '/privacidad',
      otherLabel: 'Privacy policy',
      sections: [
        {
          id: 'aceptacion',
          title: '1. Acceptance',
          paragraphs: [
            'By using the site, requesting a meeting, creating an account or using a channel connected to Simple, you accept these terms and the Privacy policy. If you disagree, do not use the service.',
            'If you act for a company, you represent that you can bind it.',
          ],
        },
        {
          id: 'servicio',
          title: '2. What Simple is',
          paragraphs: [
            'Simple is software and AI-assisted operations for SMEs: dashboard, reports, alerts, role-based digital staff, integrations and automations. It is not a law firm, accounting firm, bank or emergency service.',
            'Concrete scope is whatever the accepted proposal says. Site case studies are illustrative, not a guarantee of the same result.',
          ],
        },
        {
          id: 'cuentas',
          title: '3. Accounts, tenants and users',
          paragraphs: [
            'Each customer runs in an account / tenant. You are responsible for invited users, permissions and all actions under those credentials.',
            'Keep billing and contact data current. We may suspend access for non-payment, abuse, security risk or a legal requirement.',
            'We do not promise unlimited availability of a given WhatsApp number: third-party channels have their own rules.',
          ],
        },
        {
          id: 'uso',
          title: '4. Acceptable use',
          paragraphs: [
            'The service is for lawful business operations. You must not, among other things:',
          ],
          bullets: [
            'Spam, phish, distribute malware, harass, or post unlawful content.',
            'Bypass technical limits, probe vulnerabilities without written authorisation, or scrape the system to compete unfairly.',
            'Impersonate others or use Simple to decide about people in a discriminatory or illegal way.',
            'Upload data you have no right to process.',
            'Resell the service without a partner agreement.',
          ],
          after: 'Serious breach allows immediate suspension and, if applicable, termination and damages.',
        },
        {
          id: 'datos-cliente',
          title: '5. Your data and content',
          paragraphs: [
            'You keep title to data you upload or connect. You grant us a limited licence to process it only to provide, secure and improve the service for your account, and to comply with law.',
            'You warrant you have a legal basis for that data and will meet data-protection duties toward your end users. We act as processor for that set, as described in the Privacy policy.',
            'On termination you may request a reasonable export in a common format within an agreed period (30 days if silent). Then deletion and backup policy apply.',
          ],
        },
        {
          id: 'ia-terminos',
          title: '6. Digital staff, Brainiac and AI limits',
          paragraphs: [
            'Agents are not human employees and do not replace a licensed professional where the law requires one. They can err. Review before you publish, invoice, move money or send something sensitive to a third party.',
            'Write actions on external channels may require confirmation. Turning those controls off is at your risk.',
            'We do not warrant that an AI inference is unique, complete or fit for a particular purpose. Deterministic outcomes must be designed as rules.',
          ],
        },
        {
          id: 'integraciones',
          title: '7. Integrations and third parties',
          paragraphs: [
            'Tango, Xubio, Meta, Cloudflare, payment processors, ERPs and other third-party systems follow their own terms. Their outage or API change is not a Simple breach if we act with reasonable care.',
            'Credentials you load must be yours. Rotate secrets when a user leaves or you suspect a leak.',
          ],
        },
        {
          id: 'comercial',
          title: '8. Fees, taxes and plan changes',
          paragraphs: [
            'Amounts, currency, trial and payment method are those in the proposal. Public site prices, if any, are indicative.',
            'Applicable taxes (including VAT where relevant) are extra unless stated. Late payment may trigger interest and suspension.',
            'We may change future prices with reasonable notice before the next term. Use after that date is acceptance unless you terminate in time.',
          ],
        },
        {
          id: 'propiedad',
          title: '9. Intellectual property',
          paragraphs: [
            'Simple, the staff, marks, software, documentation and look-and-feel belong to CUMAR or its licensors. We do not transfer product IP.',
            'Bespoke work is governed by its written clause. We may use your feedback to improve the product without a fee, without taking your business data.',
          ],
        },
        {
          id: 'confidencialidad',
          title: '10. Confidentiality',
          paragraphs: [
            'Each party keeps the other’s non-public information and uses it only for the contract. Exceptions: already public information, lawful third-party receipt, or a mandatory authority request (notice if lawful).',
            'This duty survives three years after termination, or longer if law or a trade secret requires it.',
          ],
        },
        {
          id: 'garantias',
          title: '11. Warranties and liability',
          paragraphs: [
            'The service is provided “as is” and “as available”, with the care of a professional B2B software provider. We do not warrant sales lifts, rankings or zero error.',
            'To the maximum extent permitted by Argentine law, Simple’s total liability for claims arising from the service in a contract year is limited to fees actually paid for that service in the 12 months before the event. Indirect loss, lost profits or lost chance are excluded except for wilful misconduct or gross negligence.',
            'Nothing here excludes non-waivable rights. If Consumer Act 24.240 or another mandatory rule applies, that rule prevails.',
          ],
        },
        {
          id: 'indemnidad',
          title: '12. Indemnity',
          paragraphs: [
            'You will indemnify Simple against third-party claims arising from your content, your end customers, unlawful use of the account or integrations you configured, unless the claim is due to our breach.',
          ],
        },
        {
          id: 'plazo',
          title: '13. Term and termination',
          paragraphs: [
            'The contract lasts as the proposal says (or month-to-month if silent). Either party may not renew with the stated notice; 30 days if silent.',
            'We may terminate for unremedied material breach after 15 days (or immediately for security, illegality or repeated non-payment). Use rights then end. Survival clauses survive.',
          ],
        },
        {
          id: 'ley',
          title: '14. Law and venue',
          paragraphs: [
            'These terms are governed by the laws of Argentina. Courts of the Autonomous City of Buenos Aires have jurisdiction, without prejudice to mandatory consumer venues.',
            `Notices: ${CONTACT.legalEmail} and the address in the proposal. Email to the account contact is valid notice.`,
          ],
        },
        {
          id: 'final',
          title: '15. General',
          paragraphs: [
            'If one clause fails, the rest stays. Failure to enforce a right is not a waiver. No third-party beneficiaries except where the law requires.',
            `Questions: ${CONTACT.form} · ${CONTACT.legalEmail} · ${CONTACT.whatsapp}.`,
          ],
        },
      ],
    },
  },
}
